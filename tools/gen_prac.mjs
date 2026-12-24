// 실무 손풀기용 가상 데이터(온라인 쇼핑몰 주문·방문 기록·일별 매출). 고정 난수라 항상 같은 결과가 나온다. 실제 회사와 무관.
import fs from 'node:fs';
const w = (name, head, rows) => fs.writeFileSync(`site/datasets/${name}.csv`, [head, ...rows].map(r => r.join(',')).join('\n') + '\n');
let s = 777123;
const u = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
const n = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
const pick = (xs, ps) => { let r = u(); for (let i = 0; i < xs.length; i++) { if (r < ps[i]) return xs[i]; r -= ps[i]; } return xs.at(-1); };
for (let i = 0; i < 20; i++) u();
const DAY = 86400000, d0 = Date.UTC(2024, 0, 1);
const day = t => new Date(t).toISOString().slice(0, 10);

// 주문: 고객 90명, 첫 구매는 1~6월에 흩어지고 재구매는 갈수록 줄어든다
const ord = [];
for (let c = 1; c <= 90; c++) {
  let t = d0 + Math.floor(u() * 180) * DAY;
  const ch = pick(['검색', '광고', '앱', '소개'], [0.35, 0.3, 0.2, 0.15]);
  const keep = { 검색: 0.72, 광고: 0.55, 앱: 0.82, 소개: 0.78 }[ch], base = 15000 + 45000 * u();
  while (t < Date.UTC(2025, 0, 1)) {
    ord.push([t, c, ch, Math.max(3000, Math.round(base * Math.exp(0.45 * n()) / 100) * 100)]);
    if (u() > keep) break;
    t += Math.ceil(-Math.log(u()) * 38) * DAY;
  }
}
ord.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
w('web_orders', ['order_id', 'cust_id', 'order_date', 'channel', 'amount'], ord.map((r, i) => [i + 1, r[1], day(r[0]), r[2], r[3]]));

// 방문 기록: 사용자 60명, 방문마다 visit → view → cart → purchase 로 갈수록 줄어든다
const ev = [];
for (let c = 1; c <= 60; c++) {
  const device = pick(['mobile', 'desktop'], [0.65, 0.35]);
  const m = 1 + Math.floor(u() * 3);
  for (let k = 0; k < m; k++) {
    let t = Date.UTC(2024, 4, 1) + Math.floor(u() * 14 * 86400) * 1000;
    const add = e => { ev.push([t, c, device, e]); t += (20 + Math.floor(u() * 400)) * 1000; };
    add('visit');
    if (u() < 0.8) { add('view'); if (u() < 0.5) add('view');
      if (u() < (device === 'mobile' ? 0.42 : 0.55)) { add('cart'); if (u() < (device === 'mobile' ? 0.45 : 0.65)) add('purchase'); } }
  }
}
ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
w('web_events', ['event_id', 'user_id', 'ts', 'device', 'event'], ev.map((r, i) => [i + 1, r[1], new Date(r[0]).toISOString().slice(0, 19).replace('T', ' '), r[2], r[3]]));

// 일별 매출 2년: 주말에 높고 완만히 늘어난다. 기록이 빠진 날이 있다
const daily = [];
for (let i = 0; i < 731; i++) {
  const t = Date.UTC(2023, 0, 1) + i * DAY, wd = new Date(t).getUTCDay();
  const visitors = Math.round((400 + 0.25 * i + (wd === 0 || wd === 6 ? 130 : 0)) * (1 + 0.08 * n()));
  const sales = Math.round(visitors * (2.1 + 0.25 * n()) / 1) * 10;
  if (u() > 0.03) daily.push([day(t), visitors, sales]);
}
w('daily_sales', ['date', 'visitors', 'sales'], daily);

// 머신러닝 입문용: 하루 공부 시간·결석 수 → 시험 점수, 합격(60점 이상)
s = 77; for (let i = 0; i < 20; i++) u();
const ex = [];
for (let i = 1; i <= 160; i++) {
  const hours = Math.round((0.5 + 7.5 * u()) * 2) / 2, absences = Math.floor(u() * 8);
  const score = Math.max(0, Math.min(100, Math.round(38 + 7 * hours - 2 * absences + 6 * n())));
  ex.push([i, hours, absences, score, score >= 60 ? 1 : 0]);
}
w('exam_scores', ['student_id', 'hours', 'absences', 'score', 'passed'], ex);

