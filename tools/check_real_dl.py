"""PyTorch·TensorFlow 문제의 정답 코드를 진짜 라이브러리(또는 연습용 엔진)로 돌려 기대값과 비교한다.
사용법: python tools/check_real_dl.py 문제.json torch|tensorflow [--lite]
문제.json 은 node -e "import('./problems_src/prac_dl.mjs').then(m=>console.log(JSON.stringify(m.default)))" 로 만든다."""
import json, os, sys
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "3"); os.environ.setdefault("CUDA_VISIBLE_DEVICES", "-1")
if "--lite" in sys.argv: sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../site/py/lite"))
lib = sys.argv[2]


def close(a, b):
    if isinstance(a, (list, tuple)): return isinstance(b, list) and len(a) == len(b) and all(close(x, y) for x, y in zip(a, b))
    if isinstance(a, float) or isinstance(b, float): return abs(a - b) <= 1e-4 * max(1, abs(b))
    return a == b


out, bad, n = {}, 0, 0
for p in json.load(open(sys.argv[1])):
    if ("import " + lib) not in p["solution"]: continue
    ns = {}
    exec(p["solution"], ns)
    for t in p["tests"]:
        n += 1
        try: v = eval(t["call"], ns)
        except Exception as e: v = f"오류 {type(e).__name__}: {e}"
        out[t["call"]] = v
        if "expected" in t and not close(v, t["expected"]) or isinstance(v, str) and v.startswith("오류 "): bad += 1; print("다름:", p["title"], t["call"][:80], v, "/", t.get("expected"))
print(lib, "테스트", n, "불일치", bad)
if "--dump" in sys.argv: json.dump(out, open(sys.argv[sys.argv.index("--dump") + 1], "w"), ensure_ascii=False)
