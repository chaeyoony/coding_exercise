import os
os.environ["MPLBACKEND"] = "Agg"  # 화면 없이 그리는 방식 (따라가기에서도 필요)
import io, json, math, sys, traceback, contextlib

_ns = {}
_FILE = "<코드>"


def _cell(x):
    """파이썬 값을 JSON으로 바꿀 수 있는 값으로 정리한다."""
    if x is None:
        return None
    if isinstance(x, (str, bool)):
        return x
    if hasattr(x, "tolist") and not isinstance(x, (list, tuple, dict)):
        try:
            return _cell(x.tolist())
        except Exception:
            pass
    if isinstance(x, int):
        return x
    if isinstance(x, float):
        return None if (math.isnan(x) or math.isinf(x)) else x
    if isinstance(x, (list, tuple)):
        return [_cell(i) for i in x]
    if isinstance(x, (set, frozenset)):
        try:
            return [_cell(i) for i in sorted(x)]
        except TypeError:
            return [_cell(i) for i in x]
    if isinstance(x, dict):
        return {str(k): _cell(v) for k, v in x.items()}
    try:
        import pandas as pd
        if pd.isna(x):
            return None
    except Exception:
        pass
    return str(x)


def _to_table(v):
    import pandas as pd
    if isinstance(v, pd.Series):
        v = v.to_frame(name=v.name if v.name is not None else "value")
    if isinstance(v, pd.DataFrame):
        idx = v.index
        unnamed = all(n is None for n in idx.names)
        if unnamed and str(idx.dtype).startswith(("int", "Int", "uint")):
            v = v.reset_index(drop=True)
        else:
            v = v.reset_index()
        cols = [str(c) for c in v.columns]
        rows = [[_cell(c) for c in r] for r in v.itertuples(index=False, name=None)]
        return {"columns": cols, "rows": rows}
    if isinstance(v, (list, tuple)):
        if v and all(isinstance(r, (list, tuple)) for r in v):
            n = max(len(r) for r in v)
            return {"columns": [f"col{i+1}" for i in range(n)], "rows": [[_cell(c) for c in r] for r in v]}
        return {"columns": ["value"], "rows": [[_cell(c)] for c in v]}
    if hasattr(v, "tolist"):
        return _to_table(v.tolist())
    return {"columns": ["value"], "rows": [[_cell(v)]]}


def _fmt_exc(e):
    if isinstance(e, SyntaxError) and (e.filename == _FILE or e.filename is None):
        txt = (e.text or "").rstrip("\n")
        return f"문법 오류 ({e.lineno}번째 줄): {e.msg}\n    {txt.strip()}"
    tb = traceback.extract_tb(e.__traceback__)
    frames = [f for f in tb if f.filename == _FILE]
    lines = []
    for f in frames:
        src = (f.line or "").strip()
        lines.append(f"  {f.lineno}번째 줄: {src}" if src else f"  {f.lineno}번째 줄")
    if isinstance(e, RecursionError):
        uniq = []
        for l in lines:
            if l not in uniq:
                uniq.append(l)
        lines = uniq
        hint = ("\n힌트: 함수가 자기 자신을 끝없이 불러서 멈췄어요(무한 재귀). "
                "__eq__ 안에서 self == other 를 쓰면 __eq__ 를 또 부르니, "
                "self.x == other.x and self.y == other.y 처럼 값을 하나씩 비교하세요.")
        return "\n".join(lines) + "\nRecursionError: 재귀가 너무 깊어요" + hint
    head = f"{type(e).__name__}: {e}"
    return ("\n".join(lines) + "\n" if lines else "") + head


def _reset(csvs):
    global _ns
    _ns = {"__name__": "__main__"}
    if csvs:
        import pandas as pd
        for name, text in csvs.items():
            _ns[name] = pd.read_csv(io.StringIO(text))


def _exec_user(code):
    out = io.StringIO()
    err = None
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        try:
            exec(compile(code, _FILE, "exec"), _ns)
        except BaseException as e:  # noqa
            err = _fmt_exc(e)
    return out.getvalue(), err


