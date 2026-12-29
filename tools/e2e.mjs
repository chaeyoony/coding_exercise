// 화면 동작 테스트: 각 트랙에서 정답/오답을 실제로 입력해 제출해 본다.
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';

const shotDir = process.argv[2] || '/tmp';
const srv = spawn('node', ['tools/serve.mjs'], { env: { ...process.env, PORT: '8099' }, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
page.on('pageerror', e => console.log('PAGE ERROR', e.message));
const base = 'http://127.0.0.1:8099/#/';
let fail = 0;
const check = (name, ok, extra = '') => { console.log((ok ? '✓ ' : '✗ ') + name + (ok ? '' : '  ' + extra)); if (!ok) fail++; };

async function attempt(id, code, btn, pg = page) {
  await pg.goto(base + 'p/' + id);
  await pg.waitForSelector('#code');
  await pg.fill('#code', code);
  await pg.click(btn);
  await pg.waitForFunction(() => /status (ok|bad)/.test(document.getElementById('result').innerHTML), null, { timeout: 120000 });
  return pg.innerText('#result');
}
const sol = id => JSON.parse(fs.readFileSync(`site/problems/${id}.json`, 'utf8')).solution;

const QUEUE = ['sql-007', 'py-011', 'ds-006', 'ds-203', 'r-106', 'r-008', 'r-215', 'r-226', 'r-224', 'py-092', 'ds-453', 'r-310', 'py-130', 'py-141', 'py-185', 'py-447', 'py-475', 'r-501', 'r-513', 'r-615', 'r-647', 'ds-1003', 'ds-1021', 'ds-1034', 'ds-1049', 'ds-1055', 'ds-1132', 'r-1116', 'r-1103', 'ds-1206', 'ds-1262', 'ds-1311', 'ds-1366', 'ds-1385', 'ds-1409', 'ds-1427', 'ds-1435', 'ds-1470', 'ds-1493', 'ds-1511', 'ds-1534', 'ds-1538', 'ds-1550', 'ds-1584', 'ds-1600', 'ds-1608', 'ds-1629', 'ds-1635', 'ds-1640', 'ds-1644', 'ds-1649', 'ds-1660', 'ds-1675', 'ds-1695', 'ds-1701', 'ds-1039', 'r-1172', 'r-1175', 'r-1184', 'r-1195', 'r-1214', 'r-1229', 'r-1236'];
const queueDone = Promise.all([0, 1, 2].map(async () => {
  const pg = await (await browser.newContext()).newPage();
  for (let id; (id = QUEUE.shift());) {
    const txt = await attempt(id, sol(id), '#submit', pg);
    check(`${id} 정답 제출 → 통과`, txt.includes('통과'), txt.slice(0, 200));
  }
  await pg.context().close();
}));
// 연습 조건(needs)은 안내만: 다른 방법으로 풀어도 출력이 맞으면 통과
let tip = await attempt('r-504', 'cat(1:n, sep = "\\n")\n', '#submit');
check('다른 풀이(for 안 씀)도 정답 인정 + 안내', tip.includes('통과') && tip.includes('💡'), tip.slice(0, 200));
// 정답 후 자동으로 다음 문제로 이동 (5초)
await page.goto(base + 'p/py-011');
await page.waitForSelector('#code');
await page.fill('#code', sol('py-011'));
await page.click('#submit');
await page.waitForSelector('.nextbar');
check('정답 후 다음 문제 이동 안내가 뜸', (await page.innerText('.nextbar')).includes('다음 문제로 이동'));
await page.waitForFunction(() => !location.hash.endsWith('/py-011'), null, { timeout: 12000 });
check('5초 뒤 자동으로 다음 문제로 이동', !page.url().endsWith('/py-011'), page.url());
await page.goto(base + 'p/py-011');
check('다음 문제 버튼이 항상 보임', (await page.locator('#nextbtn').count()) === 1);
// 홈: 이어하기 버튼, 카드 글자 넘침 없음
await page.goto(base);
await page.waitForSelector('.card .play');
check('홈 카드마다 이어하기 버튼이 있음', (await page.locator('.card .play').count()) === 4);
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
check('홈 화면이 가로로 넘치지 않음', !overflow);
await page.locator('.card .play').nth(1).click();
await page.waitForSelector('#code');
check('이어하기 → 문제 화면으로 이동', (await page.url()).includes('#/p/'));
// 풀던 문제 기억: 문제를 열어 두면 홈의 이어하기가 그 문제를 가리킨다
await page.goto(base + 'p/py-020');
await page.waitForSelector('#code');
await page.goto(base);
await page.waitForSelector('.card .play');
check('이어하기가 마지막으로 연 문제를 가리킴', ((await page.locator('.card .play').nth(1).getAttribute('href')) || '').endsWith('/py-020'));
// 트랙 화면: 난이도순 보기
await page.goto(base.replace('#/', '#/t/python'));
await page.waitForSelector('[data-mode="level"]');
await page.click('[data-mode="level"]');
check('난이도순 보기가 열림', (await page.locator('details.cat summary').first().innerText()).includes('난이도'));
// 도식 보기: 코드 흐름 순서도
await page.goto(base + 'p/py-011');
await page.waitForSelector('#code');
await page.fill('#code', 'def f(n):\n    t = 0\n    for i in range(n):\n        if i % 2 == 0:\n            t += i\n    return t\nprint(f(4))\n');
await page.click('#flowbtn');
await page.waitForSelector('svg.flow');
check('도식 보기: 본문+함수 도식 2개가 그려짐', (await page.locator('svg.flow').count()) === 2);
await page.locator('svg.flow .fl-n[data-l1="5"]').first().click();
check('도식의 칸을 누르면 코드의 그 줄이 선택됨', (await page.evaluate(() => { const c = document.getElementById('code'); return c.value.slice(c.selectionStart, c.selectionEnd); })).includes('t += i'));
await page.goto(base + 'p/sql-007');
await page.waitForSelector('#code');
check('SQL 에는 도식 보기 버튼이 없음', (await page.locator('#flowbtn').count()) === 0);

// 한 줄씩 따라가기: 실제로 실행하며 변수·프레임 변화를 보여 줌
await page.goto(base + 'p/py-011');
await page.waitForSelector('#code');
await page.fill('#code', 'def mk():\n    c = 0\n    def f():\n        nonlocal c\n        c += 1\n        return c\n    return f\ng = mk()\nprint(g())\n');
await page.click('#flowbtn');
await page.fill('#trcall', '');
await page.click('#trgo');
await page.waitForSelector('.tr-ctrl', { timeout: 120000 });
check('따라가기: 단계가 기록됨', /\d+ \/ \d+ 단계/.test(await page.locator('.tr-pos').innerText()));
for (let k = 0; k < 12; k++) await page.click('[data-a=next]');
check('따라가기: 함수 프레임과 기억하는 값(🔗)이 보임', (await page.locator('.tr-fr').innerText()).includes('🔗'));
check('따라가기: 도식에서 지금 실행 중인 칸이 표시됨', (await page.locator('svg.flow .fl-n.run').count()) >= 1 && (await page.locator('svg.flow .fl-n.seen').count()) >= 1);
// 입문 튜토리얼: 빈칸을 안 채우면 오류 대신 안내가 나온다
await page.goto(base + 'p/ds-1401');
await page.waitForSelector('#code');
await page.click('#submit');
await page.waitForFunction(() => /status bad/.test(document.getElementById('result').innerHTML));
check('튜토리얼: 남은 빈칸을 알려 줌', (await page.innerText('#result')).includes('빈칸(____)이 1개'), await page.innerText('#result'));
// 연습용 엔진(torch)도 따라가기에서 돌아간다
await page.goto(base + 'p/ds-1365');
await page.waitForSelector('#code');
await page.fill('#code', sol('ds-1365'));
await page.click('#flowbtn');
await page.fill('#trcall', 'one_step([[1.0], [2.0]], [[2.0], [4.0]], 0.1)');
await page.click('#trgo');
await page.waitForSelector('.tr-ctrl', { timeout: 120000 });
await page.click('[data-a=last]');
check('따라가기: PyTorch 문제도 끝까지 실행됨', Number((await page.locator('.tr-pos').innerText()).split('/')[1].match(/\d+/)[0]) > 12, await page.locator('.tr-pos').innerText());
// 기초 노트
await page.goto(base + 'n/py-lambda');
await page.waitForSelector('.note');
check('기초 노트 페이지가 열림', (await page.innerText('.note')).includes('lambda'));
await page.goto(base + 'p/py-011');
await page.waitForSelector('.notelinks a');
check('문제 화면에 참고 노트 링크가 있음', (await page.locator('.notelinks a').count()) >= 1);
// 단축키: Ctrl+Shift+Enter 로 제출, Ctrl+Enter 로 실행
await page.goto(base + 'p/py-011');
await page.waitForSelector('#code');
await page.fill('#code', sol('py-011'));
await page.focus('#code');
await page.keyboard.press('Control+Shift+Enter');
await page.waitForFunction(() => /status ok/.test(document.getElementById('result').innerHTML), null, { timeout: 120000 });
check('Ctrl+Shift+Enter 로 제출됨', (await page.innerText('#result')).includes('모든 테스트'));
await page.keyboard.press('Control+Enter');
await page.waitForFunction(() => /status (ok|info|bad)/.test(document.getElementById('result').innerHTML), null, { timeout: 120000 });
check('Ctrl+Enter 로 실행됨', (await page.innerText('#result')).length > 0);
// 난이도순으로 풀다가 레벨 3까지 끝내면, 이어하기가 레벨 4 첫 문제를 가리킨다
{
  const idx = JSON.parse(fs.readFileSync('site/problems/index.json', 'utf8')).problems.filter(p => p.track === 'python');
  const solved = Object.fromEntries(idx.filter(p => p.level <= 3).map(p => [p.id, 1]));
  const lastL3 = idx.filter(p => p.level === 3).at(-1).id;
  await page.goto(base);
  const saved = await page.evaluate(() => localStorage.getItem('practice-platform:v1'));
  await page.evaluate(([solved, last]) => {
    localStorage.setItem('practice-platform:v1', JSON.stringify({ solved, code: {}, last: { python: last }, codeAt: {}, lastAt: { python: 1 }, prefs: { mode: 'level' }, prefsAt: { mode: 1 } }));
  }, [solved, lastL3]);
  await page.goto(base);
  await page.reload();
  await page.waitForSelector('.card .play');
  const href = await page.locator('.card .play').nth(1).getAttribute('href');
  const target = idx.find(p => href.endsWith('/' + p.id));
  check('난이도순: 레벨 3까지 풀면 이어하기가 레벨 4 문제', target && target.level === 4, href);
  await page.evaluate(v => localStorage.setItem('practice-platform:v1', v), saved);
  await page.reload();
}
// 단축키 우회: Alt+Enter, Ctrl+Enter 두 번 연속 = 제출
await page.goto(base + 'p/py-011');
await page.waitForSelector('#code');
await page.fill('#code', sol('py-011'));
await page.focus('#code');
await page.keyboard.press('Alt+Enter');
await page.waitForFunction(() => /모든 테스트/.test(document.getElementById('result').innerHTML), null, { timeout: 120000 });
check('Alt+Enter 로 제출됨', true);
await page.goto(base + 'p/py-020');
await page.waitForSelector('#code');
await page.fill('#code', sol('py-020'));
await page.focus('#code');
await page.keyboard.press('Control+Enter');
await page.keyboard.press('Control+Enter');
await page.waitForFunction(() => /모든 테스트/.test(document.getElementById('result').innerHTML), null, { timeout: 120000 });
check('Ctrl(⌘)+Enter 두 번 연속으로 제출됨', true);
// 맥·아이패드: Command(Meta)+Shift+Enter 로 제출
await page.goto(base + 'p/py-004');
await page.waitForSelector('#code');
await page.fill('#code', sol('py-004'));
await page.focus('#code');
await page.keyboard.press('Meta+Shift+Enter');
await page.waitForFunction(() => /모든 테스트/.test(document.getElementById('result').innerHTML), null, { timeout: 120000 });
check('Command+Shift+Enter 로 제출됨', true);
// 문제 화면의 진행률 표시
await page.goto(base + 'p/py-011');
await page.waitForSelector('#pprog');
check('문제 화면에 코딩 문제 진행률(%)이 보임', /(코딩 문제|전체) 진행률 \d+%/.test(await page.innerText('#pprog')));
await page.click('#pprog [data-goal]');
await page.fill('#gpct', '10');
await page.click('#gsave');
await page.waitForTimeout(300);
check('오늘 목표(%)를 설정하면 목표·남은 문제가 보임', /오늘 목표 10%/.test(await page.innerText('#pprog')) && /목표까지 \d+문제|목표 달성/.test(await page.innerText('#pprog')), await page.innerText('#pprog'));
// 단원별 목표: 전체 목표와 함께 쓸 수 있고, 푼 수가 단원마다 보인다
await page.click('#pprog [data-goal]');
await page.locator('.gcats .here input').check();
await page.locator('.gcats label:not(.here) input').last().check();
await page.click('#gsave');
const cg = await page.innerText('#pprog');
check('단원 목표를 정하면 단원별 진행과 남은 문제가 보임', /오늘 목표 10%/.test(cg) && /오늘 단원 목표/.test(cg) && /목표까지 \d+문제 남음/.test(cg) && (await page.locator('.catrow').count()) === 2, cg);
check('단원 목표는 처음에 한 줄로 접혀 있음', !(await page.locator('.catrow').first().isVisible()));
await page.click('.catgoal > summary');
check('누르면 단원별 목표가 펼쳐짐', await page.locator('.catrow').first().isVisible());
await page.reload(); await page.waitForSelector('.catrow', { state: 'attached' });
check('단원 목표가 새로고침해도 유지됨', (await page.locator('.catrow').count()) === 2);
const here = JSON.parse(fs.readFileSync('site/problems/index.json', 'utf8')).problems.find(p => p.id === 'py-011').category;
const [cd0, ct0] = (await page.locator('.catrow', { hasText: here }).textContent()).match(/(\d+) \/ (\d+)문제/).slice(1).map(Number);
await page.click('#pprog [data-goal]');
await page.fill('#gcpct', String(Math.max(1, Math.floor(100 * cd0 / ct0))));
await page.locator('.gcats label:not(.here) input').last().uncheck();
await page.click('#gsave');
check('단원 목표만큼 풀었으면 달성으로 보임', cd0 > 0 && /단원 목표 달성/.test(await page.innerText('#pprog')), await page.innerText('#pprog'));
await page.click('#pprog [data-goal]');
await page.click('#goff');
check('목표 모두 끄기', /아직 안 정했어요/.test(await page.innerText('#pprog')) && (await page.locator('.catrow').count()) === 0);
await page.click('#pprog [data-goal]');
await page.fill('#gpct', '0');
await page.click('#gsave');
await page.waitForTimeout(300);
check('목표를 0으로 하면 꺼짐', !/오늘 목표 \d+%/.test(await page.innerText('#pprog')));
await page.evaluate(() => { const k = 'practice-platform:v1'; const m = JSON.parse(localStorage.getItem(k)); const kk = Object.keys(m.prefs || {}).find(x => x.startsWith('goal:')) || 'goal:python:code'; m.prefs = m.prefs || {}; m.prefsAt = m.prefsAt || {}; m.prefs[kk] = '25@2000-01-01'; m.prefsAt[kk] = Date.now() + 1000; localStorage.setItem(k, JSON.stringify(m)); });
await page.reload(); await page.waitForSelector('#pprog');
const stale = await page.innerText('#pprog');
check('어제 이전에 정한 목표는 만료되어 "아직 안 정했어요"로 보임', /아직 안 정했어요/.test(stale) && !/목표까지|목표 달성/.test(stale), stale);
// 힌트 3단계: 버튼을 누를 때마다 힌트가 하나씩 열리고, 3번째는 확인창 뒤에 나온다
page.on('dialog', d => d.accept());
await page.goto(base + 'p/py-011');
await page.waitForSelector('#hintbtn');
for (let i = 1; i <= 3; i++) { await page.click('#hintbtn'); }
check('힌트 3개가 차례로 열림', (await page.locator('#hintlist details.hint').count()) === 3 && (await page.locator('#hintbtn').count()) === 0);
check('힌트 2에 뼈대(___)가 보임', (await page.innerText('#hintlist')).includes('___'));
let txt = await attempt('sql-007', 'SELECT customer_id, SUM(quantity) AS total FROM orders GROUP BY 1 ORDER BY 2 DESC LIMIT 3', '#submit');
check('sql-007 오답 → 틀렸어요', txt.includes('틀렸어요'), txt.slice(0, 200));
txt = await attempt('sql-007', 'SELEC oops', '#submit');
check('sql-007 문법 오류 → 오류 안내', txt.includes('SQL 오류'), txt.slice(0, 200));
txt = await attempt('py-004', 'def sum_to_n(n):\n    while True:\n        pass\n', '#submit');
check('py-004 무한 반복 → 시간 초과 안내', txt.includes('오래 걸려요'), txt.slice(0, 200));
txt = await attempt('py-004', sol('py-004'), '#submit');
check('무한 반복 뒤 엔진 복구 → 통과', txt.includes('통과'), txt.slice(0, 200));
txt = await attempt('py-001', 'def add(a, b):\n    return a +\n', '#run');
check('py-001 문법 오류 안내', txt.includes('문법 오류'), txt.slice(0, 200));
txt = await attempt('r-001', 'add <- function(a, b) {\n  a + \n', '#run');
check('r-001 문법 오류 안내', /오류/.test(txt), txt.slice(0, 200));
txt = await attempt('r-003', 'sum_to_n <- function(n) {\n  total <- 0\n  for (i in 1:n) total <- total + i\n  total\n}\n', '#submit');
check('r-003 1:n 함정 → 숨겨진 테스트 실패', txt.includes('숨겨진 테스트') && txt.includes('실패'), txt.slice(0, 300));

txt = await attempt('py-130', 'print(list(range(1, n + 1)))\n', '#submit');
check('출력 채점 오답 → 틀림 + 숨은 테스트 표시', txt.includes('테스트') && !txt.includes('🎉'), txt.slice(0, 200));
txt = await attempt('py-185', 'print(3)\n', '#submit');
check('필수 조건(import math) 위반 안내', txt.includes('math'), txt.slice(0, 200));
txt = await attempt('py-130', 'print(undefined_name)\n', '#run');
check('출력 채점: 오류 메시지 표시', txt.includes('NameError'), txt.slice(0, 300));

// 진행 상황 저장 확인
await attempt('sql-007', sol('sql-007'), '#submit');
await page.goto(base + 't/sql');
await page.waitForSelector('.plist');
check('목록에 해결 표시(✓)', (await page.locator('.chk', { hasText: '✓' }).count()) >= 1);

// 스크린샷 (PC / 아이패드 세로)
await page.goto(base);
await page.screenshot({ path: shotDir + '/home.png' });
await page.goto(base + 'p/ds-006'); await page.waitForSelector('#code');
await page.click('#submit'); await page.waitForSelector('.status');
await page.screenshot({ path: shotDir + '/problem.png', fullPage: true });
await page.setViewportSize({ width: 820, height: 1180 });
await page.goto(base + 'p/py-008'); await page.waitForSelector('#code');
await page.screenshot({ path: shotDir + '/ipad.png', fullPage: true });
await page.goto(base + 't/ds');
await page.screenshot({ path: shotDir + '/track.png', fullPage: true });

// 그래프 문제: 정답은 통과, 틀린 그래프는 이유를 알려 준다
for (const [id, wrong] of [['ds-962', "import matplotlib.pyplot as plt\nplt.bar(['사과','바나나','포도','귤'], [12,7,9,15])"], ['r-1062', 'library(ggplot2)\ndf <- data.frame(fruit=c("사과","바나나","포도","귤"), count=c(12,7,9,1))\np <- ggplot(df, aes(fruit, count)) + geom_col()']]) {
  const good = await attempt(id, sol(id), '#submit');
  check(`${id} 그래프 정답 → 통과, 내 그래프가 보임`, good.includes('통과') && (await page.locator('#result img.chart').count()) === 1, good.slice(0, 200));
  const bad = await attempt(id, wrong, '#submit');
  check(`${id} 틀린 그래프 → 이유 안내`, bad.includes('틀렸어요'), bad.slice(0, 200));
  check(`${id} 목표 그래프가 보임`, (await page.locator('img.chart[alt="목표 그래프"]').count()) === 1);
}
{
  const t = await attempt('r-1073', sol('r-1073'), '#submit');
  check('R 기본 그래프(barplot) 정답 → 통과', t.includes('통과'), t.slice(0, 200));
}
await page.goto(base + 't/ds');
await page.waitForSelector('[data-mode="cat"]');
await page.click('[data-mode="cat"]');
await page.waitForSelector('.stage');
check('데이터사이언스: 1~11단계 제목이 순서대로 보임', (await page.locator('.stage h2').allInnerTexts()).map(x => parseInt(x)).join() === '1,2,3,4,5,6,7,8,9,10,11');
check('데이터사이언스: 첫 단원이 NumPy ①', (await page.locator('details.cat summary').first().innerText()).includes('NumPy ①'));
// 줄 번호: 코드 줄 수와 같고, 스크롤해도 따라온다
{
  await page.goto(base + 'p/py-011');
  await page.waitForSelector('.editor .gutter pre');
  await page.fill('#code', Array.from({ length: 40 }, (_, i) => `x${i} = ${i}`).join('\n'));
  const nums = (await page.locator('.editor .gutter pre').textContent()).split('\n');
  check('줄 번호가 코드 줄 수만큼 보임', nums.length === 40 && nums.at(-1) === '40', String(nums.length));
  await page.evaluate(() => { const t = document.getElementById('code'); t.scrollTop = 200; t.dispatchEvent(new Event('scroll')); });
  check('줄 번호가 스크롤을 따라감', /translateY\(-200px\)/.test(await page.locator('.editor .gutter pre').getAttribute('style')));
  await page.click('#reset');
  check('처음 코드로 되돌리면 줄 번호도 갱신', (await page.locator('.editor .gutter pre').textContent()).split('\n').length === (await page.inputValue('#code')).split('\n').length);
}
// 단계 기록 지우기: NumPy 단계만 지워지고 다른 단원은 남는다
{
  const idx = JSON.parse(fs.readFileSync('site/problems/index.json', 'utf8')).problems.filter(p => p.track === 'ds');
  const np = idx.filter(p => p.category.startsWith('NumPy')), other = idx.filter(p => !p.category.startsWith('NumPy')).slice(0, 3);
  const pg = await (await browser.newContext()).newPage();
  let accept = false;
  pg.on('dialog', d => (accept ? d.accept() : d.dismiss()));
  await pg.goto(base);
  await pg.evaluate(ids => localStorage.setItem('practice-platform:v1', JSON.stringify({ solved: Object.fromEntries(ids.map(i => [i, 1])), code: Object.fromEntries(ids.map(i => [i, 'x'])), last: { ds: ids.at(-1) } })), [...np, ...other].map(p => p.id));
  await pg.goto(base + 't/ds'); await pg.reload();
  const rec = () => pg.evaluate(() => JSON.parse(localStorage.getItem('practice-platform:v1')));
  await pg.locator('.stage .resetrec').first().click();
  check('기록 지우기: 취소하면 그대로', Object.keys((await rec()).solved).length === np.length + 3);
  accept = true;
  await pg.locator('.stage .resetrec').first().click();
  const m = await rec();
  check('기록 지우기: NumPy 단계만 지워짐', np.every(p => !m.solved[p.id] && !(p.id in m.code)) && other.every(p => m.solved[p.id] && m.code[p.id] === 'x'), Object.keys(m.solved).join());
  check('기록 지우기: 진행률이 0으로 보임', (await pg.locator('.stage h2').first().innerText()).includes(`0 / ${np.length}`));
  await pg.goto(base); await pg.waitForSelector('.card .play');
  const href = await pg.locator('.card', { hasText: '데이터사이언스' }).locator('.play').first().getAttribute('href');
  check('기록 지우기: 이어서 풀기가 NumPy 문제를 가리킴', np.some(p => href.endsWith('/' + p.id)), href);
  await pg.context().close();
}
// 목표 창: 다 푼 단원은 목록에 없고, 오늘 목표로 골라 다 푼 단원의 달성 기록은 남는다
{
  const idx = JSON.parse(fs.readFileSync('site/problems/index.json', 'utf8')).problems.filter(p => p.track === 'r');
  const cats = [...new Set(idx.map(p => p.category))], [A, B] = cats, of = c => idx.filter(p => p.category === c).map(p => p.id);
  const pg = await (await browser.newContext()).newPage();
  const solve = ids => pg.evaluate(ids => { const k = 'practice-platform:v1', m = JSON.parse(localStorage.getItem(k) || '{}'); m.solved = Object.fromEntries(ids.map(i => [i, 1])); localStorage.setItem(k, JSON.stringify(m)); }, ids);
  const open = async () => { await pg.reload(); await pg.waitForSelector('#pprog [data-goal]'); await pg.click('#pprog [data-goal]'); return pg.locator('.gcats label > span:first-of-type').allInnerTexts(); };
  const has = (list, c) => list.some(t => t.replace(/ ← 지금 단원$/, '').trim() === c);
  await pg.goto(base + 'p/' + of(B)[0]); await pg.waitForSelector('#pprog');
  await solve(of(A));
  let l = await open();
  check('목표 창: 다 푼 단원은 안 보임', !has(l, A) && has(l, B) && l.length === cats.length - 1 && (await pg.innerText('.gdone')).includes('1개'), l.slice(0, 3).join());
  await pg.locator('.gcats .here input').check(); await pg.click('#gsave');
  await solve([...of(A), ...of(B)]);
  l = await open();
  check('목표 창: 방금 다 푼 단원도 빠짐', !has(l, B) && l.length === cats.length - 2);
  await pg.fill('#gpct', '50'); await pg.click('#gsave');
  check('목표 창: 다시 저장해도 오늘 달성한 단원은 남음', (await pg.locator('.catrow').count()) === 1 && /단원 목표 달성/.test(await pg.innerText('#pprog')));
  await solve(idx.map(p => p.id));
  l = await open();
  check('목표 창: 모두 풀었으면 안내가 보임', !l.length && (await pg.innerText('.gcats')).includes('모두 풀었어요'));
  await pg.click('#goff');
  check('목표 창: 모두 끄기는 달성한 단원도 지움', (await pg.locator('.catrow').count()) === 0);
  await pg.context().close();
}
// NumPy 결과를 배열 모양(격자)으로 보여 준다
{
  const pg = await (await browser.newContext()).newPage();
  await pg.goto(base + 'p/py-850');
  await pg.waitForSelector('.desc table.arr');
  const cap = await pg.locator('.desc .arrcap').first().innerText();
  check('배열: 예제가 격자와 shape로 보임', cap.includes('2행 3열') && cap.includes('shape (2, 3)') && !(await pg.locator('.desc .tests').innerText()).includes('tolist'), cap);
  await pg.fill('#code', 'import numpy as np\n\ndef to_rows(a, c):\n    print(np.arange(4).reshape(2, 2))\n    m = np.array(a).reshape(-1, c)\n    m[0, 1] = 99\n    return m\n');
  await pg.click('#run');
  await pg.waitForSelector('#result table.arr', { timeout: 120000 });
  check('배열: 다른 칸이 표시되고 오답 처리', (await pg.locator('#result li').first().locator('td.diff').allInnerTexts()).join() === '99' && (await pg.locator('#result li').first().getAttribute('class')) === 'bad');
  check('배열: print 출력도 줄이 나뉨', (await pg.locator('#result pre.out').first().innerText()).includes('[[0 1]\n [2 3]]'));
  await pg.goto(base + 'p/py-011'); await pg.waitForSelector('#code');
  check('배열: 파이썬 탭은 리스트 그대로', (await pg.locator('table.arr').count()) === 0);
  await pg.context().close();
}
await queueDone;
await browser.close(); srv.kill();
console.log(fail ? `\n실패 ${fail}건` : '\n화면 테스트 모두 통과');
process.exit(fail ? 1 : 0);
