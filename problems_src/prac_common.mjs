// 실무 손풀기 문제를 짧게 쓰기 위한 도우미
import VALUES from './practice_values.mjs';
import MORE from './prac_more.mjs';

// 함수 문제: body 는 함수 안쪽 코드(들여쓰기 없이). 기대값은 practice_values.mjs[호출식]
export const fn = ({ head, packages, intro = '', vis = 2 }) => (category, level, title, desc, sig, body, hint, calls, extra = {}) => ({
  track: 'ds', category, level, title, desc: intro + desc, hint, packages,
  starter: `${head}\n\ndef ${sig}:\n    pass\n`,
  solution: `${head}\n\ndef ${sig}:\n${body.split('\n').map(l => (l ? '    ' + l : l)).join('\n')}\n`,
  tests: [...calls, ...(MORE[sig.split('(')[0]] || [])].map((call, i) => ({ call, expected: VALUES[call], visible: i < vis })), ...extra });

// 표 문제: result 에 표를 담는다
export const table = ({ head, packages }) => (category, level, title, desc, datasets, code, hint, { pre = '' } = {}) => ({
  track: 'ds', category, level, title, desc, hint, ordered: true, noCross: true, packages, ...(datasets.length ? { datasets } : {}),
  starter: `${head}${pre}\n# 정답 표를 result 변수에 담아 주세요.\nresult = None\n`,
  solution: `${head}${pre}\n${code}\n` });

// ===== 입문 튜토리얼 틀: 코드 안의 {{정답}} 은 빈칸 ____, {{정답||안내}} 는 안내 글이 된다 =====
const escT = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const BL = /\{\{([\s\S]*?)(?:\|\|([\s\S]*?))?\}\}/g;
const HOW = '<p class="muted">빈칸 <code>____</code> 을 지우고 알맞은 코드를 채우세요. 나머지는 그대로 두면 돼요.</p>';
export const tutor = ({ data: DATA, packages, ds: ds0, track = 'ds', head = 'import pandas as pd\n' }) => (category, level, title, desc, code, hint, ds = ds0) => {
  const src = head + code + '\n';
  const solution = src.replace(BL, '$1'), starter = src.replace(BL, (_, a, b) => b ?? '____');
  const short = [...src.matchAll(BL)].filter(m => m[2] === undefined).map(m => m[1]);
  // 힌트 2단계: 빈칸마다 앞 글자만 보여 준다. 직접 쓰는 문제는 쓸 줄의 순서를 알려 준다
  const free = [...src.matchAll(BL)].filter(m => m[2] !== undefined);
  const hShort = short.length ? `<p>빈칸은 ${short.length}개예요. 앞 글자만 보여 줄게요.</p><pre class="out">${short.map((x, i) => `${i + 1}번째: ${escT(x.slice(0, Math.max(1, Math.ceil(x.length / 3))))}…  (${x.length}글자)`).join('\n')}</pre>` : '';
  const hFree = free.length ? `<p>${short.length ? '직접 쓸 줄의' : '쓸 줄의'} <b>순서</b>예요. 앞 문제들의 코드를 떠올리며 채워 보세요.</p><pre class="out">${escT(free.flatMap(m => m[1].split('\n')).map((l, i) => `${i + 1}. ${l.replace(/\(.*$/, '(…)').replace(/(=|<-) .*?(\w+\(…\))$/, '$1 …$2')}`).join('\n'))}</pre>` : '';
  const h2 = hShort + hFree;
  return { track, category, level, title, desc: (ds ? DATA[ds] : '') + desc + (short.length ? HOW : ''), hint, ordered: true, noCross: true, packages, ...(ds ? { datasets: [ds] } : {}),
    starter, solution,
    hints: [hint, h2, `<p>완성 코드예요. 읽고 이해한 뒤, 닫고 직접 다시 써 보세요.</p><pre class="out">${escT(solution)}</pre>`] };
};
