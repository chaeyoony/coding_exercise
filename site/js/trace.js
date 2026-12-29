// 🔬 한 줄씩 따라가기: 파이썬 코드를 실제로 실행하면서 "어느 줄을 실행하고, 변수가 어떻게 바뀌고, 함수 프레임이 어떻게 쌓이고 사라지는지"를
// 단계별로 기록해 보여 준다. (엔진 변경 없이 runScript 로 추적 코드를 함께 실행한다)

const TRACER = String.raw`
import sys, json, io, types

def _trace_main(src, call_expr, inputs, ds_names):
    MAXSTEPS = 400
    steps = []
    out = io.StringIO()
    g = {"__name__": "__main__"}
    for _n in ds_names:
        if _n in globals():
            g[_n] = globals()[_n]
    inp = list(inputs)

    def fake_input(prompt=""):
        out.write(str(prompt))
        v = inp.pop(0) if inp else ""
        out.write(v + "\n")
        return v
    g["input"] = fake_input

    class _Stop(Exception):
        pass

    def short(v):
        try:
            if isinstance(v, types.FunctionType):
                return "함수 " + v.__name__
            r = repr(v)
        except Exception:
            r = "<표시할 수 없음>"
        return r if len(r) <= 60 else r[:57] + "…"

    def rp(v):
        try:
            if isinstance(v, types.FunctionType):
                cells = []
                for n, c in zip(v.__code__.co_freevars, v.__closure__ or ()):
                    try:
                        cells.append(n + "=" + short(c.cell_contents))
                    except ValueError:
                        cells.append(n + "=(아직 없음)")
                s = "함수 " + v.__name__
                return s + ("  · 기억하는 값: " + ", ".join(cells) if cells else "")
            if isinstance(v, type):
                return "클래스 " + v.__name__
            if isinstance(v, types.ModuleType):
                return "모듈 " + v.__name__
            if isinstance(v, (types.BuiltinFunctionType, types.MethodType)):
                return "함수 " + getattr(v, "__name__", "?")
            r = repr(v)
        except Exception:
            r = "<표시할 수 없음>"
        return r if len(r) <= 90 else r[:87] + "…"

    def grid(v):
        # 배열(2차원 이상)·표·시리즈는 한 줄로 줄이지 않고 줄을 나눈 모습 그대로 보여 준다
        try:
            mod, name = type(v).__module__.split(".")[0], type(v).__name__
            if mod == "numpy" and name == "ndarray" and v.ndim >= 2:
                r = str(v) if v.size <= 200 else str(v[:8])
                note = "shape " + str(v.shape)
            elif mod == "pandas" and name in ("DataFrame", "Series"):
                r = v.head(8).to_string()
                note = (str(v.shape[0]) + "행 " + str(v.shape[1]) + "열") if name == "DataFrame" else ("값 " + str(len(v)) + "개")
            else:
                return None
            ls = r.split(chr(10))
            if len(ls) > 12:
                ls = ls[:12] + ["…"]
            return chr(10).join(x[:160] for x in ls) + chr(10) + "(" + note + ")"
        except Exception:
            return None

    def snap(frame):
        fs = []
        f = frame
        while f is not None:
            if f.f_code.co_filename == "<user>":
                fs.append(f)
            f = f.f_back
        fs.reverse()
        res = []
        for f in fs:
            is_mod = f.f_code.co_name == "<module>"
            loc = f.f_globals if is_mod else f.f_locals
            free = set(f.f_code.co_freevars)
            vs = []
            for k, v in list(loc.items()):
                if k.startswith("__") or (is_mod and k == "input"):
                    continue
                vs.append({"n": k, "v": rp(v), "free": k in free, "m": grid(v)})
            res.append({"name": "전역" if is_mod else f.f_code.co_name, "mod": is_mod, "line": f.f_lineno, "vars": vs})
        return res

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "<user>":
            return None
        if event not in ("call", "line", "return", "exception"):
            return tracer
        if len(steps) >= MAXSTEPS:
            raise _Stop()
        st = {"ev": event, "line": frame.f_lineno, "func": "전역" if frame.f_code.co_name == "<module>" else frame.f_code.co_name,
              "stack": snap(frame), "out": out.getvalue()[-1500:]}
        if event == "return":
            st["ret"] = rp(arg)
        if event == "exception":
            st["exc"] = arg[0].__name__ + ": " + str(arg[1])
        steps.append(st)
        return tracer

    old = sys.stdout
    sys.stdout = out
    err = None
    err_line = None
    truncated = False
    result = None
    try:
        code_obj = compile(src, "<user>", "exec")
        sys.settrace(tracer)
        exec(code_obj, g)
        if call_expr:
            exec(compile("__call_result__ = " + call_expr, "<call>", "exec"), g)
            result = rp(g.get("__call_result__"))
    except _Stop:
        truncated = True
    except SyntaxError as e:
        err = "문법 오류: " + str(e.msg) + " (" + str(e.lineno) + "줄)"
        err_line = e.lineno
    except BaseException as e:
        err = type(e).__name__ + ": " + str(e)
        tb = e.__traceback__
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == "<user>":
                err_line = tb.tb_lineno
            tb = tb.tb_next
    finally:
        sys.settrace(None)
        sys.stdout = old
    print(json.dumps({"steps": steps, "error": err, "err_line": err_line, "truncated": truncated, "result": result, "out": out.getvalue()[-3000:]}, ensure_ascii=False))
`;

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// 이번 줄이 하는 일을 쉬운 말로
function explainLine(src) {
  const L = src.trim();
  let m;
  if (/^def\s/.test(L)) return '<b>def</b>는 함수를 <b>만들어서 이름에 붙여 두기만</b> 해요. 이때는 안쪽 코드가 실행되지 않아요. 나중에 <code>이름()</code>으로 부를 때 비로소 안쪽 코드가 한 줄씩 실행돼요.';
  if (/^class\s/.test(L)) return '<b>class</b>는 클래스(설계도)를 만들어 이름에 붙여 두는 줄이에요. 객체를 만들 때 이 설계도를 써요.';
  if (/^return\b/.test(L)) return '<b>return</b>: 값을 계산해서 함수를 부른 곳으로 <b>돌려주고</b>, 이 함수의 실행을 끝내요. 이 함수의 작업 공간(프레임)도 사라져요.';
  if ((m = L.match(/^nonlocal\s+(.+)/))) return `<b>nonlocal ${esc(m[1])}</b>: 안쪽 함수가 <b>바깥 함수에 있는 변수</b>(${esc(m[1])})를 새로 만들지 않고 그대로 가져다 고쳐 쓰겠다는 선언이에요. 그래서 함수를 여러 번 불러도 값이 이어져요. (🔗 표시가 바깥에서 기억해 둔 값이에요)`;
  if ((m = L.match(/^global\s+(.+)/))) return `<b>global ${esc(m[1])}</b>: 함수 안에서 바깥(전역)의 변수를 직접 고쳐 쓰겠다는 선언이에요.`;
  if ((m = L.match(/^for\s+(.+?)\s+in\s+(.+):?$/))) return `<b>for</b>: 반복할 대상(<code>${esc(m[2].replace(/:$/, ''))}</code>)에서 <b>다음 값을 하나 꺼내 <code>${esc(m[1])}</code>에 넣고</b> 아래 들여쓴 코드를 실행해요. 꺼낼 값이 더 없으면 반복이 끝나요.`;
  if (/^while\b/.test(L)) return '<b>while</b>: 조건이 <b>참이면</b> 아래 들여쓴 코드를 실행하고, 끝나면 다시 이 줄로 돌아와 조건을 또 확인해요. 거짓이 되면 반복이 끝나요.';
  if (/^(if|elif)\b/.test(L)) return '<b>조건 확인</b>: 조건이 참이면 아래 들여쓴 코드를 실행하고, 거짓이면 건너뛰고 다음 elif/else로 가요.';
  if (/^else\b/.test(L)) return '<b>else</b>: 위의 조건들이 모두 거짓일 때 실행하는 부분이에요.';
  if (/^try\b/.test(L)) return '<b>try</b>: 오류가 날 수 있는 코드를 시도해요. 오류가 나면 아래 except로 넘어가요.';
  if (/^except\b/.test(L)) return '<b>except</b>: 오류가 났을 때 실행하는 부분이에요.';
  if (/^finally\b/.test(L)) return '<b>finally</b>: 오류가 나든 안 나든 마지막에 항상 실행해요.';
  if (/^(import|from)\s/.test(L)) return '<b>import</b>: 다른 사람이 만들어 둔 도구 모음(모듈)을 가져와 쓸 수 있게 해요.';
  if (/^print\s*\(/.test(L)) return '<b>print</b>: 괄호 안의 값을 계산해서 화면(출력)에 보여 줘요.';
  if ((m = L.match(/^([\w.\[\], ]+?)\s*(\+|-|\*\*|\*|\/\/|\/|%)=\s*(.+)$/))) return `<code>${esc(m[1])} ${esc(m[2])}= ${esc(m[3])}</code>는 <code>${esc(m[1])} = ${esc(m[1])} ${esc(m[2])} ${esc(m[3])}</code>과 같아요. <b>지금 값에 계산해서 다시 저장</b>해요.`;
  if (/^[\w.\[\]"', ()*]+\s*=(?!=)\s*.+/.test(L)) return '<b>대입</b>: <b>오른쪽을 먼저 계산</b>하고, 그 값을 <b>왼쪽 이름에 저장</b>해요. (이름은 값을 가리키는 이름표예요)';
  if (/^\w[\w.]*\(.*\)$/.test(L)) return '<b>함수 호출</b>: 함수를 부르면 새 작업 공간(프레임)이 만들어지고, 안쪽 코드가 한 줄씩 실행돼요. 끝나면 이 줄로 돌아와요.';
  return '이 줄을 실행해요.';
}

// 앞 단계와 비교해 바뀐 것
function diffSteps(prev, cur) {
  const changes = [];
  if (!prev) return { changes, note: '' };
  const key = (f, i) => `${i}|${f.name}`;
  const pm = new Map(prev.stack.map((f, i) => [key(f, i), f]));
  const cm = new Map(cur.stack.map((f, i) => [key(f, i), f]));
  let note = '';
  for (const [k, f] of cm) {
    const pf = pm.get(k);
    if (!pf) { note += `새 프레임 <b>${esc(f.name)}</b>이(가) 생겼어요. `; continue; }
    const pv = new Map(pf.vars.map(v => [v.n, v.v]));
    for (const v of f.vars) {
      if (!pv.has(v.n)) changes.push({ frame: f.name, n: v.n, from: null, to: v.v });
      else if (pv.get(v.n) !== v.v) changes.push({ frame: f.name, n: v.n, from: pv.get(v.n), to: v.v });
    }
  }
  for (const [k, f] of pm) if (!cm.has(k)) note += `프레임 <b>${esc(f.name)}</b>이(가) 끝나서 사라졌어요. `;
  return { changes, note };
}

function narrate(steps, i, lines) {
  const s = steps[i], prev = steps[i - 1];
  const src = lines[s.line - 1] ?? '';
  const d = diffSteps(prev, s);
  let html = '';
  if (i === 0 && s.ev === 'line') html += '<p>실행이 시작됐어요. 위에서 아래로 <b>한 줄씩</b> 실행해요.</p>';
  if (d.note && s.ev !== 'call') html += `<p>${d.note}</p>`;
  if (d.changes.length) {
    html += '<p><b>방금 바뀐 것</b></p><ul class="tr-chg">' + d.changes.map(c => `<li><code>${esc(c.n)}</code>${c.frame !== '전역' ? ` <span class="muted">(${esc(c.frame)} 안)</span>` : ''}: ${c.from === null ? `새로 만들어짐 → <code>${esc(c.to)}</code>` : `<code>${esc(c.from)}</code> → <code>${esc(c.to)}</code>`}</li>`).join('') + '</ul>';
  }
  if (s.ev === 'call') {
    const f = s.stack[s.stack.length - 1];
    const args = f.vars.filter(v => !v.free).map(v => `${esc(v.n)}=${esc(v.v)}`).join(', ');
    html += `<p>📞 <b>${esc(s.func)}()</b> 함수가 불렸어요. 새 작업 공간(프레임)이 만들어졌어요${args ? ` — 받은 값이 매개변수에 들어갔어요: <code>${args}</code>` : ''}. 함수의 맨 윗줄(def)에서 시작해 안쪽 코드를 한 줄씩 실행해요.</p>`;
  } else if (s.ev === 'return') {
    html += `<p>↩️ <code>${esc(src.trim())}</code> — 함수 <b>${esc(s.func)}</b>가 끝나요. 돌려주는 값: <code>${esc(s.ret)}</code>. 이 함수의 프레임은 곧 사라지고, 값은 함수를 부른 곳으로 전달돼요.</p>`;
  } else if (s.ev === 'exception') {
    html += `<p>💥 오류가 났어요: <code>${esc(s.exc)}</code></p>`;
  } else {
    html += `<p>▶ <b>${s.line}번째 줄</b>을 지금 실행해요: <code>${esc(src.trim())}</code></p><p class="tr-why">${explainLine(src)}</p>`;
  }
  return html;
}

function framesHtml(s, prevS) {
  const pm = prevS ? new Map(prevS.stack.map((f, i) => [`${i}|${f.name}`, new Map(f.vars.map(v => [v.n, v.v]))])) : new Map();
  return s.stack.map((f, i) => {
    const last = i === s.stack.length - 1;
    const pv = pm.get(`${i}|${f.name}`);
    const rows = f.vars.length ? f.vars.map(v => {
      const changed = pv && (!pv.has(v.n) || pv.get(v.n) !== v.v);
      return `<tr class="${changed ? 'chg' : ''}"><td class="tn">${v.free ? '🔗 ' : ''}${esc(v.n)}</td><td class="tv">${v.m ? `<pre class="tr-m">${esc(v.m)}</pre>` : esc(v.v)}</td></tr>`;
    }).join('') : '<tr><td class="muted" colspan="2">(아직 변수가 없어요)</td></tr>';
    const title = f.mod ? '🌐 전역 (프로그램 전체)' : `📦 함수 ${esc(f.name)}() 의 작업 공간`;
    return `<div class="tr-frame ${last ? 'cur' : ''}"><div class="tr-fh">${title}${last ? ' <span class="badge">지금 여기</span>' : ''}${s.ev === 'return' && last ? ` <span class="badge" style="background:rgba(46,160,67,.2)">반환값 ${esc(s.ret)}</span>` : ''}</div><table>${rows}</table></div>`;
  }).join('');
}

export async function runTrace({ code, call, inputs, engine, datasets, packages, files }, status) {
  const names = Object.keys(datasets || {});
  const script = TRACER + `\n_trace_main(${JSON.stringify(code)}, ${JSON.stringify(call || '')}, ${JSON.stringify(inputs || [])}, ${JSON.stringify(names)})\n`;
  const r = await engine.runScript({ code: script, prelude: '', datasets: datasets || {}, packages: packages || [], files: files || [] }, status);
  if (!r.ok) throw new Error(r.error || '실행하지 못했어요');
  const line = r.stdout.trim().split('\n').pop();
  return JSON.parse(line);
}

// 도식(SVG)에서 이번 단계의 줄에 해당하는 칸을 찾는다
function makeHighlighter(diagBox, steps) {
  const info = [...diagBox.querySelectorAll('svg.flow')].map(sv => ({
    sv, main: sv.dataset.main === '1', func: sv.dataset.func, l1: Number(sv.dataset.l1), end: Number(sv.dataset.end),
    nodes: [...sv.querySelectorAll('.fl-n[data-l1]')].map(g => ({ g, a: Number(g.dataset.l1), b: Number(g.dataset.l2) })),
  }));
  const pick = (f, line) => {
    const dg = f.mod ? info.find(d => d.main) : (info.find(d => !d.main && d.func === f.name && line >= d.l1 && line <= d.end) || info.find(d => !d.main && d.func === f.name));
    if (!dg) return null;
    let best = null;
    for (const n of dg.nodes) if (n.a <= line && line <= n.b && (!best || n.b - n.a < best.b - best.a)) best = n;
    return best && best.g;
  };
  const per = steps.map(st => st.stack.map((f, k) => ({ g: pick(f, f.line), cur: k === st.stack.length - 1 })));
  return function apply(i) {
    diagBox.querySelectorAll('.fl-n.run, .fl-n.wait, .fl-n.seen').forEach(el => el.classList.remove('run', 'wait', 'seen'));
    for (let k = 0; k < i; k++) per[k].forEach(x => x.cur && x.g && x.g.classList.add('seen'));
    per[i].forEach(x => { if (x.g) x.g.classList.add(x.cur ? 'run' : 'wait'); });
    const cur = per[i].find(x => x.cur && x.g)?.g;
    if (!cur) return;
    const c = cur.closest('.fl-scroll');
    if (c) {
      const cr = c.getBoundingClientRect(), gr = cur.getBoundingClientRect();
      c.scrollTop += gr.top - cr.top - c.clientHeight / 2 + gr.height / 2;
      c.scrollLeft += gr.left - cr.left - c.clientWidth / 2 + gr.width / 2;
      const r2 = c.getBoundingClientRect();
      if (r2.bottom < 80 || r2.top > innerHeight - 40) c.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  };
}

export function mountPlayer(box, trace, code, hooks = {}) {
  const lines = code.split('\n');
  const steps = trace.steps;
  const hl = hooks.diagBox ? makeHighlighter(hooks.diagBox, steps) : null;
  let i = 0, timer = null;
  box.innerHTML = `
    <div class="tr-top">
      <div class="tr-ctrl">
        <button type="button" data-a="first" title="처음">⏮</button><button type="button" data-a="prev" title="이전 단계">◀</button>
        <button type="button" data-a="play" class="primary">▶ 자동 재생</button>
        <button type="button" data-a="next" title="다음 단계">▶|</button><button type="button" data-a="last" title="끝">⏭</button>
        <input type="range" min="0" max="${Math.max(0, steps.length - 1)}" value="0" class="tr-range"><span class="tr-pos muted"></span>
      </div>
      <div class="tr-nar"></div>
    </div>`;
  const bottom = hooks.bottomBox || box;
  bottom.innerHTML = `
    <div class="tr-fr"></div>
    <div class="tr-out-h muted">📺 지금까지의 출력</div><pre class="tr-out out"></pre>
    ${trace.truncated ? '<p class="muted">⚠️ 단계가 너무 많아서 처음 400단계까지만 보여 줘요.</p>' : ''}
    ${trace.error ? `<p class="status bad">실행 중 오류: ${esc(trace.error)}${trace.err_line ? ` (${trace.err_line}번째 줄)` : ''}</p>` : ''}
    ${trace.result != null ? `<p class="muted">호출한 식의 결과: <code>${esc(trace.result)}</code></p>` : ''}
    <p class="muted" style="font-size:.82rem">도식에서 <b style="color:#e8590c">주황색 굵은 테두리</b>가 지금 실행 중인 칸, 점선 주황색은 함수를 부른 칸(돌아올 곳), 흐릿한 칸은 아직 지나가지 않은 칸이에요.</p>`;
  const $ = s => box.querySelector(s) || bottom.querySelector(s);
  const range = $('.tr-range'), pos = $('.tr-pos'), nar = $('.tr-nar'), fr = $('.tr-fr'), out = $('.tr-out');
  const show = () => {
    const s = steps[i];
    range.value = i; pos.textContent = `${i + 1} / ${steps.length} 단계`;
    nar.innerHTML = narrate(steps, i, lines);
    fr.innerHTML = framesHtml(s, steps[i - 1]);
    out.textContent = s.out || '(아직 출력이 없어요)';
    hl?.(i);
  };
  const go = n => { i = Math.min(steps.length - 1, Math.max(0, n)); show(); };
  const stop = () => { clearInterval(timer); timer = null; const b = $('[data-a=play]'); if (b) b.textContent = '▶ 자동 재생'; };
  box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    const a = b.dataset.a;
    if (a === 'play') {
      if (timer) { stop(); return; }
      b.textContent = '⏸ 멈추기';
      timer = setInterval(() => { if (i >= steps.length - 1) { stop(); return; } go(i + 1); }, 900);
      return;
    }
    stop();
    go(a === 'first' ? 0 : a === 'last' ? steps.length - 1 : a === 'prev' ? i - 1 : i + 1);
  });
  range.oninput = () => { stop(); go(Number(range.value)); };
  if (steps.length) go(0);
  return () => { stop(); hooks.diagBox?.querySelectorAll('.fl-n.run, .fl-n.wait, .fl-n.seen').forEach(el => el.classList.remove('run', 'wait', 'seen')); };
}