def run_table(code, csvs_json):
    _reset(json.loads(csvs_json))
    stdout, err = _exec_user(code)
    if err:
        return json.dumps({"ok": False, "error": err, "stdout": stdout})
    if "result" not in _ns:
        return json.dumps({"ok": False, "error": "result 라는 이름의 변수에 정답을 담아 주세요. 예: result = ...", "stdout": stdout})
    try:
        table = _to_table(_ns["result"])
    except Exception as e:  # noqa
        return json.dumps({"ok": False, "error": "result 를 표로 바꾸지 못했습니다: " + str(e), "stdout": stdout})
    return json.dumps({"ok": True, "table": table, "stdout": stdout}, allow_nan=False)


def run_tests(code, calls_json, csvs_json, setup=""):
    _reset(json.loads(csvs_json))
    # 보조코드가 "# before-user" 로 시작하면 학생 코드보다 먼저 실행한다 (미리 만들어 둔 모듈 import 용)
    before = setup.startswith("# before-user")
    if before:
        exec(compile(setup, "<보조코드>", "exec"), _ns)
    stdout, err = _exec_user(code)
    if err:
        return json.dumps({"ok": False, "error": err, "stdout": stdout})
    if setup and not before:
        exec(compile(setup, "<보조코드>", "exec"), _ns)   # 채점용 숨은 보조 함수(클래스 문제 등)
    results = []
    for call in json.loads(calls_json):
        out = io.StringIO()
        try:
            with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
                val = eval(compile(call, "<테스트>", "eval"), _ns)
            results.append({"ok": True, "value": _cell(val), "stdout": out.getvalue()})
        except BaseException as e:  # noqa
            results.append({"ok": False, "error": _fmt_exc(e), "stdout": out.getvalue()})
    return json.dumps({"ok": True, "results": results, "stdout": stdout}, allow_nan=False)


def run_script(code, prelude, csvs_json="{}"):
    """출력 채점용: 미리 주어진 코드(prelude)를 먼저 실행하고 사용자 코드를 실행해 출력(stdout)을 돌려준다."""
    _reset(json.loads(csvs_json))
    out = io.StringIO()
    err = None
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        try:
            if prelude:
                exec(compile(prelude, "<주어진코드>", "exec"), _ns)
            exec(compile(code, _FILE, "exec"), _ns)
        except BaseException as e:  # noqa
            err = _fmt_exc(e)
    return json.dumps({"ok": err is None, "error": err, "stdout": out.getvalue()}, allow_nan=False)


# ---------- 차트 채점: 그려진 그래프에서 '데이터'를 읽어 낸다 ----------
def _num(v):
    """좌표값 하나를 비교하기 좋은 값으로."""
    if hasattr(v, "item"):
        v = v.item()
    if isinstance(v, bool) or v is None:
        return v
    if isinstance(v, (int, float)):
        return None if (math.isnan(v) or math.isinf(v)) else round(float(v), 3)
    return str(v)


def _axis_labels(axis):
    return [(float(t), lab.get_text()) for t, lab in zip(axis.get_ticklocs(), axis.get_ticklabels())]


def _cat(pos, ticks):
    """막대 위치가 눈금 글자(범주 이름)에 해당하면 그 이름을, 아니면 숫자를 돌려준다."""
    for t, s in ticks:
        if s and abs(t - pos) < 1e-6:
            try:
                float(s.replace("\u2212", "-").replace(",", ""))
                break
            except ValueError:
                return s
    return _num(pos)


def np_rows(mesh):
    """QuadMesh(히트맵)의 값을 행별 목록으로."""
    arr = mesh.get_array()
    if arr.ndim == 1:
        h, w = mesh.get_coordinates().shape[:2]
        arr = arr.reshape(h - 1, w - 1)
    return arr.tolist()


