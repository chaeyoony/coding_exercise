// 코드 흐름 도식: 파이썬·R 코드를 들여쓰기/중괄호로 읽어 순서도(SVG)로 그린다.
// 실행 엔진 없이 브라우저에서 바로 동작하고, 아직 덜 쓴 코드(문법 오류)도 최대한 그려 준다.
// 사용: flowDiagrams(code, 'py' | 'r') → [{ title, svg }]  (첫 번째가 본문 흐름, 나머지는 함수별 흐름)

/* ---------------------------------------------------------------- 글자 */
const FS = 12.5, LH = 16;
const cw = c => (c.charCodeAt(0) > 0x2e80 ? 12.6 : 7.5);
const tw = s => { let w = 0; for (const c of s) w += cw(c); return w; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function wrapText(text, maxW, maxLines = 3) {
  text = String(text).replace(/\s+/g, ' ').trim() || ' ';
  const words = text.split(' ');
  const lines = []; let cur = '';
  const push = () => { lines.push(cur); cur = ''; };
  for (let word of words) {
    while (tw(word) > maxW) {                       // 한 단어가 너무 길면 글자 단위로 자른다
      let k = 0, w = 0;
      while (k < word.length && w + cw(word[k]) <= maxW - tw(cur ? cur + ' ' : '')) { w += cw(word[k]); k++; }
      if (k === 0) { if (cur) { push(); continue; } k = 1; }
      cur = (cur ? cur + ' ' : '') + word.slice(0, k); word = word.slice(k); push();
    }
    const t = cur ? cur + ' ' + word : word;
    if (tw(t) <= maxW) cur = t; else { push(); cur = word; }
  }
  if (cur) push();
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/.{0,2}$/, '') + '…'; }
  return lines;
}
function textBlock(text, maxW, maxLines) {
  const lines = wrapText(text, maxW, maxLines);
  return { lines, w: Math.max(...lines.map(tw)), h: lines.length * LH };
}