// scipy 입문·실전용: 온라인 가게의 쿠폰 실험 (고객 160명, 금액 단위 천 원)
s = 130; for (let i = 0; i < 20; i++) u();
const shop = [], REG = ['서울', '부산', '대구'];
for (let i = 1; i <= 160; i++) {
  const g = u() < 0.5 ? '쿠폰' : '없음', region = REG[Math.floor(u() * 3)], c = g === '쿠폰' ? 1 : 0;
  const base = 50 + 9 * n(), before = Math.round((base + 4 * n()) * 10) / 10;
  const visits = Math.max(1, Math.round((base - 20) / 4 + 2 * n()));
  const after = Math.round((base + 1 + 5.5 * c + 5 * n()) * 10) / 10;
  const days = Math.round(Math.max(1, 3.1 + (region === '부산' ? 0.5 : region === '대구' ? 0.3 : 0) + 0.7 * n()) * 10) / 10;
  const stay = Math.round(Math.exp(1.5 + 0.35 * c + 0.8 * n()) * 10) / 10;
  shop.push([i, g, region, before, after, visits, days, stay, u() < 0.32 + 0.2 * c ? 1 : 0]);
}
w('shop_test', ['customer_id', 'grp', 'region', 'before', 'after', 'visits', 'delivery_days', 'stay_min', 'rebuy'], shop);

// 딥러닝 입문용: 물 온도·추출 시간이 둘 다 알맞을 때만 맛있는 커피 (직선으로는 못 가른다)
s = 7; for (let i = 0; i < 20; i++) u();
const cf = [];
for (let i = 1; i <= 300; i++) {
  const temp = Math.round(75 + 25 * u()), sec = Math.round(10 + 40 * u());
  const d = ((temp - 88) / 9.5) ** 2 + ((sec - 29) / 15) ** 2;
  cf.push([i, temp, sec, d + 0.15 * n() < 1 ? 1 : 0]);
}
w('coffee', ['cup_id', 'temp', 'seconds', 'tasty'], cf);

// 모델 알기용 ①: 자전거 대여소의 시간대별 대여 수 (출퇴근 때 몰려서 직선으로는 못 맞힌다)
s = 515; for (let i = 0; i < 20; i++) u();
const bike = [];
for (let i = 1; i <= 600; i++) {
  const hour = Math.floor(u() * 24), temp = Math.round(-3 + 34 * u()), weekend = u() < 2 / 7 ? 1 : 0, rain = u() < 0.2 ? 1 : 0;
  const bump = (c, sd) => Math.exp(-((hour - c) ** 2) / (2 * sd * sd));
  let m = 15 + (weekend ? 110 * bump(14, 3.5) : 130 * bump(8, 1.3) + 150 * bump(18, 1.6) + 35 * bump(13, 3));
  m *= 0.45 + 0.75 * Math.exp(-((temp - 22) ** 2) / 200); if (rain) m *= 0.45;
  bike.push([i, hour, temp, weekend, rain, Math.max(0, Math.round(m * (1 + 0.15 * n()) + 4 * n()))]);
}
w('bike_rental', ['record_id', 'hour', 'temp', 'weekend', 'rain', 'rentals'], bike);

// 모델 알기용 ②: 정답(그룹 이름)이 없는 고객 150명. 방문 횟수와 한 번에 쓰는 금액(천 원)
s = 88; for (let i = 0; i < 20; i++) u();
const mem = [];
for (let i = 1; i <= 150; i++) {
  const [a, b, c, d] = pick([[4, 1.4, 20, 5], [15, 2.6, 25, 6], [5, 1.6, 78, 11]], [0.4, 0.33, 0.27]);
  mem.push([i, Math.max(1, Math.round(a + b * n())), Math.max(3, Math.round(c + d * n()))]);
}
w('member_visits', ['member_id', 'visits', 'spend'], mem);
