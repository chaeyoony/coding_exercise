// 그래프 채점: 그림의 모양(색·크기)이 아니라 그래프에 담긴 '데이터'와 제목·축 이름을 비교한다.
const EPS = 0.002;
const same = (a, b) => {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= EPS * Math.max(1, Math.abs(b));
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i]));
  return String(a) === String(b);
};
const byPoint = (p, q) => (p[0] === q[0] ? (p[1] < q[1] ? -1 : p[1] > q[1] ? 1 : 0) : (p[0] < q[0] ? -1 : 1));
const show = v => (v === null || v === undefined ? '없음' : String(v));
const NAMES = { bars: '막대(또는 상자)', lines: '선', points: '점', pie: '원 조각' };
const LABELS = { title: '제목', xlabel: 'x축 이름', ylabel: 'y축 이름' };

// check: 반드시 같아야 하는 글자 항목 (title, xlabel, ylabel, legend)
export function compareCharts(user, expected, check = []) {
  if (!user || !user.length) return { ok: false, msg: '그래프가 없어요.' };
  if (user.length !== expected.length) return { ok: false, msg: `그래프(칸)의 개수가 달라요. (기대: ${expected.length}개, 내 그래프: ${user.length}개)` };
  for (let i = 0; i < expected.length; i++) {
    const e = expected[i], u = user[i];
    const at = expected.length > 1 ? `${i + 1}번째 그래프: ` : '';
    for (const k of ['bars', 'lines', 'points', 'pie']) {
      if ((u[k] || []).length !== (e[k] || []).length) {
        const kinds = a => Object.keys(NAMES).filter(n => (a[n] || []).length).map(n => `${NAMES[n]} ${a[n].length}개`).join(', ') || '아무것도 없음';
        return { ok: false, msg: `${at}그래프의 종류나 데이터 개수가 달라요. (기대: ${kinds(e)} / 내 그래프: ${kinds(u)})` };
      }
    }
    if (!!u.horizontal !== !!e.horizontal || !!u.flip !== !!e.flip) return { ok: false, msg: `${at}막대의 방향(가로/세로)이 달라요.` };
    for (let j = 0; j < (e.bars || []).length; j++) {
      const a = u.bars[j], b = e.bars[j];
      if (!same(a[0], b[0])) return { ok: false, msg: `${at}${j + 1}번째 막대의 항목이 달라요. (기대: ${show(b[0])}, 내 그래프: ${show(a[0])}) 순서도 확인해 보세요.` };
      if (!same(a.slice(1), b.slice(1))) return { ok: false, msg: `${at}${show(b[0])} 의 값이 달라요. (기대: ${show(b[1])}, 내 그래프: ${show(a[1])})` };
    }
    for (let j = 0; j < (e.lines || []).length; j++) {
      const a = u.lines[j], b = e.lines[j];
      if (!same(a.x, b.x)) return { ok: false, msg: `${at}${j + 1}번째 선의 x값이 달라요.` };
      if (!same(a.y, b.y)) return { ok: false, msg: `${at}${j + 1}번째 선의 y값이 달라요.` };
    }
    if ((e.points || []).length && !same([...u.points].sort(byPoint), [...e.points].sort(byPoint))) return { ok: false, msg: `${at}점들의 위치(x, y)가 달라요.` };
    if ((e.pie || []).length && !same(u.pie, e.pie)) return { ok: false, msg: `${at}원 조각의 비율이나 순서가 달라요.` };
    if (e.pielabels?.length && !same(u.pielabels || [], e.pielabels)) return { ok: false, msg: `${at}원 조각의 이름표가 달라요. (기대: ${e.pielabels.join(', ')})` };
    for (const k of check) {
      if (k === 'legend') { if (!same(u.legend || [], e.legend || [])) return { ok: false, msg: `${at}범례(legend)가 달라요. (기대: ${(e.legend || []).join(', ')})` }; }
      else if (String(u[k] || '').trim() !== String(e[k] || '').trim()) return { ok: false, msg: `${at}${LABELS[k]}이 달라요. (기대: "${e[k]}", 내 그래프: "${u[k] || ''}")` };
    }
  }
  return { ok: true, msg: '' };
}