def _chart_spec():
    import matplotlib.pyplot as plt
    from matplotlib.container import BarContainer
    from matplotlib.collections import PathCollection
    from matplotlib.patches import Wedge
    axes = []
    for num in plt.get_fignums():
        fig = plt.figure(num)
        fig.canvas.draw()
        for ax in fig.axes:
            a = {"title": ax.get_title(), "xlabel": ax.get_xlabel(), "ylabel": ax.get_ylabel(),
                 "bars": [], "lines": [], "points": [], "pie": [], "legend": []}
            xt, yt = _axis_labels(ax.xaxis), _axis_labels(ax.yaxis)
            for c in ax.containers:
                if not isinstance(c, BarContainer):
                    continue
                horiz = getattr(c, "orientation", "vertical") == "horizontal"
                for r in c.patches:
                    if horiz:
                        a["bars"].append([_cat(r.get_y() + r.get_height() / 2, yt), _num(r.get_width()), _num(r.get_x())])
                    else:
                        a["bars"].append([_cat(r.get_x() + r.get_width() / 2, xt), _num(r.get_height()), _num(r.get_y())])
                if horiz:
                    a["horizontal"] = True
            wedges = [p for p in ax.patches if isinstance(p, Wedge)]
            if wedges:
                labels = [t.get_text() for t in ax.texts]
                for i, w in enumerate(wedges):
                    a["pie"].append(_num((w.theta2 - w.theta1) / 360))
                a["pielabels"] = [s for s in labels if not s.strip().endswith("%")]
            for ln in ax.lines:
                xs = [_cat(v, xt) if isinstance(v, (int, float)) else _num(v) for v in ln.get_xdata(orig=True)]
                ys = [_num(v) for v in ln.get_ydata(orig=True)]
                if xs:
                    a["lines"].append({"x": xs, "y": ys})
            for col in ax.collections:
                if isinstance(col, PathCollection):
                    a["points"] += [[_num(x), _num(y)] for x, y in col.get_offsets().tolist()]
            for col in ax.collections:   # seaborn 히트맵
                if type(col).__name__ == "QuadMesh" and ax.get_label() != "<colorbar>":
                    for i, row in enumerate(np_rows(col)):
                        a["bars"].append([_cat(i + 0.5, yt)] + [_num(v) for v in row])
            for im in ax.images:   # 히트맵: 한 줄씩 값 비교
                for i, row in enumerate(im.get_array().tolist()):
                    a["bars"].append([_cat(i, yt)] + [_num(v) for v in row])
            leg = ax.get_legend()
            if leg:
                a["legend"] = [t.get_text() for t in leg.get_texts()]
            axes.append(a)
    return axes


def run_chart(code, csvs_json):
    import os, base64, warnings
    os.environ["MPLBACKEND"] = "Agg"
    warnings.filterwarnings("ignore")
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib import font_manager
    plt.close("all")
    matplotlib.rcdefaults()
    if os.path.exists("/tmp/NanumGothic.ttf"):
        font_manager.fontManager.addfont("/tmp/NanumGothic.ttf")
        matplotlib.rcParams["font.family"] = "NanumGothic"
    matplotlib.rcParams["axes.unicode_minus"] = False
    _reset(json.loads(csvs_json))
    stdout, err = _exec_user(code)
    if err:
        return json.dumps({"ok": False, "error": err, "stdout": stdout})
    if not plt.get_fignums():
        return json.dumps({"ok": False, "error": "그래프가 그려지지 않았어요. plt.bar(...), plt.plot(...) 같은 그리기 함수를 불러 주세요.", "stdout": stdout})
    try:
        spec = _chart_spec()
        fig = plt.gcf()
        fig.tight_layout()
        buf = io.BytesIO()
        fig.savefig(buf, format="png", dpi=80)
        png = base64.b64encode(buf.getvalue()).decode()
    except Exception as e:  # noqa
        return json.dumps({"ok": False, "error": "그래프를 읽지 못했어요: " + str(e), "stdout": stdout})
    finally:
        plt.close("all")
    return json.dumps({"ok": True, "chart": spec, "png": png, "stdout": stdout}, allow_nan=False)
