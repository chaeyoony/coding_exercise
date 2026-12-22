// 구독 서비스 연습 데이터(고객·문의·A/B 실험). 규칙과 고정 난수로 만들어 항상 같은 결과가 나온다. 실제 인물·회사와 무관.
import fs from 'node:fs';
const w = (name, head, rows) => fs.writeFileSync(`site/datasets/${name}.csv`, [head, ...rows].map(r => r.join(',')).join('\n') + '\n');
let s = 20240105;
const u = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
const n = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
const pick = (xs, ps) => { let r = u(); for (let i = 0; i < xs.length; i++) { if (r < ps[i]) return xs[i]; r -= ps[i]; } return xs.at(-1); };
for (let i = 0; i < 20; i++) u();

const FEE = { basic: 9900, standard: 14900, premium: 19900 };
const cust = [], tick = [];
let tid = 1;
for (let i = 1; i <= 300; i++) {
  const plan = pick(['basic', 'standard', 'premium'], [0.45, 0.35, 0.2]);
  const city = pick(['서울', '부산', '대구', '인천'], [0.4, 0.25, 0.2, 0.15]);
  const age = Math.max(19, Math.min(69, Math.round(38 + 11 * n())));
  const tenure = 1 + Math.floor(u() * u() * 48);
  const visits = Math.max(0, Math.round(12 + 5 * n()));
  const calls = Math.floor(-Math.log(u()) * 1.3);
  const z = -0.7 - 0.07 * tenure + 0.75 * calls - 0.11 * (visits - 12) + (plan === 'basic' ? 0.5 : plan === 'premium' ? -0.5 : 0);
  const churned = u() < 1 / (1 + Math.exp(-z)) ? 1 : 0;
  cust.push([i, u() < 0.06 ? '' : age, city, plan, tenure, u() < 0.04 ? '' : FEE[plan], visits, churned]);
  for (let k = 0; k < calls; k++) tick.push([tid++, i, pick(['결제', '오류', '해지', '기타'], [0.3, 0.35, 0.15, 0.2]), `2024-0${1 + Math.floor(u() * 6)}-${String(1 + Math.floor(u() * 28)).padStart(2, '0')}`]);
}
w('churn_customers', ['customer_id', 'age', 'city', 'plan', 'tenure_months', 'monthly_fee', 'app_visits', 'churned'], cust);
w('churn_tickets', ['ticket_id', 'customer_id', 'topic', 'opened_on'], tick);

// A/B 실험: A = 기존 화면, B = 새 화면. amount 는 구매한 사람의 결제액(안 샀으면 0)
const ab = [];
for (let i = 1; i <= 1200; i++) {
  const g = u() < 0.5 ? 'A' : 'B';
  const c = u() < (g === 'A' ? 0.11 : 0.165) ? 1 : 0;
  ab.push([i, g, u() < 0.6 ? 'mobile' : 'desktop', c, c ? Math.max(3000, Math.round((21000 + 6000 * n()) / 100) * 100) : 0]);
}
w('ab_test', ['user_id', 'grp', 'device', 'converted', 'amount'], ab);
