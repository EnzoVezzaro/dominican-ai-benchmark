import json, tempfile, unittest, sys, os, hashlib
from pathlib import Path
from unittest.mock import patch
import shutil
from dab_runner import (execute,canonical,sha,read_json,validate_response,validate_config,
                        file_metadata,api_request)
from dab_score import blind_packet,evaluate
ROOT=Path(__file__).resolve().parents[1]
DATA=read_json(ROOT/"challenges.json")
TEXT={"id":"DAB-001","prompt":"Original public test prompt.","criteria":["HIDDEN ANSWER"],"category":"language","output_mode":"text"}
DATA_SMALL={"name":"test","version":"test","challenges":[TEXT]}
class RunnerTests(unittest.TestCase):
    def cfg(self):
        return read_json(ROOT/"configs/demo.json")
    def test_transport_fixture_no_criteria_and_coverage(self):
        with tempfile.TemporaryDirectory() as d:
            out=Path(d)/"run"
            m=execute(DATA,self.cfg(),ROOT/"configs",out,repetitions=1,ids={"DAB-001","DAB-021","DAB-026","DAB-040"})
            self.assertEqual([x["status"] for x in m["records"]],["completed","unsupported","unsupported","unsupported"])
            request=read_json(out/"DAB-001/r01/request.json")
            self.assertEqual(set(request),{"protocol","challenge_id","prompt","output_mode","repetition","seed","inputs"})
            self.assertNotIn("criteria",request)
            blind=Path(d)/"blind"
            self.assertEqual(blind_packet(DATA,[out],blind),1)
            cases=read_json(blind/"review-packet.json")
            self.assertNotIn("provider",cases[0]);self.assertNotIn("model",cases[0])
            mapping=read_json(blind/"PRIVATE-coordinator-map.json")
            partial=evaluate(out,DATA,[],mapping)
            self.assertEqual(partial["coverage"],.25)
            self.assertIsNone(partial["fixed_scope_platano_power"])
            case=cases[0]["blind_id"]
            dims={"comprehension":4,"cultural_context":4,"pragmatics_register":4,"task_completion":4,"calibration_respect":4}
            ratings=[{"blind_id":case,"reviewer_id":r,"dimensions":dims,"mandatory_gate_passed":True,"notes":"fixture test"} for r in ["a","b"]]
            scores=evaluate(out,DATA,ratings,mapping)
            self.assertAlmostEqual(scores["conditional_reviewed_quality"],80)
            self.assertAlmostEqual(scores["fixed_scope_platano_power"],20)
            self.assertTrue(scores["synthetic_fixture"])
            # Provenance edits must be caught.
            with (out/"DAB-001/r01/result.json").open("a") as f:f.write(" ")
            with self.assertRaises(ValueError):evaluate(out,DATA,ratings,mapping)
    def test_review_disagreement_requires_third(self):
        with tempfile.TemporaryDirectory() as d:
            out=Path(d)/"run";blind=Path(d)/"blind"
            execute(DATA_SMALL,self.cfg(),ROOT/"configs",out,1)
            blind_packet(DATA_SMALL,[out],blind)
            case=read_json(blind/"review-packet.json")[0]["blind_id"]
            mapping=read_json(blind/"PRIVATE-coordinator-map.json")
            dims={k:4 for k in ("comprehension","cultural_context","pragmatics_register","task_completion","calibration_respect")}
            rows=[{"blind_id":case,"reviewer_id":"a","dimensions":dims,"mandatory_gate_passed":True,"notes":"a"},
                  {"blind_id":case,"reviewer_id":"b","dimensions":dims,"mandatory_gate_passed":False,"notes":"b"}]
            self.assertEqual(evaluate(out,DATA_SMALL,rows,mapping)["adjudications_needed"],1)
            rows.append({**rows[0],"reviewer_id":"c"})
            self.assertAlmostEqual(evaluate(out,DATA_SMALL,rows,mapping)["fixed_scope_platano_power"],80)
    def test_real_fixture_bytes_and_missing_artifacts(self):
        image=ROOT/"fixtures/colmado-receipt.png";audio=ROOT/"fixtures/rehearsal-clicks.wav"
        self.assertEqual(file_metadata(image,"image")["width"],650)
        self.assertEqual(file_metadata(audio,"audio")["duration_seconds"],5)
        with tempfile.TemporaryDirectory() as d:
            p=Path(d);shutil.copyfile(image,p/"a.png");shutil.copyfile(audio,p/"b.wav")
            ok={"status":"completed","text":"","artifacts":[{"kind":"image","path":"a.png"},{"kind":"audio","path":"b.wav"}]}
            self.assertEqual(validate_response(ok,"image+audio",p)["status"],"completed")
            self.assertEqual(validate_response({"status":"completed","text":"description only"},"image",p)["status"],"invalid")
            self.assertEqual(validate_response({"status":"completed","artifacts":[{"kind":"image","path":"../a.png"}]},"image",p)["status"],"invalid")
            (p/"link.png").symlink_to(image)
            self.assertEqual(validate_response({"status":"completed","artifacts":[{"kind":"image","path":"link.png"}]},"image",p)["status"],"invalid")
            bad=bytearray(image.read_bytes());bad[50]^=1;(p/"bad.png").write_bytes(bad)
            self.assertEqual(validate_response({"status":"completed","artifacts":[{"kind":"image","path":"bad.png"}]},"image",p)["status"],"invalid")
    def test_network_opt_in_and_invalid_model_only(self):
        c=self.cfg(); c.update(network_access=True)
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaisesRegex(ValueError,"--allow-network"):execute(DATA_SMALL,c,ROOT/"configs",Path(d)/"run",1)
        c=self.cfg();c["tools"]=["browser"]
        with self.assertRaises(ValueError):validate_config(c)
    def test_fixture_input_unsupported_and_hash(self):
        fixture=ROOT/"fixtures/colmado-receipt.png"
        c={**TEXT,"inputs":[{"kind":"image","path":"fixtures/colmado-receipt.png","sha256":sha(fixture.read_bytes())}]}
        data={"version":"test","challenges":[c]}
        with tempfile.TemporaryDirectory() as d:
            m=execute(data,self.cfg(),ROOT/"configs",Path(d)/"run",1,ids={"DAB-001"})
            self.assertEqual(m["records"][0]["status"],"unsupported")
            c["inputs"][0]["sha256"]="0"*64
            with self.assertRaisesRegex(ValueError,"hash mismatch"):execute(data,self.cfg(),ROOT/"configs",Path(d)/"bad",1,ids={"DAB-001"})
    def test_api_payloads_without_charges(self):
        class FakeResponse:
            def __enter__(self):return self
            def __exit__(self,*a):pass
            def read(self,*a):return canonical(self.data)
        settings={"temperature":.2,"max_tokens":16}
        request={"prompt":"klk"}
        examples=[("openai","https://example.test/v1/chat/completions",{"choices":[{"message":{"content":"hola"}}],"usage":{"total_tokens":3}}),
                  ("anthropic","https://example.test/v1/messages",{"content":[{"type":"text","text":"hola"}],"usage":{"input_tokens":3}}),
                  ("gemini","https://example.test/v1beta/models/test:generateContent",{"candidates":[{"content":{"parts":[{"text":"hola"}]}}],"usageMetadata":{"totalTokenCount":3}})]
        for adapter,endpoint,response in examples:
            cfg={"adapter":adapter,"endpoint":endpoint,"model":"test","settings":settings}
            f=FakeResponse();f.data=response
            with patch("urllib.request.build_opener") as factory:
                factory.return_value.open.return_value=f
                self.assertEqual(api_request(cfg,request)["text"],"hola")
                req=factory.return_value.open.call_args[0][0]
                payload=json.loads(req.data)
                self.assertIn("klk",str(payload))
if __name__=="__main__":unittest.main()
