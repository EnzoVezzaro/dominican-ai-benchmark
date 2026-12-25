"""Reproducible execution and artifact validation. Python 3.10+, standard library."""
from __future__ import annotations
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import struct
import subprocess
import sys
import time
import tempfile
import urllib.error
import urllib.parse
import urllib.request
import wave
import zlib

MODES = {"text", "image", "audio", "image+audio", "document"}
TRACKS = {"model_only", "native_multimodal", "controlled_harness", "open_agent"}
STATUSES = {"completed", "unsupported", "error", "timeout", "invalid"}
MAX_RESPONSE = 2_000_000
MAX_ARTIFACT = 64 * 1024 * 1024


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def canonical(obj) -> bytes:
    return json.dumps(obj, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode()


def write_json(path: Path, data) -> None:
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def validate_config(c):
    allowed = {"name", "provider", "model", "harness", "harness_version", "track", "adapter", "capabilities",
               "command", "endpoint", "api_key_env", "secret_env", "settings", "timeout_seconds",
               "tools", "network_access", "system_prompt_reference", "input_capabilities", "max_tokens_field"}
    if set(c) - allowed:
        raise ValueError("Unexpected config fields")
    for k in ("name", "provider", "model", "harness", "harness_version", "system_prompt_reference"):
        if not isinstance(c.get(k), str) or not c[k].strip():
            raise ValueError(f"Config requires nonempty {k}")
    if c.get("track") not in TRACKS:
        raise ValueError("Unknown evaluation track")
    if c.get("adapter") not in {"command", "openai", "openai_responses", "anthropic", "gemini"}:
        raise ValueError("Unknown adapter")
    caps = c.get("capabilities")
    if not isinstance(caps, list) or not caps or any(x not in {"text", "image", "audio", "document"} for x in caps):
        raise ValueError("Explicit capabilities required")
    input_caps=c.get("input_capabilities",["text"])
    if not isinstance(input_caps,list) or "text" not in input_caps or any(x not in {"text","image","audio","document"} for x in input_caps):
        raise ValueError("Invalid input_capabilities")
    if c["adapter"]!="command" and set(input_caps)!={"text"}:
        raise ValueError("Direct API adapters currently support text input only")
    if c["track"] == "model_only" and (set(caps) != {"text"} or set(input_caps)!={"text"} or c.get("tools")):
        raise ValueError("Model-only track must be text only with no tools")
    if c["track"] == "native_multimodal" and c.get("tools"):
        raise ValueError("Native multimodal track cannot declare connected generation tools")
    if not isinstance(c.get("tools", []), list):
        raise ValueError("tools must be a list")
    timeout = c.get("timeout_seconds", 120)
    if not isinstance(timeout, (int,float)) or not 0 < timeout <= 3600:
        raise ValueError("Timeout must be 1–3600 seconds")
    if c.get("max_tokens_field","max_tokens") not in {"max_tokens","max_completion_tokens"}:
        raise ValueError("Invalid max_tokens_field")
    settings = c.get("settings", {})
    if not isinstance(settings, dict) or set(settings) - {"temperature", "max_tokens", "top_p"}:
        raise ValueError("Only normalized temperature/max_tokens/top_p settings accepted")
    if "max_tokens" in settings and (not isinstance(settings["max_tokens"], int) or not 1 <= settings["max_tokens"] <= 32768):
        raise ValueError("max_tokens out of bounds")
    for k, upper in (("temperature", 2), ("top_p", 1)):
        if k in settings and (not isinstance(settings[k], (int,float)) or not 0 <= settings[k] <= upper):
            raise ValueError(f"Invalid {k}")
    for k in ("api_key_env",):
        if c.get(k) is not None and not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", c[k]):
            raise ValueError(f"Invalid {k}")
    if not isinstance(c.get("secret_env", []), list) or any(not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", x) for x in c.get("secret_env", [])):
        raise ValueError("Invalid secret_env names")
    if c["adapter"] == "command":
        argv = c.get("command")
        if not isinstance(argv, list) or not argv or any(not isinstance(x, str) or not x for x in argv):
            raise ValueError("command requires argv list (not shell)")
    else:
        endpoint = c.get("endpoint", "")
        url = urllib.parse.urlsplit(endpoint)
        if url.scheme not in {"http", "https"} or not url.hostname or url.username or url.password or url.query or url.fragment:
            raise ValueError("Use a plain HTTP(S) endpoint without embedded credentials/query")
        if url.scheme != "https" and url.hostname not in {"localhost", "127.0.0.1", "::1"}:
            raise ValueError("Remote endpoints must use HTTPS")
        if set(caps) != {"text"}:
            raise ValueError("Direct API adapters support text only; use command for real artifacts")
        if c["adapter"]=="gemini" and not url.path.endswith("/models/"+c["model"]+":generateContent"):
            raise ValueError("Gemini endpoint must contain exact configured model id")
    return c


def envelope(challenge, repetition, seed, inputs=None):
    # No criteria, answers, title, category, difficulty, provider labels, or grading metadata.
    return {"protocol": "dab-agent/v1", "challenge_id": challenge["id"],
            "prompt": challenge["prompt"], "output_mode": challenge.get("output_mode", "text"),
            "repetition": repetition, "seed": seed, "inputs": inputs or []}


def local_only(c):
    if c["adapter"] == "command":
        return not c.get("network_access", False)
    return urllib.parse.urlsplit(c["endpoint"]).hostname in {"localhost", "127.0.0.1", "::1"}


class NoRedirect(urllib.request.HTTPRedirectHandler):
    # Do not forward Authorization or an API key to another origin.
    def redirect_request(self, *args, **kwargs):
        return None


def api_request(c, req):
    settings = c.get("settings", {})
    key = os.environ.get(c["api_key_env"], "") if c.get("api_key_env") else ""
    if c.get("api_key_env") and not key:
        return {"status": "error", "error_code": "missing_api_key"}
    headers = {"Content-Type": "application/json"}
    text = req["prompt"]
    model = c["model"]
    if c["adapter"] == "openai":
        params=dict(settings)
        if "max_tokens" in params:
            params[c.get("max_tokens_field","max_tokens")]=params.pop("max_tokens")
        payload = {"model": model, "messages": [{"role": "user", "content": text}], **params}
        if key: headers["Authorization"] = "Bearer " + key
    elif c["adapter"] == "openai_responses":
        params=dict(settings)
        if "max_tokens" in params:params["max_output_tokens"]=params.pop("max_tokens")
        payload={"model":model,"input":text,**params}
        if key:headers["Authorization"]="Bearer "+key
    elif c["adapter"] == "anthropic":
        payload = {"model": model, "messages": [{"role": "user", "content": text}], "max_tokens": 2048, **settings}
        headers["anthropic-version"] = "2023-06-01"
        if key: headers["x-api-key"] = key
    else:
        payload = {"contents": [{"role": "user", "parts": [{"text": text}]}], "generationConfig": {
            {"temperature":"temperature","max_tokens":"maxOutputTokens","top_p":"topP"}[k]: v for k,v in settings.items()}}
        if key: headers["x-goog-api-key"] = key
    try:
        request = urllib.request.Request(c["endpoint"], data=canonical(payload), headers=headers, method="POST")
        # Respect explicit endpoints, without environment proxies or redirects that could leak keys.
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
        with opener.open(request, timeout=c.get("timeout_seconds",120)) as response:
            raw = response.read(MAX_RESPONSE+1)
        if len(raw)>MAX_RESPONSE:
            return {"status":"invalid","error_code":"oversize_response"}
        data=json.loads(raw)
        if c["adapter"] == "openai":
            result = data["choices"][0]["message"]["content"]
            usage = data.get("usage", {})
        elif c["adapter"] == "openai_responses":
            result="".join(x["text"] for item in data["output"] if item.get("type")=="message" for x in item.get("content",[]) if x.get("type")=="output_text")
            usage=data.get("usage",{})
        elif c["adapter"] == "anthropic":
            result = "".join(x["text"] for x in data["content"] if x.get("type")=="text")
            usage = data.get("usage", {})
        else:
            result = "".join(x["text"] for x in data["candidates"][0]["content"]["parts"] if "text" in x)
            usage = data.get("usageMetadata", {})
        if not isinstance(result,str) or not result.strip():
            return {"status":"invalid","error_code":"empty_response"}
        return {"status":"completed","text":result,"artifacts":[],"usage":{k:v for k,v in usage.items() if isinstance(v,(int,float))}}
    except urllib.error.HTTPError as e:
        return {"status":"error","error_code":f"http_{e.code}"}
    except (TimeoutError, subprocess.TimeoutExpired):
        return {"status":"timeout","error_code":"timeout"}
    except urllib.error.URLError:
        return {"status":"error","error_code":"network_error"}
    except (ValueError, KeyError, IndexError, TypeError, AttributeError):
        return {"status":"invalid","error_code":"response_schema"}


def command_request(c, req, work: Path, config_dir: Path):
    argv = list(c["command"])
    # Resolve explicit relative paths against config location, not the model's artifact cwd.
    for i, arg in enumerate(argv):
        if arg.startswith("./") or arg.startswith("../"):
            argv[i] = str((config_dir/arg).resolve())
    env = {k:os.environ[k] for k in ("PATH","LANG","LC_ALL","SYSTEMROOT","TMPDIR") if k in os.environ}
    for k in c.get("secret_env", []):
        if k in os.environ: env[k]=os.environ[k]
    env["DAB_ARTIFACT_DIR"]=str(work)
    env["DAB_NETWORK_DECLARED"]="1" if c.get("network_access") else "0"
    # Explicit command is trusted user configuration. Never execute model-returned code.
    # Not a network sandbox: OS/harness isolation must be provided externally.
    try:
        with tempfile.TemporaryFile(dir=work) as stdout:
            proc=subprocess.run(argv,input=canonical(req),stdout=stdout,stderr=subprocess.DEVNULL,
                                cwd=work,env=env,timeout=c.get("timeout_seconds",120),check=False)
            stdout.seek(0,os.SEEK_END)
            if stdout.tell()>MAX_RESPONSE:
                return {"status":"invalid","error_code":"oversize_response"}
            stdout.seek(0)
            raw=stdout.read(MAX_RESPONSE+1)
    except subprocess.TimeoutExpired:
        return {"status":"timeout","error_code":"timeout"}
    except OSError:
        return {"status":"error","error_code":"command_unavailable"}
    if proc.returncode:
        return {"status":"error","error_code":f"exit_{proc.returncode}"}
    if len(raw)>MAX_RESPONSE:
        return {"status":"invalid","error_code":"oversize_response"}
    try:
        obj=json.loads(raw)
        if not isinstance(obj,dict): raise TypeError
        return obj
    except (ValueError, TypeError):
        return {"status":"invalid","error_code":"response_schema"}


def file_metadata(p: Path, kind: str):
    size=p.stat().st_size
    if not 0 < size <= MAX_ARTIFACT: raise ValueError("empty/oversize artifact")
    data=p.read_bytes()
    meta={"bytes":size,"sha256":sha(data),"technical_check":"format_header_only"}
    if kind=="image":
        if data.startswith(b"\x89PNG\r\n\x1a\n") and len(data)>=24 and data[12:16]==b"IHDR":
            w,h=struct.unpack(">II",data[16:24])
            if not 0<w<=16384 or not 0<h<=16384: raise ValueError("invalid dimensions")
            pos=8;seen_idat=False;seen_end=False
            while pos+12<=len(data):
                n=int.from_bytes(data[pos:pos+4],"big")
                if pos+12+n>len(data):raise ValueError("truncated PNG")
                name=data[pos+4:pos+8];chunk=data[pos+4:pos+8+n]
                crc=int.from_bytes(data[pos+8+n:pos+12+n],"big")
                if zlib.crc32(chunk)&0xffffffff != crc:raise ValueError("bad PNG CRC")
                if name==b"IDAT":seen_idat=True
                pos+=12+n
                if name==b"IEND":
                    seen_end=True;break
            if not seen_idat or not seen_end:raise ValueError("incomplete PNG")
            meta.update(format="png",width=w,height=h,technical_check="png_chunk_crc")
        elif data[:2]==b"\xff\xd8" and data[-2:]==b"\xff\xd9":
            # Parse SOF segment for real declared dimensions. Full decode is a separate reviewer check.
            pos=2
            while pos+4<=len(data):
                if data[pos]!=255:break
                while pos<len(data) and data[pos]==255:pos+=1
                if pos>=len(data):break
                marker=data[pos];pos+=1
                if marker in (0xD8,0xD9,0x01) or 0xD0<=marker<=0xD7: continue
                if pos+2>len(data):break
                length=int.from_bytes(data[pos:pos+2],"big")
                if length<2 or pos+length>len(data):break
                if marker in {0xC0,0xC1,0xC2,0xC3,0xC5,0xC6,0xC7,0xC9,0xCA,0xCB,0xCD,0xCE,0xCF} and length>=7:
                    h,w=struct.unpack(">HH",data[pos+3:pos+7])
                    if not w or not h: raise ValueError("invalid dimensions")
                    meta.update(format="jpeg",width=w,height=h);break
                pos+=length
            if "width" not in meta:raise ValueError("invalid JPEG")
        else:raise ValueError("Expected PNG or JPEG file, not a description")
    elif kind=="document":
        if size>2_000_000 or p.suffix.lower() not in {".md",".txt",".json",".csv"}:
            raise ValueError("Expected small text document")
        txt=data.decode("utf-8")
        if not txt.strip():raise ValueError("Empty document")
        if p.suffix.lower()==".json":json.loads(txt)
        meta.update(format=p.suffix.lower().lstrip("."),technical_check="utf8_text")
    elif kind=="audio":
        if data[:4]==b"RIFF" and data[8:12]==b"WAVE":
            try:
                with wave.open(str(p),"rb") as f:
                    n,rate,ch,width=f.getnframes(),f.getframerate(),f.getnchannels(),f.getsampwidth()
                    if not (n and rate and ch and width):raise ValueError("invalid WAV")
                    if len(f.readframes(n)) != n*ch*width:raise ValueError("truncated WAV")
                    meta.update(format="wav",duration_seconds=n/rate,sample_rate=rate,channels=ch)
            except (wave.Error,EOFError):raise ValueError("invalid WAV")
        else:
            # For compressed formats, use ffprobe if installed; never assume a file is playable.
            if not shutil.which("ffprobe"):raise ValueError("Non-WAV requires ffprobe; transcode or install it")
            result=subprocess.run(["ffprobe","-v","error","-show_entries","stream=codec_type,codec_name,sample_rate,channels:format=duration","-of","json",str(p)],capture_output=True,text=True,timeout=15)
            if result.returncode:raise ValueError("ffprobe failed")
            j=json.loads(result.stdout); stream=next((s for s in j.get("streams",[]) if s.get("codec_type")=="audio"),None)
            duration=float(j.get("format",{}).get("duration",0))
            if not stream or not 0<duration<86400:raise ValueError("no valid audio stream")
            meta.update(format=stream.get("codec_name"),duration_seconds=duration,technical_check="ffprobe_stream")
    else:raise ValueError("Unknown artifact kind")
    return meta


def validate_response(obj, mode, work):
    status=obj.get("status","invalid")
    if status not in STATUSES:return {"status":"invalid","error_code":"unknown_status"}
    if status!="completed":
        # Do not disclose arbitrary errors that may include tokens, headers, or private paths.
        code=str(obj.get("error_code","unspecified"))
        return {"status":status,"error_code":code if re.fullmatch(r"[a-zA-Z0-9_-]{1,60}",code) else "unspecified"}
    text=obj.get("text","")
    if not isinstance(text,str) or len(text.encode())>MAX_RESPONSE:
        return {"status":"invalid","error_code":"invalid_text"}
    items=obj.get("artifacts",[])
    if not isinstance(items,list) or len(items)>10:
        return {"status":"invalid","error_code":"invalid_artifacts"}
    artifacts=[]
    kinds=set()
    try:
        for item in items:
            kind=item["kind"]; rel=Path(item["path"])
            if rel.is_absolute() or ".." in rel.parts or not rel.parts:
                raise ValueError
            p=work/rel
            # Reject symlinks at any path component, even if target is inside the run.
            cur=work
            for part in rel.parts:
                cur=cur/part
                if cur.is_symlink():raise ValueError
            if not p.is_file() or not p.resolve().is_relative_to(work.resolve()):raise ValueError
            if kind in kinds and any(x["path"]==str(rel) for x in artifacts):raise ValueError
            meta=file_metadata(p,kind)
            artifacts.append({"kind":kind,"path":str(rel),**meta})
            kinds.add(kind)
        expected=set(mode.split("+"))-{"text"}
        if not expected.issubset(kinds) or (mode=="text" and not text.strip()):
            raise ValueError
    except (KeyError,TypeError, ValueError,OSError,subprocess.TimeoutExpired):
        return {"status":"invalid","error_code":"artifact_or_text_missing_invalid"}
    usage=obj.get("usage",{})
    if not isinstance(usage,dict):usage={}
    usage={k:v for k,v in usage.items() if isinstance(k,str) and re.fullmatch(r"[A-Za-z0-9_]{1,40}",k) and isinstance(v,(int,float)) and not isinstance(v,bool) and 0<=v<1e12}
    return {"status":"completed","text":text,"artifacts":artifacts,"usage":usage}


def copy_inputs(challenge, work, fixture_root):
    result=[]
    for index, item in enumerate(challenge.get("inputs",[])):
        rel=Path(item["path"])
        p=(fixture_root/rel).resolve()
        if rel.is_absolute() or ".." in rel.parts or not rel.parts or rel.parts[0]!="fixtures" or not p.is_relative_to(fixture_root.resolve()) or not p.is_file():
            raise ValueError("Invalid input fixture path")
        if item["kind"] not in {"image","audio","document"} or p.stat().st_size>MAX_ARTIFACT or sha(p.read_bytes())!=item["sha256"]:
            raise ValueError("Input fixture hash mismatch")
        file_metadata(p,item["kind"])
        target=work/"inputs"/(str(index)+p.suffix)
        target.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(p,target)
        result.append({"kind":item["kind"],"path":str(target.relative_to(work)),"sha256":item["sha256"]})
    return result


def execute(data, config, config_dir: Path, dest: Path, repetitions=3, ids=None, seed=42, allow_network=False, fixture_root=None):
    c=validate_config(config)
    if not local_only(c) and not allow_network:
        raise ValueError("Remote/network-enabled execution requires --allow-network; may incur provider charges")
    if not 1<=repetitions<=20:raise ValueError("repetitions must be 1–20")
    selected=[x for x in data["challenges"] if ids is None or x["id"] in ids]
    # Model-only track is explicitly text input and text output, excluding artifact cells.
    if ids is None and c["track"]=="model_only":
        selected=[x for x in selected if x.get("output_mode","text")=="text" and not x.get("inputs")]
    if not selected or (ids is not None and set(ids)!={x["id"] for x in selected}):
        raise ValueError("No challenges or unknown IDs")
    dest.mkdir(parents=True,exist_ok=False)
    public={k:c[k] for k in c if k not in {"api_key_env","secret_env","command","endpoint"}}
    public["adapter"]=c["adapter"]
    # Configuration fingerprint is metadata only; never store secret values.
    manifest={"protocol":"dab-run/v1","benchmark_version":data["version"],"dataset_sha256":sha(canonical(data)),
              "config":public,"config_sha256":sha(canonical(c)),
              "started_utc":dt.datetime.now(dt.timezone.utc).isoformat(),"repetitions":repetitions,
              "ids":[x["id"] for x in selected],"seed":seed,"records":[]}
    for challenge in selected:
        mode=challenge.get("output_mode","text")
        for rep in range(1,repetitions+1):
            work=dest/challenge["id"]/f"r{rep:02d}"
            work.mkdir(parents=True)
            fixture_root=fixture_root or Path(__file__).resolve().parent
            inputs=copy_inputs(challenge,work,fixture_root)
            request=envelope(challenge,rep,seed+rep-1,inputs)
            write_json(work/"request.json",request)
            start=time.monotonic()
            if any(i["kind"] not in c.get("input_capabilities",["text"]) for i in inputs):
                result={"status":"unsupported","error_code":"unsupported_input"}
            elif not set(mode.split("+")).issubset(c["capabilities"]):
                result={"status":"unsupported","error_code":"unsupported_output"}
            else:
                raw=command_request(c,request,work,config_dir) if c["adapter"]=="command" else api_request(c,request)
                result=validate_response(raw,mode,work)
            # Never publish raw provider responses, tracebacks, or arbitrary environment values.
            rec={"challenge_id":challenge["id"],"mode":mode,"repetition":rep,"seed":request["seed"],
                 "prompt_sha256":sha(canonical(request)),"wall_seconds":round(time.monotonic()-start,6),**result}
            write_json(work/"result.json",rec)
            manifest["records"].append({"challenge_id":challenge["id"],"repetition":rep,"status":rec["status"],
                                        "record_path":str((work/"result.json").relative_to(dest)),
                                        "record_sha256":sha((work/"result.json").read_bytes())})
            write_json(dest/"manifest.json",manifest)
    manifest["finished_utc"]=dt.datetime.now(dt.timezone.utc).isoformat()
    write_json(dest/"manifest.json",manifest)
    return manifest