/* ---------------------------------------------------------------- 파이썬 파서 */
// 논리 줄(괄호·삼중따옴표·역슬래시로 이어진 줄을 하나로)로 나눈다
function pyLines(code) {
  const src = code.replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let i = 0, quote = null;
  while (i < src.length) {
    let indent = 0;
    for (const c of src[i]) { if (c === ' ') indent++; else if (c === '\t') indent += 4; else break; }
    let text = '', depth = 0, j = i;
    while (j < src.length) {
      const ln = src[j];
      let piece = '', k = 0, cont = false;
      while (k < ln.length) {
        const c = ln[k];
        if (quote) {
          if (c === '\\') { piece += c + (ln[k + 1] ?? ''); k += 2; continue; }
          if (ln.startsWith(quote, k)) { piece += quote; k += quote.length; quote = null; continue; }
          piece += c; k++; continue;
        }
        if (c === '#') break;
        if (c === '"' || c === "'") { const q = ln.startsWith(c.repeat(3), k) ? c.repeat(3) : c; quote = q; piece += q; k += q.length; continue; }
        if ('([{'.includes(c)) depth++; else if (')]}'.includes(c)) depth = Math.max(0, depth - 1);
        if (c === '\\' && k === ln.length - 1) { cont = true; k++; continue; }
        piece += c; k++;
      }
      if (quote && quote.length === 1) quote = null;          // 한 줄짜리 따옴표가 안 닫힌 경우(작성 중인 코드)
      piece = piece.trim();
      if (piece) text += (text ? ' ' : '') + piece;
      j++;
      if (!quote && depth === 0 && !cont) break;
    }
    if (text && !/^(['"])/.test(text) && !text.startsWith('@')) out.push({ indent, text, l1: i + 1, l2: j });
    i = j;
  }
  return out;
}

// 헤더 끝의 ':' 위치 (괄호 밖, lambda 의 ':' 는 제외)
function headerColon(text) {
  let depth = 0, quote = null, lam = 0;
  for (let k = 0; k < text.length; k++) {
    const c = text[k];
    if (quote) { if (c === '\\') k++; else if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if ('([{'.includes(c)) depth++; else if (')]}'.includes(c)) depth--;
    else if (depth === 0 && /[A-Za-z_]/.test(c) && text.startsWith('lambda', k) && !/\w/.test(text[k - 1] || ' ') && !/\w/.test(text[k + 6] || ' ')) lam++;
    else if (depth === 0 && c === ':') { if (lam > 0) lam--; else return k; }
  }
  return -1;
}
function splitTop(text, sep) {
  const parts = []; let depth = 0, quote = null, cur = '';
  for (let k = 0; k < text.length; k++) {
    const c = text[k];
    if (quote) { cur += c; if (c === '\\') { cur += text[++k] ?? ''; } else if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") { quote = c; cur += c; continue; }
    if ('([{'.includes(c)) depth++; else if (')]}'.includes(c)) depth--;
    if (c === sep && depth === 0) { parts.push(cur); cur = ''; continue; }
    cur += c;
  }
  parts.push(cur);
  return parts.map(s => s.trim()).filter(Boolean);
}

function pySimple(text, l1, l2) {
  const nodes = [];
  for (const s of splitTop(text, ';')) {
    let m;
    if (/^(global|nonlocal)\b/.test(s)) continue;
    else if ((m = s.match(/^return\b\s*(.*)$/s))) nodes.push({ t: 'return', text: m[1], l1, l2 });
    else if (/^raise\b/.test(s)) nodes.push({ t: 'raise', text: s.replace(/^raise\s*/, ''), l1, l2 });
    else if (s === 'break') nodes.push({ t: 'break', l1, l2 });
    else if (s === 'continue') nodes.push({ t: 'continue', l1, l2 });
    else if (s === 'pass') nodes.push({ t: 'pass', l1, l2 });
    else if (/^(import|from)\s/.test(s)) nodes.push({ t: 'stmt', kind: 'import', text: s, l1, l2 });
    else if (/^print\s*\(/.test(s) || /\binput\s*\(/.test(s)) nodes.push({ t: 'stmt', kind: 'io', text: s, l1, l2 });
    else nodes.push({ t: 'stmt', text: s, l1, l2 });
  }
  return nodes;
}

function parsePython(code) {
  const L = pyLines(code);
  const funcs = [];
  const st = { i: 0 };

  function bodyOf(ln, rest, prefix) {
    if (rest) return pySimple(rest, ln.l1, ln.l2);
    if (st.i < L.length && L[st.i].indent > ln.indent) return block(L[st.i].indent, prefix);
    return [];
  }
  function block(indent, prefix) {
    const nodes = [];
    while (st.i < L.length && L[st.i].indent >= indent) nodes.push(...stmt(prefix));
    return nodes;
  }
  function ifChain(ln, prefix) {
    const colon = headerColon(ln.text);
    const head = (colon < 0 ? ln.text : ln.text.slice(0, colon)).replace(/^(if|elif)\s*/, '').trim();
    const rest = colon < 0 ? '' : ln.text.slice(colon + 1).trim();
    st.i++;
    const node = { t: 'if', cond: head, then: bodyOf(ln, rest, prefix), else: [], l1: ln.l1, l2: ln.l2, neg: 'not ' };
    const nx = L[st.i];
    if (nx && nx.indent === ln.indent) {
      if (/^elif\b/.test(nx.text)) node.else = [ifChain(nx, prefix)];
      else if (/^else\s*:/.test(nx.text)) { const r = nx.text.slice(nx.text.indexOf(':') + 1).trim(); st.i++; node.else = bodyOf(nx, r, prefix); }
    }
    return node;
  }
  function stmt(prefix) {
    const ln = L[st.i];
    const kw = (ln.text.match(/^(async\s+def|async\s+for|async\s+with|if|elif|else|for|while|def|class|try|except|finally|with|match|case)\b/) || [])[1];
    const colon = kw ? headerColon(ln.text) : -1;
    if (!kw || colon < 0) { st.i++; return pySimple(ln.text, ln.l1, ln.l2); }
    const head = ln.text.slice(0, colon).trim();
    const rest = ln.text.slice(colon + 1).trim();
    const k = kw.replace(/^async\s+/, '');
    if (k === 'if') return [ifChain(ln, prefix)];
    if (k === 'for' || k === 'while') {
      st.i++;
      const body = bodyOf(ln, rest, prefix);
      const cond = head.replace(/^while\s*/, '').trim();
      return [{ t: 'loop', kind: k, head: k === 'for' ? head.replace(/^async\s+/, '') : cond, infinite: k === 'while' && /^(True|1)$/.test(cond), body, l1: ln.l1, l2: ln.l2 }];
    }
    if (k === 'def') {
      st.i++;
      const m = head.match(/^(?:async\s+)?def\s+(\w+)\s*\((.*)\)\s*(?:->.*)?$/s);
      const name = m ? m[1] : head.replace(/^(async\s+)?def\s+/, '');
      const params = m ? m[2].replace(/\s+/g, ' ').trim() : '';
      const body = bodyOf(ln, rest, prefix + name + '.');
      funcs.push({ name: prefix + name, params, body, l1: ln.l1, l2: ln.l2, end: Math.max(ln.l2, L[st.i - 1]?.l2 || 0) });
      return [{ t: 'stmt', kind: 'def', text: `함수 정의: ${name}(${params})`, l1: ln.l1, l2: ln.l2 }];
    }
    if (k === 'class') {
      st.i++;
      const name = (head.match(/^class\s+(\w+)/) || [, '?'])[1];
      bodyOf(ln, rest, prefix + name + '.');
      return [{ t: 'stmt', kind: 'def', text: `클래스 정의: ${name}`, l1: ln.l1, l2: ln.l2 }];
    }
    if (k === 'try') {
      st.i++;
      const node = { t: 'try', body: bodyOf(ln, rest, prefix), handlers: [], else: [], finally: [], l1: ln.l1, l2: ln.l2 };
      while (st.i < L.length && L[st.i].indent === ln.indent) {
        const nx = L[st.i], c2 = headerColon(nx.text), r2 = c2 < 0 ? '' : nx.text.slice(c2 + 1).trim();
        if (/^except\b/.test(nx.text)) { st.i++; node.handlers.push({ head: nx.text.slice(0, c2 < 0 ? undefined : c2).trim(), body: bodyOf(nx, r2, prefix), l1: nx.l1, l2: nx.l2 }); }
        else if (/^else\b/.test(nx.text)) { st.i++; node.else = bodyOf(nx, r2, prefix); }
        else if (/^finally\b/.test(nx.text)) { st.i++; node.finally = bodyOf(nx, r2, prefix); node.fl1 = nx.l1; break; }
        else break;
      }
      return [node];
    }
    if (k === 'with') {
      st.i++;
      return [{ t: 'stmt', text: head, l1: ln.l1, l2: ln.l2 }, ...bodyOf(ln, rest, prefix)];
    }
    // else/elif/except/finally 가 짝 없이 나왔거나 match/case: 머리글은 생략하고 안쪽만 이어서 그린다
    st.i++;
    return bodyOf(ln, rest, prefix);
  }
  const main = block(0, '');
  while (st.i < L.length) main.push(...stmt(''));
  return { main, funcs };
}

/* ---------------------------------------------------------------- R 파서 */
function parseR(code) {
  const s = code.replace(/\r\n?/g, '\n');
  const n = s.length;
  const starts = [0];
  for (let k = 0; k < n; k++) if (s[k] === '\n') starts.push(k + 1);
  const lineAt = pos => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= pos) lo = mid; else hi = mid - 1; } return lo + 1; };
  let p = 0;
  const funcs = [];
  const isW = c => /[\w.]/.test(c || '');

  function skipWs(newlines = true) {
    while (p < n) {
      const c = s[p];
      if (c === '#') { while (p < n && s[p] !== '\n') p++; }
      else if (c === ' ' || c === '\t' || c === ';' || (newlines && c === '\n')) p++;
      else break;
    }
  }
  function skipString() {                           // s[p] 가 따옴표일 때 문자열 끝까지
    const q = s[p++];
    while (p < n && s[p] !== q) { if (s[p] === '\\') p++; p++; }
    p++;
  }
  function readParens() {                            // s[p] === '(' → 안쪽 글자
    let depth = 0; const a = p;
    while (p < n) {
      const c = s[p];
      if (c === '"' || c === "'" || c === '`') { skipString(); continue; }
      if (c === '#') { while (p < n && s[p] !== '\n') p++; continue; }
      if (c === '(') depth++;
      else if (c === ')') { depth--; if (depth === 0) { p++; return s.slice(a + 1, p - 1).replace(/#[^\n]*/g, '').replace(/\s+/g, ' ').trim(); } }
      p++;
    }
    return s.slice(a + 1).replace(/\s+/g, ' ').trim();
  }
  function readExpr() {                               // 문장 하나의 글자
    const a = p; let depth = 0, out = '';
    while (p < n) {
      const c = s[p];
      if (c === '"' || c === "'" || c === '`') { const b = p; skipString(); out += s.slice(b, p); continue; }
      if (c === '#') { while (p < n && s[p] !== '\n') p++; continue; }
      if ('([{'.includes(c)) depth++;
      else if (')]}'.includes(c)) { if (depth === 0) break; depth--; }
      if (depth === 0 && c === ';') break;
      if (depth === 0 && c === '\n') {
        const t = out.trimEnd();
        if (!t || !/([+\-*/^,|&=<>~!%:?]|%>%|\|>)$/.test(t)) break;   // 연산자로 끝나면 다음 줄로 이어진다
      }
      out += c === '\n' ? ' ' : c; p++;
    }
    if (p === a) p++;
    return out.replace(/\s+/g, ' ').trim();
  }
  const kwAt = w => s.startsWith(w, p) && !isW(s[p + w.length]);

  function body() { skipWs(); return statement(); }
  function statements(untilBrace) {
    const nodes = [];
    while (true) {
      skipWs();
      if (p >= n || (untilBrace && s[p] === '}')) break;
      const before = p;
      nodes.push(...statement());
      if (p === before) p++;
    }
    return nodes;
  }
  function statement() {
    skipWs();
    if (p >= n) return [];
    const l1 = lineAt(p);
    if (s[p] === '{') { p++; const nodes = statements(true); skipWs(); if (s[p] === '}') p++; return nodes; }
    if (s[p] === '}') { p++; return []; }
    if (kwAt('else')) { p += 4; return body(); }
    if (kwAt('if') && /^\s*\(/.test(s.slice(p + 2, p + 40))) {
      p += 2; skipWs(); const cond = readParens();
      const node = { t: 'if', cond, then: body(), else: [], l1, l2: l1, neg: '!' };
      const save = p; skipWs();
      if (kwAt('else')) { p += 4; skipWs(); node.else = kwAt('if') ? statement() : body(); } else p = save;
      return [node];
    }
    if (kwAt('for') && /^\s*\(/.test(s.slice(p + 3, p + 40))) {
      p += 3; skipWs(); const head = readParens();
      return [{ t: 'loop', kind: 'for', head: 'for (' + head + ')', body: body(), l1, l2: l1 }];
    }
    if (kwAt('while') && /^\s*\(/.test(s.slice(p + 5, p + 40))) {
      p += 5; skipWs(); const cond = readParens();
      return [{ t: 'loop', kind: 'while', head: cond, infinite: /^(TRUE|T|1)$/.test(cond), body: body(), l1, l2: l1 }];
    }
    if (kwAt('repeat')) { p += 6; return [{ t: 'loop', kind: 'repeat', head: 'repeat', infinite: true, body: body(), l1, l2: l1 }]; }
    const fm = /([A-Za-z_.][\w.]*)\s*(<<-|<-|=)\s*function\s*\(/y;
    fm.lastIndex = p;
    const m = fm.exec(s);
    if (m) {
      p = fm.lastIndex - 1;
      const params = readParens();
      const fb = body();
      const l2 = lineAt(Math.max(0, p - 1));
      funcs.push({ name: m[1], params, body: implicitReturn(fb), l1, l2, end: l2 });
      return [{ t: 'stmt', kind: 'def', text: `함수 정의: ${m[1]}(${params})`, l1, l2: l1 }];
    }
    const txt = readExpr();
    const l2 = lineAt(Math.max(0, p - 1));
    let mm;
    if ((mm = txt.match(/^return\s*\((.*)\)$/s))) return [{ t: 'return', text: mm[1], l1, l2 }];
    if (txt === 'break') return [{ t: 'break', l1, l2 }];
    if (txt === 'next') return [{ t: 'continue', l1, l2 }];
    if ((mm = txt.match(/^stop\s*\((.*)\)$/s))) return [{ t: 'raise', text: mm[1], l1, l2 }];
    if (/^(print|cat|message|writeLines|View|str|head|summary)\s*\(/.test(txt) || /\b(readline|readLines|scan)\s*\(/.test(txt)) return [{ t: 'stmt', kind: 'io', text: txt, l1, l2 }];
    if (/^(library|require|source)\s*\(/.test(txt)) return [{ t: 'stmt', kind: 'import', text: txt, l1, l2 }];
    return txt ? [{ t: 'stmt', text: txt, l1, l2 }] : [];
  }
  // R 은 함수의 마지막 식이 곧 반환값이다
  function implicitReturn(nodes) {
    const last = nodes[nodes.length - 1];
    if (last && last.t === 'stmt' && !last.kind && !/(<<-|<-|->|(^|[^=!<>])=(?!=))/.test(last.text)) { return [...nodes.slice(0, -1), { t: 'return', text: last.text, l1: last.l1, l2: last.l2 }]; }
    return nodes;
  }
  const main = statements(false);
  return { main, funcs };
}

/* ---------------------------------------------------------------- 배치 */
const GAPV = 28, GAPX = 34;
let UID = 0;

function leaf(shape, cls, text, o = {}) {
  const maxW = shape === 'diamond' ? 150 : 210;
  const tb = textBlock(text, maxW, o.maxLines || 3);
  let w, h;
  if (shape === 'diamond') { w = Math.max(100, tb.w * 1.5 + 40); h = Math.max(54, tb.h * 1.7 + 24); }
  else if (shape === 'hex') { w = tb.w + 60; h = Math.max(38, tb.h + 20); }
  else if (shape === 'para') { w = Math.max(80, tb.w + 46); h = Math.max(32, tb.h + 16); }
  else { w = Math.max(shape === 'stadium' ? 80 : 64, tb.w + 26); h = Math.max(32, tb.h + 16); }
  return {
    w, h, ex: w / 2, term: !!o.term, isLeaf: true,
    render(x, y, ctx) {
      const cx = x + w / 2, cy = y + h / 2;
      let sh;
      if (shape === 'diamond') sh = `<path d="M${cx} ${y} L${x + w} ${cy} L${cx} ${y + h} L${x} ${cy} Z"/>`;
      else if (shape === 'hex') sh = `<path d="M${x} ${cy} L${x + 16} ${y} L${x + w - 16} ${y} L${x + w} ${cy} L${x + w - 16} ${y + h} L${x + 16} ${y + h} Z"/>`;
      else if (shape === 'para') sh = `<path d="M${x + 12} ${y} L${x + w} ${y} L${x + w - 12} ${y + h} L${x} ${y + h} Z"/>`;
      else sh = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${shape === 'stadium' ? h / 2 : 7}"/>`;
      const y0 = cy - ((tb.lines.length - 1) * LH) / 2 + 4.5;
      const tx = tb.lines.map((ln, i) => `<text x="${cx}" y="${y0 + i * LH}">${esc(ln)}</text>`).join('');
      const lines = o.l1 ? ` data-l1="${o.l1}" data-l2="${o.l2 || o.l1}"` : '';
      ctx.out.push(`<g class="fl-n ${cls}"${lines}><title>${esc(o.full ?? text)}</title>${sh}${tx}</g>`);
    },
  };
}

function edge(ctx, pts, o = {}) {
  const d = pts.map((q, i) => (i ? 'L' : 'M') + q[0] + ' ' + q[1]).join(' ');
  ctx.out.push(`<path class="fl-edge${o.dashed ? ' dashed' : ''}" d="${d}"${o.arrow === false ? '' : ` marker-end="url(#${ctx.mk})"`}/>`);
}
function label(ctx, x, y, text, anchor = 'start') { ctx.out.push(`<text class="fl-lab" x="${x}" y="${y}" style="text-anchor:${anchor}">${esc(text)}</text>`); }

function seq(items) {
  if (!items.length) return { empty: true, w: 0, h: 0, ex: 0, term: false, render() {} };
  const axis = Math.max(...items.map(it => it.ex));
  let w = 0, h = 0;
  items.forEach((it, i) => { w = Math.max(w, axis - it.ex + it.w); h += it.h + (i ? GAPV : 0); });
  return {
    w, h, ex: axis, term: items[items.length - 1].term, isSeq: true,
    render(x, y, ctx) {
      let cy = y;
      items.forEach((it, i) => {
        it.render(x + axis - it.ex, cy, ctx);
        if (i < items.length - 1) edge(ctx, [[x + axis, cy + it.h], [x + axis, cy + it.h + GAPV]]);
        cy += it.h + GAPV;
      });
    },
  };
}

function layNodes(nodes, lang) {
  const real = nodes.filter(nd => nd.t !== 'pass');
  const list = real.length ? real : nodes.slice(0, 1);
  const items = [];
  for (const nd of list) {
    const it = layNode(nd, lang);
    if (!it) continue;
    items.push(it);
    if (it.term) break;                              // return/break 뒤의 코드는 도달할 수 없다
  }
  return seq(items);
}

function layNode(nd, lang) {
  const loc = { l1: nd.l1, l2: nd.l2 };
  switch (nd.t) {
    case 'stmt': {
      if (nd.kind === 'io') return leaf('para', 'fl-io', nd.text, loc);
      if (nd.kind === 'def') return leaf('rect', 'fl-def', nd.text, loc);
      if (nd.kind === 'import') return leaf('rect', 'fl-def', nd.text, loc);
      return leaf('rect', 'fl-stmt', nd.text, loc);
    }
    case 'pass': return leaf('rect', 'fl-def', 'pass (아무것도 안 함)', loc);
    case 'return': return leaf('stadium', 'fl-ret', nd.text ? `반환: ${nd.text}` : (lang === 'py' ? '반환: 없음 (None)' : '반환'), { ...loc, term: true });
    case 'raise': return leaf('stadium', 'fl-err', nd.text ? `오류 발생: ${nd.text}` : '오류 발생', { ...loc, term: true });
    case 'break': return leaf('stadium', 'fl-jump', 'break → 반복문을 끝내고 아래로', { ...loc, term: true });
    case 'continue': return leaf('stadium', 'fl-jump', (lang === 'py' ? 'continue' : 'next') + ' → 다음 반복으로 건너뜀', { ...loc, term: true });
    case 'if': return layIf(nd, lang);
    case 'loop': return layLoop(nd, lang);
    case 'try': return layTry(nd, lang);
  }
  return null;
}

// 머리글(마름모 등) 아래로 열(column)들을 펼치고 아래에서 다시 합친다
function layBranch(hdr, cols, o = {}) {
  const real = cols.filter(c => c.seq);
  if (cols.length === 2 && !cols[1].seq) return layRail(hdr, cols[0], cols[1]);
  let cur = 0; const entry = [], colX = [];
  for (const c of cols) { colX.push(cur); entry.push(cur + c.seq.ex); cur += c.seq.w + GAPX; }
  const span = cur - GAPX;
  let axis = (entry[0] + entry[entry.length - 1]) / 2;
  const sh = Math.max(0, hdr.w / 2 - axis);
  axis += sh;
  const W = Math.max(span + sh, axis + hdr.w / 2);
  const vTop = hdr.h + GAPV + 4;
  const maxH = Math.max(...cols.map(c => c.seq.h));
  const exiting = cols.map((c, i) => [c, i]).filter(([c]) => !c.seq.term);
  const joinY = exiting.length ? vTop + maxH + GAPV : vTop + maxH;
  return {
    w: W, h: joinY, ex: axis, term: !exiting.length,
    render(x, y, ctx) {
      const ax = x + axis, hl = ax - hdr.w / 2, hr = ax + hdr.w / 2, hm = y + hdr.h / 2;
      hdr.render(hl, y, ctx);
      cols.forEach((c, i) => {
        const ex = x + sh + entry[i];
        const dashed = !!c.dashed, top = y + vTop;
        if (ex < hl - 8) { edge(ctx, [[hl, hm], [ex, hm], [ex, top]], { dashed }); label(ctx, hl - 6, hm - 5, c.lab, 'end'); }
        else if (ex > hr + 8) { edge(ctx, [[hr, hm], [ex, hm], [ex, top]], { dashed }); label(ctx, hr + 6, hm - 5, c.lab, 'start'); }
        else { edge(ctx, [[ax, y + hdr.h], [ax, y + hdr.h + 12], [ex, y + hdr.h + 12], [ex, top]], { dashed }); label(ctx, Math.min(ax, ex) + 6, y + hdr.h + 10, c.lab, 'start'); }
        c.seq.render(x + sh + colX[i], top, ctx);
      });
      exiting.forEach(([c, i]) => {
        const ex = x + sh + entry[i];
        edge(ctx, [[ex, y + vTop + c.seq.h], [ex, y + joinY], [ax, y + joinY]], { arrow: false });
      });
    },
  };
}
// else 가 없는 if: 아니오 선이 오른쪽 옆으로 돌아 내려가 합쳐진다
function layRail(hdr, col, rail) {
  const c = col.seq;
  let axis = c.ex;
  const sh = Math.max(0, hdr.w / 2 - axis);
  axis += sh;
  const railX = Math.max(sh + c.w, axis + hdr.w / 2) + 26;
  const vTop = hdr.h + GAPV;
  const joinY = vTop + c.h + GAPV;
  return {
    w: railX + 8, h: joinY, ex: axis, term: false,
    render(x, y, ctx) {
      const ax = x + axis, hr = ax + hdr.w / 2, hm = y + hdr.h / 2;
      hdr.render(ax - hdr.w / 2, y, ctx);
      edge(ctx, [[ax, y + hdr.h], [ax, y + vTop]], { dashed: col.dashed });
      label(ctx, ax + 7, y + hdr.h + 16, col.lab);
      c.render(x + sh, y + vTop, ctx);
      if (!c.term) edge(ctx, [[ax, y + vTop + c.h], [ax, y + joinY]], { arrow: false });
      edge(ctx, [[hr, hm], [x + railX, hm], [x + railX, y + joinY], [ax, y + joinY]], { arrow: false, dashed: rail.dashed });
      label(ctx, hr + 6, hm - 5, rail.lab);
    },
  };
}

function layIf(nd, lang) {
  let { cond, then, else: els } = nd;
  let t = layNodes(then, lang), e = layNodes(els, lang);
  if (t.empty && !e.empty) { [t, e] = [e, t]; cond = nd.neg + (lang === 'py' ? `(${cond})` : `(${cond})`); const names = ['예', '아니오']; return finishIf(cond, t, e, names, nd); }
  return finishIf(cond, t, e, ['예', '아니오'], nd);
}
function finishIf(cond, t, e, names, nd) {
  const hdr = leaf('diamond', 'fl-cond', cond + '?', { l1: nd.l1, l2: nd.l2, full: cond, maxLines: 3 });
  if (t.empty && e.empty) return leaf('diamond', 'fl-cond', cond + '?', { l1: nd.l1, l2: nd.l2 });
  return layBranch(hdr, [{ lab: names[0], seq: t }, { lab: names[1], seq: e.empty ? null : e }]);
}

function layTry(nd, lang) {
  const hdr = leaf('rect', 'fl-try', 'try: 오류가 날 수 있는 코드', { l1: nd.l1, l2: nd.l2 });
  const bodyNodes = [...nd.body, ...nd.else];
  const cols = [{ lab: '정상일 때', seq: layNodes(bodyNodes.length ? bodyNodes : [{ t: 'pass' }], lang) }];
  for (const h of nd.handlers) cols.push({ lab: '오류가 나면', dashed: true, seq: layNodes([{ t: 'stmt', kind: 'def', text: h.head + ':', l1: h.l1, l2: h.l1 }, ...h.body], lang) });
  const main = cols.length > 1 ? layBranch(hdr, cols) : layNodes(bodyNodes, lang);
  if (!nd.finally.length) return main;
  const fin = layNodes([{ t: 'stmt', kind: 'def', text: 'finally: 마지막에 항상 실행', l1: nd.fl1, l2: nd.fl1 }, ...nd.finally], lang);
  return seq([main, fin]);
}

function layLoop(nd, lang) {
  const isFor = nd.kind === 'for';
  const txt = nd.kind === 'repeat' ? 'repeat: 무한 반복' : isFor ? nd.head : (nd.infinite ? 'while True: 무한 반복' : `while ${nd.head}?`);
  const hdr = leaf(isFor ? 'hex' : (nd.infinite ? 'hex' : 'diamond'), 'fl-loop', lang === 'py' || nd.kind !== 'while' ? txt : `while (${nd.head})?`, { l1: nd.l1, l2: nd.l2 });
  const body = layNodes(nd.body, lang);
  const hasBreak = (function scan(list) { return list.some(x => x.t === 'break' || (x.t === 'if' && (scan(x.then) || scan(x.else))) || (x.t === 'try' && (scan(x.body) || scan(x.else) || x.handlers.some(h => scan(h.body)) || scan(x.finally)))); })(nd.body);
  const noExit = nd.infinite && !hasBreak;
  const ML = 34, MR = 40;
  const axisL = Math.max(hdr.w / 2, body.ex);
  const localW = body.empty ? hdr.w : Math.max(axisL + hdr.w / 2, axisL - body.ex + body.w);
  const W = ML + localW + MR;
  const vTop = hdr.h + GAPV;
  const bottom = body.empty ? hdr.h + 22 : vTop + body.h + 24;
  return {
    w: W, h: bottom, ex: ML + axisL, term: noExit,
    render(x, y, ctx) {
      const ax = x + ML + axisL, hl = ax - hdr.w / 2, hr = ax + hdr.w / 2, hm = y + hdr.h / 2;
      const railL = x + 12, railR = x + W - 14;
      hdr.render(hl, y, ctx);
      if (!body.empty) {
        edge(ctx, [[ax, y + hdr.h], [ax, y + vTop]]);
        label(ctx, ax + 7, y + hdr.h + 17, isFor ? '각 값마다' : (nd.infinite ? '계속' : '참이면'));
        body.render(ax - body.ex, y + vTop, ctx);
        if (!body.term) edge(ctx, [[ax, y + vTop + body.h], [ax, y + vTop + body.h + 14], [railL, y + vTop + body.h + 14], [railL, hm], [hl, hm]]);
        else if (body.term) edge(ctx, [[railL, y + vTop + body.h + 14], [railL, hm], [hl, hm]], { dashed: true });
      }
      if (!noExit) {
        edge(ctx, [[hr, hm], [railR, hm], [railR, y + bottom], [ax, y + bottom]], { arrow: false, dashed: nd.infinite });
        label(ctx, hr + 6, hm - 5, nd.infinite ? 'break 하면' : (isFor ? '다 돌면' : '거짓이면'));
      }
    },
  };
}

/* ---------------------------------------------------------------- 그리기 */
function drawDiagram(title, nodes, lang, startText, endText, meta = {}) {
  const start = leaf('stadium', 'fl-start', startText, { maxLines: 2, l1: meta.l1, l2: meta.l1 });
  const body = layNodes(nodes, lang);
  const items = [start];
  if (!body.empty) items.push(body);
  const flow = seq(items);
  if (!flow.term) items.push(leaf('stadium', 'fl-start', endText));
  const root = seq(items);
  const PAD = 18;
  const W = Math.ceil(root.w + PAD * 2), H = Math.ceil(root.h + PAD * 2);
  const ctx = { out: [], mk: 'fa' + (++UID) };
  root.render(PAD, PAD, ctx);
  const data = meta.main ? ' data-main="1"' : ` data-func="${esc((meta.func || '').split('.').pop())}" data-l1="${meta.l1 || 0}" data-end="${meta.end || 0}"`;
  const svg = `<svg class="flow"${data} xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">` +
    `<defs><marker id="${ctx.mk}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="fl-head"/></marker></defs>` +
    ctx.out.join('') + '</svg>';
  return { title, svg, w: W, h: H };
}

export function flowDiagrams(code, lang) {
  const ir = lang === 'r' ? parseR(code) : parsePython(code);
  const out = [];
  const mainNodes = ir.main;
  out.push(drawDiagram('프로그램이 위에서 아래로 실행되는 흐름', mainNodes, lang, '시작', '끝', { main: true }));
  for (const f of ir.funcs) {
    const head = lang === 'r' ? `${f.name} <- function(${f.params})` : `def ${f.name}(${f.params})`;
    out.push(drawDiagram(`함수 ${f.name}가 불렸을 때의 흐름`, f.body, lang, head + ' 호출됨', lang === 'py' ? '끝 (반환값 없음)' : '끝', { func: f.name, l1: f.l1, end: f.end }));
  }
  return out;
}
export const _internals = { parsePython, parseR, wrapText };
