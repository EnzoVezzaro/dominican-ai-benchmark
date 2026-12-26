"""Local-only static arena and fixed Ollama streaming relay (no remote keys)."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import argparse, json, subprocess, os

SITE = Path(__file__).resolve().parent / "site"
OLLAMA = "http://127.0.0.1:11434"
class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(SITE), **kwargs)
    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()
    def local(self):
        return self.headers.get("Host") in {f"127.0.0.1:{self.server.server_port}", f"localhost:{self.server.server_port}"}
    def do_GET(self):
        if not self.local():
            return self.send_error(403)
        if self.path == "/api/local/models":
            try:
                with urlopen(OLLAMA+"/api/tags", timeout=5) as r:
                    result = {"models":[m["name"] for m in json.load(r)["models"]]}
                data=json.dumps(result).encode()
                self.send_response(200);self.send_header("Content-Type","application/json");self.end_headers();self.wfile.write(data)
            except Exception:
                self.send_error(503,"Ollama unavailable")
        else:
            super().do_GET()
    def do_POST(self):
        if self.path not in {"/api/local/chat","/api/local/aba"} or not self.local() or self.headers.get("X-DAB-Local")!="1" or self.headers.get("Origin") != "http://"+self.headers.get("Host",""):
            return self.send_error(403)
        try:
            size=int(self.headers.get("Content-Length","0"))
            if not 0<size<65536: raise ValueError()
            body=json.loads(self.rfile.read(size))
            if set(body)!={"model","messages","max_tokens","stream","stream_options"} or body["stream"] is not True or not 16<=body["max_tokens"]<=4096 or len(body["messages"])!=1 or body["messages"][0]["role"]!="user" or len(body["messages"][0]["content"])>12000: raise ValueError()
            with urlopen(OLLAMA+"/api/tags",timeout=5) as r: models={m["name"] for m in json.load(r)["models"]}
            if body["model"] not in models: return self.send_error(400,"Model is not installed")
            if self.path == "/api/local/aba":
                # Fixed backend and installed model; never execute a model-provided command.
                argv=["node",str(SITE.parent/"harnesses"/"aba"/"harness.cjs")]
                child=subprocess.Popen(argv,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True,env={k:os.environ[k] for k in ("PATH","TMPDIR","LANG") if k in os.environ})
                try:
                    child.stdin.write(json.dumps({"model":body["model"],"prompt":body["messages"][0]["content"],"maxTokens":body["max_tokens"]}));child.stdin.close()
                    self.send_response(200);self.send_header("Content-Type","text/event-stream");self.end_headers()
                    for line in child.stdout:
                        self.wfile.write(("data: "+line.strip()+"\n\n").encode());self.wfile.flush()
                finally:
                    if child.poll() is None: child.terminate()
                    child.wait(timeout=5)
                return
            req=Request(OLLAMA+"/v1/chat/completions", data=json.dumps(body).encode(),headers={"Content-Type":"application/json"})
            with urlopen(req,timeout=180) as r:
                self.send_response(200);self.send_header("Content-Type","text/event-stream");self.end_headers()
                for line in r:
                    self.wfile.write(line);self.wfile.flush()
        except (BrokenPipeError,ConnectionResetError):
            return
        except HTTPError as e:
            self.send_error(e.code,"Local provider error")
        except Exception:
            self.send_error(400,"Invalid request or local runtime unavailable")
if __name__=="__main__":
    parser=argparse.ArgumentParser();parser.add_argument("--port",default=8765,type=int)
    args=parser.parse_args();server=ThreadingHTTPServer(("127.0.0.1",args.port),Handler)
    print(f"Open http://127.0.0.1:{server.server_port}/arena/",flush=True);server.serve_forever()
