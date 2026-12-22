// 회귀분석 연습 데이터. 규칙과 고정 난수로 만든 가상 자료다. (anscombe, attitude, longley 는 R 기본 내장 datasets 에서 가져온 것이라 여기서 만들지 않는다)
import fs from 'node:fs';
const w = (name, head, rows) => fs.writeFileSync(`site/datasets/${name}.csv`, [head, ...rows].map(r => r.join(',')).join('\n') + '\n');
let s = 777001;
const u = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
const n = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
for (let i = 0; i < 20; i++) u();
const seq = (k, f) => Array.from({ length: k }, (_, i) => f(i));

// 출장 수리: 교체한 부품 수 → 걸린 시간(분)
w('reg_repair', ['units', 'minutes'], seq(20, i => { const x = 1 + (i % 10); return [x, Math.round(8 + 14.5 * x + 5 * n())]; }));
// 연봉(만원): 경력, 학력, 관리자 여부. 관리자 효과가 학력마다 다르다(상호작용)
w('reg_salary', ['exper', 'educ', 'manager', 'salary'], seq(60, i => {
  const e = 1 + Math.floor(u() * 20), ed = ['고졸', '대졸', '대학원'][i % 3], m = u() < 0.4 ? 1 : 0;
  return [e, ed, m, Math.round(2800 + 110 * e + { 고졸: 0, 대졸: 500, 대학원: 900 }[ed] + m * { 고졸: 500, 대졸: 1100, 대학원: 1500 }[ed] + 130 * n())];
}));
// 살균 시간 → 남은 세균 수 (지수적으로 감소)
w('reg_decay', ['hour', 'count'], seq(15, i => [i + 1, Math.round(420 * Math.exp(-0.22 * (i + 1) + 0.07 * n()))]));
// 매장: 고객 수가 많을수록 비용의 흩어짐도 커진다(이분산)
w('reg_store', ['customers', 'cost'], seq(30, () => { const x = 50 + Math.floor(u() * 450); return [x, Math.round(120 + 3.2 * x + 0.35 * x * n())]; }));
// 분기 매출: 오차가 앞 분기를 닮는다(자기상관)
let err = 0;
w('reg_series', ['t', 'ad', 'sales'], seq(40, i => { err = 0.75 * err + 6 * n(); const ad = Math.round(30 + 10 * Math.sin(i / 4) + 8 * u()); return [i + 1, ad, Math.round((50 + 2.5 * ad + err) * 10) / 10]; }));
// 집값(백만원): 면적과 방 수가 거의 같이 움직인다(다중공선성). parking 은 가격과 무관
w('reg_house', ['price', 'area', 'rooms', 'floor', 'age', 'dist', 'parking'], seq(80, () => {
  const area = Math.round(40 + 90 * u()), rooms = Math.max(1, Math.round(area / 27 + 0.35 * n())), fl = 1 + Math.floor(u() * 20), age = Math.floor(u() * 31), dist = Math.round((0.2 + 4.8 * u()) * 10) / 10;
  return [Math.round(150 + 6.2 * area + 2.4 * fl - 4.5 * age - 28 * dist + 35 * n()), area, rooms, fl, age, dist, Math.floor(u() * 3)];
}));
// 분기별 스키용품 매출 같은 계절 자료: 1·4분기(겨울)에 매출이 높다
w('reg_season', ['t', 'quarter', 'income', 'sales'], seq(40, i => { const qt = 1 + (i % 4), inc = Math.round((100 + 2.1 * i + 2 * n()) * 10) / 10; return [i + 1, qt, inc, Math.round((15 + 0.3 * inc + (qt === 1 || qt === 4 ? 6 : 0) + 1.3 * n()) * 10) / 10]; }));
