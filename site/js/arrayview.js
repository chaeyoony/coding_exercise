// 배열을 [[1,2],[3,4]] 같은 한 줄 대신 행·열이 보이는 격자로 그린다. 보여 주기만 하고 채점에는 관여하지 않는다.
import { sameValue } from './compare.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const isScalar = v => v === null || typeof v !== 'object';

// 네모반듯한 배열이면 모양 [행, 열 …], 아니면(길이가 제각각이거나 비었으면) null
export function shapeOf(v) {
  if (!Array.isArray(v) || !v.length) return null;
  if (v.every(isScalar)) return [v.length];
  const inner = v.map(shapeOf);
  if (inner.some(s => !s || s.join() !== inner[0].join())) return null;
  return [v.length, ...inner[0]];
}

const cellText = v => (v === null ? 'nan' : v === true ? 'True' : v === false ? 'False' : String(v));
const caption = s => {
  const words = s.length === 1 ? `원소 ${s[0]}개` : s.length === 2 ? `${s[0]}행 ${s[1]}열` : `${s[1]}행 ${s[2]}열짜리 ${s[0]}개`;
  return `${words} · shape (${s.join(', ')}${s.length === 1 ? ',' : ''})`;
};

// other 가 같은 모양이면 값이 다른 칸을 표시한다
function grid(v, other) {
  const rows = isScalar(v[0]) ? [v] : v;
  const oRows = other && (isScalar(other[0]) ? [other] : other);
  const two = !isScalar(v[0]);
  return `<table class="arr"><tr>${two ? '<th></th>' : ''}${rows[0].map((_, j) => `<th>${j}</th>`).join('')}</tr>${rows.map((r, i) =>
    `<tr>${two ? `<th>${i}</th>` : ''}${r.map((c, j) => `<td${oRows && !sameValue(c, oRows[i][j]) ? ' class="diff"' : ''}>${esc(cellText(c))}</td>`).join('')}</tr>`).join('')}</table>`;
}

export function arrayHtml(v, other) {
  const s = shapeOf(v);
  if (!s || s.length > 3) return null;
  const os = other === undefined ? null : shapeOf(other);
  const o = os && os.join() === s.join() ? other : null;
  const body = s.length === 3 ? v.map((m, i) => `<div class="arrpart"><span class="muted">[${i}]</span>${grid(m, o && o[i])}</div>`).join('') : grid(v, o);
  return `<div class="arrbox">${body}<div class="arrcap">${caption(s)}</div></div>`;
}

// 테스트 식이 배열을 돌려주는지 보고, 화면에 보일 식과 값 그리는 법을 정한다.
//  - 'f(x).tolist()'                  : 배열 하나
//  - '[x.tolist() for x in f(x)]'     : 배열 여러 개
//  - 'f(x)' 인데 정답이 .tolist() 로 끝나는 2차원 결과 : 행렬
// .tolist() 는 채점용으로 붙은 것이라 화면에서는 뺀다.
export function testView(call, expected, solution = '') {
  const list = v => `<code>${esc(JSON.stringify(v))}</code>${Array.isArray(v) && !v.length ? ' <span class="muted">(빈 배열)</span>' : ''}`;
  const many = call.match(/^\[(\w+)\.tolist\(\) for \1 in ([\s\S]+)\]$/);
  if (many) {
    return { call: many[2], array: true, draw: (v, o) => (Array.isArray(v) && v.length && v.every(x => shapeOf(x))
      ? v.map((x, i) => `<div class="arrpart"><span class="muted">${i + 1}번째 배열</span>${arrayHtml(x, Array.isArray(o) ? o[i] : undefined) || list(x)}</div>`).join('') : list(v)) };
  }
  const one = /\.tolist\(\)$/.test(call) && !/value_counts|\.index|pd\.|\["/.test(call);
  const matrix = !one && /\.tolist\(\)/.test(solution) && (shapeOf(expected) || []).length >= 2;
  if (!one && !matrix) return { call, array: false, draw: list };
  return { call: one ? call.replace(/\.tolist\(\)$/, '') : call, array: true, draw: (v, o) => arrayHtml(v, o) || list(v) };
}

// 식 안에 적힌 2차원 이상 숫자 배열(입력)을 찾아 그린다
export function inputArrays(call) {
  const found = [];
  for (let i = 0; i < call.length; i++) {
    if (call[i] !== '[' || /[\w\])]/.test(call[i - 1] || '')) continue;   // a[0] 같은 인덱싱은 건너뛴다
    let depth = 0, j = i;
    for (; j < call.length; j++) { if (call[j] === '[') depth++; else if (call[j] === ']' && --depth === 0) break; }
    try {
      const v = JSON.parse(call.slice(i, j + 1).replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null').replace(/(\d)\.(?=\D)/g, '$1'));
      if ((shapeOf(v) || []).length >= 2) found.push(v);
    } catch (e) { /* 숫자 배열이 아닌 식 */ }
    i = j;
  }
  return found.map(v => arrayHtml(v)).filter(Boolean);
}
