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
