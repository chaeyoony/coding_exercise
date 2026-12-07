// 서울 자치구 분석 프로젝트용 연습 데이터(모의 데이터)를 만든다. 실제 통계가 아니라 같은 구조로 만든 가짜 값이다.
// 사용법: node tools/gen_gu_data.mjs  → site/datasets/gu_*.csv
import fs from 'node:fs';
const out = new URL('../site/datasets/', import.meta.url);
let seed = 20240607;
const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const norm = () => { let u = 0, v = 0; while (!u) u = rnd(); v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const pois = lam => { let L = Math.exp(-Math.min(lam, 600)), k = 0, p = 1; if (lam > 600) return Math.round(lam + Math.sqrt(lam) * norm()); do { k++; p *= rnd(); } while (p > L); return k - 1; };

const gus = ['종로구', '중구', '용산구', '성동구', '광진구', '동대문구', '중랑구', '성북구', '강북구', '도봉구', '노원구', '은평구', '서대문구', '마포구', '양천구', '강서구', '구로구', '금천구', '영등포구', '동작구', '관악구', '서초구', '강남구', '송파구', '강동구'];
const years = Array.from({ length: 10 }, (_, i) => 2015 + i);
// 구별 기준 종사자 수(명)
const baseWorker = { 종로구: 270000, 중구: 420000, 용산구: 133000, 성동구: 162000, 광진구: 124000, 동대문구: 144000, 중랑구: 98000, 성북구: 112000, 강북구: 69000, 도봉구: 75000, 노원구: 115000, 은평구: 108000, 서대문구: 128000, 마포구: 290000, 양천구: 142000, 강서구: 215000, 구로구: 190000, 금천구: 120000, 영등포구: 400000, 동작구: 118000, 관악구: 146000, 서초구: 330000, 강남구: 700000, 송파구: 300000, 강동구: 146000 };
const rows = [];   // 패널(진짜 값)
for (const y of years) for (const g of gus) {
  const trend = 1 + (y - 2015) * 0.004 + (y >= 2020 ? 0.12 : 0);
  const worker = Math.round(baseWorker[g] * trend * (1 + 0.02 * norm()));
  const corp = Math.round(worker * (0.5 + 0.2 * (baseWorker[g] > 250000 ? 1 : 0.4) + 0.02 * norm()));
  rows.push({ gu: g, year: y, worker, corp });
}
const wk = {}; for (const r of rows) wk[r.gu + r.year] = r;

// ---- 사업체 (넓은 형태) ----
{
  const head = ['자치구', '구분', '항목', '단위', ...years];
  const lines = [head.join(',')];
  const types = [['총종사자수', 'worker'], ['회사법인', 'corp'], ['개인사업체', null]];
  for (const g of ['서울시', ...gus]) for (const [tp, key] of types) {
    const vals = years.map(y => {
      if (g === '서울시') return rows.filter(r => r.year === y).reduce((s, r) => s + (key ? r[key] : Math.round(r.worker * 0.15)), 0);
      return key ? wk[g + y][key] : Math.round(wk[g + y].worker * 0.15);
    });
    lines.push([g, tp, '종사자수', '명', ...vals].join(','));
  }
  fs.writeFileSync(new URL('gu_company.csv', out), lines.join('\n') + '\n');
  fs.writeFileSync(new URL('gu_company_long.csv', out), 'gu,year,worker,corp\n' + rows.map(r => `${r.gu},${r.year},${r.worker},${r.corp}`).join('\n') + '\n');
}

// ---- 경찰서 단속 (경찰서 단위, 넓은 형태) ----
const police = [];   // {name, gu, vals}
const stationOf = {};
const extra = { 종로구: ['혜화'], 중구: [], 성북구: ['종암'], 강남구: ['수서'], 서초구: ['방배'], 은평구: ['서부'] };
for (const g of gus) {
  const stems = g === '중구' ? ['중부', '남대문'] : [g.slice(0, -1), ...(extra[g] || [])];
  stationOf[g] = stems;
}
const crimeRows = [];
for (const g of gus) {
  const lam0 = 8 + baseWorker[g] / 22000 + (g === '강남구' ? 25 : 0);
  for (const nm of stationOf[g]) {
    const share = stationOf[g].length === 1 ? 1 : (nm === stationOf[g][0] ? 0.6 : 0.4);
    const vals = [null, ...years.map(y => pois(lam0 * share * (y === 2020 || y === 2021 ? 0.5 : 1)))];
    police.push({ name: nm, gu: g, vals });
  }
}
{
  const head = ['관서명', 2014, ...years];
  const lines = [head.join(',')];
  const pad = nm => (rnd() < 0.3 ? nm + ' ' : nm);
  for (const p of police) lines.push([pad(p.name), ...p.vals.map(v => (v === null ? '' : v))].join(','));
  lines.push(['서울청', 5, ...years.map(() => 1 + Math.floor(rnd() * 8))].join(','));
  // 분석 기간 밖(2014년) 결측 2개
  lines[1] = lines[1];
  fs.writeFileSync(new URL('gu_police.csv', out), lines.join('\n') + '\n');
  const agg = {};
  for (const p of police) years.forEach((y, i) => { agg[y + '|' + p.gu] = (agg[y + '|' + p.gu] || 0) + p.vals[i + 1]; });
  const keys = []; for (const y of years) for (const g of [...gus].sort()) keys.push([g, y]);
  fs.writeFileSync(new URL('gu_police_gu.csv', out), 'gu,year,crime\n' + keys.map(([g, y]) => `${g},${y},${agg[y + '|' + g]}`).join('\n') + '\n');
  for (const [g, y] of keys) crimeRows.push({ gu: g, year: y, crime: agg[y + '|' + g] });
}

// ---- 업소 인허가 (유흥주점·안마) ----
const code = {}; gus.forEach((g, i) => { code[g] = 3000000 + i * 10000; });
fs.writeFileSync(new URL('gu_code.csv', out), '개방자치단체코드,gu\n' + gus.map(g => `${code[g]},${g}`).join('\n') + '\n');
const ymd = d => d.toISOString().slice(0, 10);
const makePlaces = (scale, weird) => {
  const list = [];
  for (const g of gus) {
    const n = Math.round(baseWorker[g] / 1000 * scale * (0.7 + 0.6 * rnd()) * (g === '강남구' && weird ? 2.2 : 1));
    for (let i = 0; i < n; i++) {
      const sy = 1996 + Math.floor(rnd() * 28);
      const start = new Date(Date.UTC(sy, Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 28)));
      const life = rnd() < 0.55 ? null : 1 + Math.floor(rnd() * 9);   // 폐업까지 햇수
      let end = null;
      if (life !== null) { end = new Date(start.getTime() + life * 365 * 86400000 + Math.floor(rnd() * 300) * 86400000); if (end.getUTCFullYear() > 2024) end = null; }
      list.push({ g, start, end, status: end ? '폐업' : '영업/정상' });
    }
  }
  return list;
};
const writePlaces = (name, list, weirdN) => {
  const lines = ['개방자치단체코드,영업상태명,인허가일자,폐업일자'];
  const sh = list.map(p => ({ p, r: rnd() })).sort((a, b) => a.r - b.r).map(x => x.p);
  let w = weirdN;
  sh.forEach(p => {
    let status = p.status, end = p.end;
    if (w > 0 && !end && rnd() < 0.02) { status = '휴업'; w--; }   // 영업 중이 아닌데 폐업일자가 없는 줄
    const padS = rnd() < 0.2 ? ' ' + ymd(p.start) : ymd(p.start);
    lines.push([code[p.g], status, padS, end ? ymd(end) : ''].join(','));
  });
  fs.writeFileSync(new URL(name, out), lines.join('\n') + '\n');
  return sh;
};
const bars = makePlaces(0.55, false);
const massages = makePlaces(0.075, true);
const barRaw = writePlaces('gu_bar.csv', bars, 0);
const masRaw = writePlaces('gu_massage.csv', massages, 6);
const countActive = (list, g, y) => {
  const cut = new Date(Date.UTC(y, 11, 31));
  return list.filter(p => p.g === g && p.start <= cut && (!p.end || p.end > cut)).length;
};
// '휴업' 줄은 제거되므로 센 값에서도 같은 줄을 뺀 것으로 계산해야 하지만, 제거 대상은 end 가 없는 줄이라 파일을 다시 읽어 센다.
const readBack = f => fs.readFileSync(new URL(f, out), 'utf8').trim().split('\n').slice(1).map(l => { const [c, s, a, e] = l.split(','); return { g: gus[(+c - 3000000) / 10000], status: s, start: new Date(a.trim() + 'T00:00:00Z'), end: e ? new Date(e + 'T00:00:00Z') : null }; });
const barKeep = readBack('gu_bar.csv').filter(p => !(p.status !== '영업/정상' && !p.end));
const masKeep = readBack('gu_massage.csv').filter(p => !(p.status !== '영업/정상' && !p.end));
const cnt = (list) => { const m = {}; for (const y of years) for (const g of gus) m[g + y] = countActive(list, g, y); return m; };
const bc = cnt(barKeep), mc = cnt(masKeep);
fs.writeFileSync(new URL('gu_bar_count.csv', out), 'gu,year,bar\n' + years.flatMap(y => gus.map(g => `${g},${y},${bc[g + y]}`)).join('\n') + '\n');
fs.writeFileSync(new URL('gu_massage_count.csv', out), 'gu,year,massage\n' + years.flatMap(y => gus.map(g => `${g},${y},${mc[g + y]}`)).join('\n') + '\n');

// ---- 합친 패널 ----
const cr = {}; for (const r of crimeRows) cr[r.gu + r.year] = r.crime;
fs.writeFileSync(new URL('gu_panel.csv', out), 'gu,year,worker,corp,bar,massage,crime\n' + rows.map(r => `${r.gu},${r.year},${r.worker},${r.corp},${bc[r.gu + r.year]},${mc[r.gu + r.year]},${cr[r.gu + r.year]}`).join('\n') + '\n');
for (const f of fs.readdirSync(out).filter(f => f.startsWith('gu_'))) console.log(f, fs.statSync(new URL(f, out)).size);
