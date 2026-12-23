// 신입 데이터사이언티스트 실무 단원: 파이썬에서 SQL, JSON·HTML, seaborn, statsmodels, A/B 테스트, scikit-learn 파이프라인, 종합 프로젝트.
// 표 문제는 정답 코드의 결과를 기대값으로 쓴다(noCross). 데이터는 tools/gen_churn.mjs, gen_shop.mjs 가 만든다.
const IMP = 'import pandas as pd\nimport numpy as np\n';
const CH = '<p class="muted">구독 서비스 연습 데이터예요. <code>churn_customers</code>(고객 300명: <code>customer_id, age, city, plan, tenure_months</code>(이용 개월), <code>monthly_fee, app_visits</code>(월 방문 수), <code>churned</code>(1=이탈))</p>';
const CT = CH.replace('</p>', '<br><code>churn_tickets</code>(문의: <code>ticket_id, customer_id, topic, opened_on</code>)</p>');
const AB = '<p class="muted">A/B 실험 데이터 <code>ab_test</code>(1,200명: <code>user_id, grp</code>(A=기존, B=새 화면), <code>device, converted</code>(1=구매), <code>amount</code>(구매액, 안 샀으면 0))</p>';

// 표 문제. pre: 이미 적혀 있는 준비 코드
const t = (category, level, title, desc, code, hint, { pre = '', datasets = [], packages = [], intro = '' } = {}) => ({
  track: 'ds', category, level, title, desc: intro + desc, ordered: true, noCross: true, hint,
  starter: `${IMP}${pre}\n# 정답 표를 result 변수에 담아 주세요.\nresult = None\n`,
  solution: `${IMP}${pre}\n${code}`,
  ...(datasets.length ? { datasets } : {}), packages: ['pandas', 'numpy', ...packages] });
// 그래프 문제
const g = (category, level, title, desc, code, hint, { pre = '', datasets = [], check, intro = '' } = {}) => ({
  track: 'ds', chart: true, category, level, title, desc: intro + desc, hint,
  starter: `${IMP}import matplotlib.pyplot as plt\nimport seaborn as sns\n${pre}\n# 그래프를 그려 보세요. (한글이 깨지니 sns.set_theme() 은 쓰지 마세요)\n`,
  solution: `${IMP}import matplotlib.pyplot as plt\nimport seaborn as sns\n${pre}\n${code}`,
  ...(check ? { check } : {}), ...(datasets.length ? { datasets } : {}), packages: ['pandas', 'numpy', 'matplotlib', 'scipy', 'seaborn'] });
const pre = s => `<pre class="out">${s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>`;

// ================= 4단계: 파이썬에서 SQL =================
const Q = '파이썬에서 SQL 쓰기 (sqlite3)';
const SHOP = ['shop_orders', 'shop_members', 'shop_products'];
const DB = `import sqlite3\n\n# 연습용 DB 준비 (이미 되어 있어요)\ncon = sqlite3.connect(':memory:')\nshop_orders.to_sql('orders', con, index=False)\nshop_members.to_sql('members', con, index=False)\nshop_products.to_sql('products', con, index=False)\n`;
const SI = '<p class="muted">DB 연결 <code>con</code> 에 표 3개가 들어 있어요: <code>orders(order_id, cust_id, product_id, qty, order_date)</code>, <code>members(cust_id, name, city, grade)</code>, <code>products(product_id, product_name, category, price)</code>. 회사에서는 <code>con</code> 자리에 회사 DB 연결이 들어가고 나머지는 똑같아요.</p>';
const sq = (l, ti, d, c, h) => t(Q, l, ti, d, c, h, { pre: DB, datasets: SHOP, intro: SI });
const SQL = [
  sq(1, 'SQL 결과를 표로 받기 (read_sql)', '<p>SQL 로 <b>서울 회원</b>의 <code>cust_id</code>, <code>name</code> 을 <code>cust_id</code> 순으로 조회해 <code>result</code> 에 담으세요.</p>',
    `result = pd.read_sql("SELECT cust_id, name FROM members WHERE city = '서울' ORDER BY cust_id", con)`,
    '<p><code>pd.read_sql("SELECT ...", con)</code> 은 조회 결과를 바로 DataFrame 으로 줘요. SQL 은 큰따옴표로 감싸고, 안쪽 글자는 작은따옴표로 써요.</p>'),
  sq(2, '변수 값을 안전하게 넣기 (params)', '<p>변수 <code>city = "부산"</code> 을 만들고, 그 값을 SQL 에 넣어 해당 도시 회원의 <code>name</code>, <code>grade</code> 를 이름 순으로 담으세요. 글자를 이어 붙이지 말고 <b>물음표(?) 자리와 <code>params</code></b> 를 쓰세요.</p>',
    `city = "부산"\nresult = pd.read_sql("SELECT name, grade FROM members WHERE city = ? ORDER BY name", con, params=(city,))`,
    '<p><code>WHERE city = ?</code> + <code>params=(city,)</code>. f-string 으로 붙이면 따옴표 오류나 SQL 주입 사고가 나요.</p>'),
  sq(2, '조인·집계는 SQL 에 맡기기', '<p>카테고리별 매출(<code>qty × price</code> 합) <code>sales</code> 를 SQL 로 구해 <code>category</code>, <code>sales</code> 를 매출 많은 순으로 담으세요.</p>',
    `sql = """\nSELECT p.category, SUM(o.qty * p.price) AS sales\nFROM orders o\nJOIN products p ON o.product_id = p.product_id\nGROUP BY p.category\nORDER BY sales DESC\n"""\nresult = pd.read_sql(sql, con)`,
    '<p>긴 SQL 은 <code>"""</code> 세 개로 여러 줄에 써요. 큰 데이터는 DB 에서 줄여서 가져오는 게 빨라요.</p>'),
  sq(2, '표를 DB 에 저장하고 다시 읽기 (to_sql)', '<p>주문을 <code>product_id</code> 별 수량 합계 <code>total_qty</code> 로 pandas 에서 요약한 뒤, DB 에 <code>product_summary</code> 라는 표로 저장하세요(행 번호 제외). 그리고 SQL 로 <b>합계 15개 이상</b>인 행을 <code>product_id</code> 순으로 읽어 담으세요.</p>',
    `summary = shop_orders.groupby('product_id', as_index=False)['qty'].sum().rename(columns={'qty': 'total_qty'})\nsummary.to_sql('product_summary', con, index=False, if_exists='replace')\nresult = pd.read_sql("SELECT * FROM product_summary WHERE total_qty >= 15 ORDER BY product_id", con)`,
    '<p><code>표.to_sql("이름", con, index=False, if_exists="replace")</code></p>'),
  sq(3, 'SQL 로 줄이고 pandas 로 마무리', '<p>SQL 로 <b>월별 매출</b>을 구하고(<code>substr(order_date, 1, 7)</code>), pandas 로 <b>전월 대비 증감률</b> <code>growth</code>(%, 소수 첫째 자리)를 붙여 <code>month</code>, <code>sales</code>, <code>growth</code> 를 월 순으로 담으세요. 첫 달은 빈 값이에요.</p>',
    `result = pd.read_sql("""\nSELECT substr(o.order_date, 1, 7) AS month, SUM(o.qty * p.price) AS sales\nFROM orders o JOIN products p ON o.product_id = p.product_id\nGROUP BY month ORDER BY month\n""", con)\nresult['growth'] = (result['sales'].pct_change() * 100).round(1)`,
    '<p><code>pct_change()</code> 는 (이번 − 이전) ÷ 이전이에요.</p>'),
  sq(3, '회원별 가장 최근 주문 (윈도우 함수)', '<p>회원별로 <b>가장 최근 주문 1건</b>을 뽑아 <code>cust_id</code>, <code>order_id</code>, <code>order_date</code> 를 <code>cust_id</code> 순으로 담으세요. SQL 의 <code>ROW_NUMBER()</code> 를 써 보세요. (비회원 주문 포함)</p>',
    `result = pd.read_sql("""\nSELECT cust_id, order_id, order_date FROM (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY cust_id ORDER BY order_date DESC) AS rn\n  FROM orders\n) WHERE rn = 1\nORDER BY cust_id\n""", con)`,
    '<p>회원마다 날짜 내림차순 번호를 매기고 1번만 남겨요. pandas 로는 <code>sort_values</code> → <code>drop_duplicates</code> 와 같아요.</p>'),
  sq(3, 'SQL 결과와 pandas 결과 맞춰 보기', '<p>같은 숫자를 두 방법으로 구해 검산하는 연습이에요. 회원 등급별 주문 수를 <b>SQL</b> 로 구한 <code>n_sql</code>, <b>pandas</b> 로 구한 <code>n_pandas</code>, 둘이 같은지 <code>same</code>(True/False)을 <code>grade</code> 순으로 담으세요. (회원 주문만)</p>',
    `a = pd.read_sql("""\nSELECT m.grade, COUNT(*) AS n_sql\nFROM orders o JOIN members m ON o.cust_id = m.cust_id\nGROUP BY m.grade\n""", con)\nb = shop_orders.merge(shop_members, on='cust_id').groupby('grade', as_index=False)['order_id'].count().rename(columns={'order_id': 'n_pandas'})\nresult = a.merge(b, on='grade').sort_values('grade')\nresult['same'] = result['n_sql'] == result['n_pandas']`,
    '<p>두 표를 만들고 <code>merge(on="grade")</code> 로 나란히 놓은 뒤 비교해요.</p>'),
];

// ================= 4단계: JSON·HTML·로그 =================
const J = 'JSON·HTML·로그 다루기';
const JS1 = `import json\n\ntext = '[{"id": 1, "name": "펜", "price": 1000}, {"id": 2, "name": "노트", "price": 3000}]'\n`;
const JS2 = `data = [\n    {"id": 1, "user": {"name": "김하나", "city": "서울"}, "total": 12000},\n    {"id": 2, "user": {"name": "이두리", "city": "부산"}, "total": 8000},\n]\n`;
const JS3 = `data = [\n    {"order_id": 1, "city": "서울", "items": [{"name": "펜", "qty": 2}, {"name": "노트", "qty": 1}]},\n    {"order_id": 2, "city": "부산", "items": [{"name": "펜", "qty": 5}]},\n]\n`;
const LOG = `import re\n\nlogs = [\n    "2024-03-01 09:12:01 INFO login user=101",\n    "2024-03-01 09:15:44 ERROR payment user=102 code=500",\n    "2024-03-01 10:02:10 ERROR login user=101 code=403",\n    "2024-03-01 10:30:00 INFO logout user=102",\n]\n`;
const HTML1 = `from bs4 import BeautifulSoup\n\nhtml = """\n<ul>\n  <li class="item"><span class="name">텀블러</span><span class="price">12,000원</span></li>\n  <li class="item"><span class="name">머그컵</span><span class="price">8,000원</span></li>\n  <li class="ad">광고입니다</li>\n</ul>\n"""\n`;
const HTML2 = `from bs4 import BeautifulSoup\n\nhtml = """\n<table>\n  <tr><th>지역</th><th>인구</th></tr>\n  <tr><td>서울</td><td>940</td></tr>\n  <tr><td>부산</td><td>330</td></tr>\n</table>\n"""\n`;
const j = (l, ti, d, p, c, h, packages = []) => t(J, l, ti, d + '<p class="muted">재료는 처음 코드에 이미 적혀 있어요.</p>', c, h, { pre: p, packages });
const JSN = [
  j(1, '개수 세기 (Counter)', '<p>이벤트 목록 <code>events</code> 에서 종류별 횟수를 <code>event</code>, <code>n</code> 으로 많은 순(같으면 이름 순)으로 담으세요.</p>',
    `from collections import Counter\n\nevents = ['view', 'cart', 'view', 'buy', 'view', 'cart']\n`,
    `cnt = Counter(events)\nresult = pd.DataFrame(sorted(cnt.items(), key=lambda x: (-x[1], x[0])), columns=['event', 'n'])`,
    '<p><code>Counter(목록)</code> 은 {값: 횟수} 사전이에요. <code>.items()</code> 로 (값, 횟수) 짝을 꺼내요.</p>'),
  j(1, 'JSON 글자를 표로', '<p>API 가 준 JSON 글자 <code>text</code> 를 파이썬 목록으로 바꾸고 표로 담으세요.</p>', JS1, `data = json.loads(text)\nresult = pd.DataFrame(data)`, '<p><code>json.loads(글자)</code> → 목록/사전 → <code>pd.DataFrame</code></p>'),
  j(2, '중첩된 JSON 펼치기 (json_normalize)', '<p>사전 안에 사전(<code>user</code>)이 들어 있어요. 한 줄로 펼쳐 <code>id</code>, <code>name</code>, <code>city</code>, <code>total</code> 열로 담으세요.</p>', JS2,
    `df = pd.json_normalize(data)\nresult = df.rename(columns={'user.name': 'name', 'user.city': 'city'})[['id', 'name', 'city', 'total']]`, '<p><code>pd.json_normalize(data)</code> 는 안쪽 값을 <code>user.name</code> 같은 열로 펴요.</p>'),
  j(2, '기간 계산하기 (datetime)', '<p>각 프로젝트의 소요일 <code>days</code>(끝 − 시작)와 <b>오늘을 <code>2024-06-30</code></b> 로 볼 때 끝난 지 며칠인지 <code>ago</code> 를 구해 <code>name</code>, <code>days</code>, <code>ago</code> 로 담으세요.</p>',
    `from datetime import datetime\n\nprojects = [('A', '2024-01-10', '2024-02-29'), ('B', '2024-03-01', '2024-06-15')]\n`,
    `today = datetime(2024, 6, 30)\nrows = []\nfor name, start, end in projects:\n    s = datetime.strptime(start, '%Y-%m-%d')\n    e = datetime.strptime(end, '%Y-%m-%d')\n    rows.append({'name': name, 'days': (e - s).days, 'ago': (today - e).days})\nresult = pd.DataFrame(rows)`,
    '<p><code>datetime.strptime(글자, "%Y-%m-%d")</code> 로 바꾸면 뺄셈이 되고, <code>.days</code> 로 일수를 꺼내요.</p>'),
  j(3, '목록이 들어 있는 JSON 펼치기', '<p>주문마다 상품 목록(<code>items</code>)이 들어 있어요. <b>상품 한 개가 한 행</b>이 되게 펼쳐 <code>order_id</code>, <code>city</code>, <code>name</code>, <code>qty</code> 순서로 담으세요.</p>', JS3,
    `df = pd.json_normalize(data, record_path='items', meta=['order_id', 'city'])\nresult = df[['order_id', 'city', 'name', 'qty']]`, '<p><code>record_path="items"</code> 는 펼칠 목록, <code>meta=[...]</code> 는 행마다 따라붙일 바깥 값이에요.</p>'),
  j(3, '로그에서 필요한 값 뽑기 (re)', '<p><code>ERROR</code> 로그에서 시각(시:분:초) <code>time</code>, 동작 <code>action</code>, 코드 <code>code</code>(숫자)를 뽑아 순서대로 담으세요.</p>', LOG,
    `pat = r'(\\d{2}:\\d{2}:\\d{2}) ERROR (\\w+) .*code=(\\d+)'\nrows = [m.groups() for m in (re.search(pat, s) for s in logs) if m]\nresult = pd.DataFrame(rows, columns=['time', 'action', 'code'])\nresult['code'] = result['code'].astype(int)`,
    '<p>뽑을 곳을 괄호 <code>( )</code> 로 묶고 <code>re.search(패턴, 글자).groups()</code>. 못 찾으면 <code>None</code> 이라 <code>if m</code> 이 필요해요.</p>'),
  j(3, '웹 페이지에서 상품 뽑기 (BeautifulSoup)', '<p>HTML 에서 <code>class="item"</code> 인 상품의 <code>name</code> 과 숫자로 바꾼 <code>price</code> 를 담으세요. 광고는 빼요.</p><p class="muted">실제 사이트에서 수집할 때는 이용약관과 robots.txt 를 먼저 확인해요.</p>', HTML1,
    `soup = BeautifulSoup(html, 'html.parser')\nrows = []\nfor li in soup.select('li.item'):\n    rows.append({'name': li.select_one('.name').text, 'price': int(li.select_one('.price').text.replace(',', '').replace('원', ''))})\nresult = pd.DataFrame(rows)`,
    '<p><code>soup.select("li.item")</code> 로 모두 찾고, 안에서 <code>select_one(".name").text</code></p>', ['beautifulsoup4']),
  j(3, 'HTML 표를 DataFrame 으로', '<p><code>&lt;table&gt;</code> 의 첫 줄(<code>th</code>)은 열 이름, 나머지(<code>td</code>)는 데이터예요. 표로 바꾸고 <code>인구</code> 는 숫자로 담으세요.</p>', HTML2,
    `soup = BeautifulSoup(html, 'html.parser')\nheader = [th.text for th in soup.select('th')]\nrows = [[td.text for td in tr.select('td')] for tr in soup.select('tr')[1:]]\nresult = pd.DataFrame(rows, columns=header)\nresult['인구'] = result['인구'].astype(int)`,
    '<p><code>tr</code> 을 돌면서 <code>td</code> 글자를 모아요. 첫 <code>tr</code> 은 제목이라 <code>[1:]</code>.</p>', ['beautifulsoup4']),
];

// ================= 5단계: seaborn =================
const S = 'seaborn으로 탐색하기';
const sn = (l, ti, d, c, h, o = {}) => g(S, l, ti, d, c, h, { datasets: ['churn_customers'], intro: CH, ...o });
const SNS = [
  sn(1, '항목별 개수: countplot', '<p>요금제(<code>plan</code>)별 고객 수를 <code>basic, standard, premium</code> 순서로 그리세요.</p>', `sns.countplot(data=churn_customers, x='plan', order=['basic', 'standard', 'premium'])`, '<p><code>sns.countplot(data=표, x="열", order=[순서])</code> 는 개수를 직접 세어 줘요.</p>'),
  sn(2, '그룹별 평균: barplot', '<p>요금제별 <b>이탈률</b>(<code>churned</code> 의 평균)을 <code>basic, standard, premium</code> 순서의 막대로 그리세요. 오차 막대는 끄세요(<code>errorbar=None</code>).</p>', `sns.barplot(data=churn_customers, x='plan', y='churned', order=['basic', 'standard', 'premium'], errorbar=None)`, '<p><code>barplot</code> 의 기본 계산은 평균이에요. 0/1 의 평균 = 비율.</p>'),
  sn(2, '분포 보기: histplot', '<p>이용 개월(<code>tenure_months</code>)의 분포를 <b>0~50, 10 간격</b>으로 그리세요. (<code>bins=range(0, 51, 10)</code>)</p>', `sns.histplot(data=churn_customers, x='tenure_months', bins=range(0, 51, 10))`, '<p><code>sns.histplot(data=, x=, bins=)</code></p>'),
  sn(2, '그룹 분포 비교: boxplot', '<p>이탈 여부(<code>churned</code>)별 월 방문 수(<code>app_visits</code>)를 상자그림으로 비교하세요.</p>', `sns.boxplot(data=churn_customers, x='churned', y='app_visits')`, '<p>두 상자의 가운데 선(중앙값) 높이를 비교해 봐요.</p>'),
  sn(3, '색으로 한 번 더 나누기: hue', '<p>도시(<code>서울, 부산, 대구, 인천</code> 순)별 이탈률을 <b>요금제 색</b>(<code>hue</code>, <code>basic, standard, premium</code> 순)으로 나눠 막대로 그리세요. 오차 막대는 끄세요.</p>', `sns.barplot(data=churn_customers, x='city', y='churned', hue='plan',\n            order=['서울', '부산', '대구', '인천'], hue_order=['basic', 'standard', 'premium'], errorbar=None)`, '<p><code>hue="plan"</code>, <code>hue_order=[...]</code>. 잘게 나눌수록 한 칸의 인원이 줄어 믿기 어려워지는 점도 기억해요.</p>'),
  sn(3, '상관관계 한눈에: heatmap', '<p><code>age, tenure_months, app_visits, churned</code> 네 열의 상관계수를 <b>소수 둘째 자리로 반올림</b>해 히트맵으로 그리세요. 칸에 숫자도 표시하세요(<code>annot=True</code>).</p>', `corr = churn_customers[['age', 'tenure_months', 'app_visits', 'churned']].corr().round(2)\nsns.heatmap(corr, annot=True)`, '<p><code>표.corr().round(2)</code> → <code>sns.heatmap(…, annot=True)</code></p>'),
];

// ================= 5단계: EDA 프로젝트 =================
const E = 'EDA 프로젝트: 이탈 고객 들여다보기';
const e = (l, ti, d, c, h) => t(E, l, ti, d, c, h, { datasets: ['churn_customers'], intro: CH });
const EDA = [
  e(1, '① 데이터 건강검진', '<p><b>상황:</b> "왜 고객이 떠나나요?"라는 질문을 받았어요. 분석 전에 표부터 점검해요. 열마다 자료형 대신 <b>결측 수</b> <code>n_missing</code> 와 <b>서로 다른 값의 수</b> <code>n_unique</code> 를 구해 <code>column</code>, <code>n_missing</code>, <code>n_unique</code> 로 원래 열 순서대로 담으세요.</p>',
    `result = pd.DataFrame({'column': churn_customers.columns,\n                       'n_missing': churn_customers.isna().sum().values,\n                       'n_unique': churn_customers.nunique().values})`, '<p><code>isna().sum()</code>, <code>nunique()</code> 를 새 표에 나란히 담아요.</p>'),
  e(2, '② 이탈률 기준선', '<p>전체 고객 수 <code>n</code>, 이탈 수 <code>n_churn</code>, 이탈률 <code>rate</code>(%, 소수 첫째 자리)를 한 행으로 담으세요. 앞으로 모든 비교의 <b>기준선</b>이 돼요.</p>',
    `c = churn_customers['churned']\nresult = pd.DataFrame({'n': [len(c)], 'n_churn': [c.sum()], 'rate': [round(c.mean() * 100, 1)]})`, '<p>한 행짜리 표는 값을 <code>[ ]</code> 로 감싸요.</p>'),
  e(2, '③ 요금제별 이탈률', '<p>요금제별 고객 수 <code>n</code> 과 이탈률 <code>rate</code>(%, 소수 첫째 자리)를 이탈률 높은 순으로 담으세요. 비율에는 항상 <b>인원 수</b>를 같이 적어요.</p>',
    `result = churn_customers.groupby('plan', as_index=False).agg(n=('churned', 'size'), rate=('churned', 'mean'))\nresult['rate'] = (result['rate'] * 100).round(1)\nresult = result.sort_values('rate', ascending=False)`, '<p><code>agg(n=("churned","size"), rate=("churned","mean"))</code></p>'),
  e(3, '④ 이용 기간 구간별 이탈률', '<p>이용 개월을 <code>1~3</code>, <code>4~12</code>, <code>13~48</code> 세 구간(<code>band</code>, 이름은 <code>초기, 중기, 장기</code>)으로 나눠 고객 수 <code>n</code> 과 이탈률 <code>rate</code>(%, 소수 첫째 자리)를 초기 → 장기 순으로 담으세요.</p>',
    `df = churn_customers.copy()\ndf['band'] = pd.cut(df['tenure_months'], bins=[0, 3, 12, 48], labels=['초기', '중기', '장기'])\nresult = df.groupby('band', observed=True).agg(n=('churned', 'size'), rate=('churned', 'mean')).reset_index()\nresult['rate'] = (result['rate'] * 100).round(1)`, '<p><code>pd.cut(열, bins=[0, 3, 12, 48], labels=[...])</code> — 오른쪽 끝을 포함해요.</p>'),
  e(3, '⑤ 떠난 고객 vs 남은 고객', '<p>이탈 여부(<code>churned</code>)별로 <code>age, tenure_months, app_visits</code> 의 평균(소수 첫째 자리)을 담으세요. 차이가 큰 열이 이탈의 단서예요.</p>',
    `result = churn_customers.groupby('churned', as_index=False)[['age', 'tenure_months', 'app_visits']].mean().round(1)`, '<p>열 여러 개를 고를 때는 대괄호 두 겹. 평균은 결측을 자동으로 빼고 계산해요.</p>'),
];

// ================= 7단계: statsmodels =================
const M = 'statsmodels로 회귀분석';
const SM = 'import statsmodels.formula.api as smf\n\ndf = churn_customers.dropna().reset_index(drop=True)   # 결측 있는 행 제외\n';
const sm = (l, ti, d, c, h, o = {}) => t(M, l, ti, d + '<p class="muted"><code>df</code>(결측 있는 행을 뺀 고객 표)가 준비되어 있어요.</p>', c, h, { pre: SM, datasets: ['churn_customers'], packages: ['statsmodels', 'scipy'], intro: CH, ...o });
const STM = [
  sm(2, '식으로 쓰는 회귀 (ols)', '<p><code>app_visits</code> 를 <code>age</code> 와 <code>tenure_months</code> 로 설명하는 회귀를 맞추고, 계수를 <code>term</code>, <code>coef</code>(소수 셋째 자리)로 담으세요. (절편 <code>Intercept</code> 부터)</p>',
    `model = smf.ols('app_visits ~ age + tenure_months', data=df).fit()\nresult = model.params.round(3).rename_axis('term').reset_index(name='coef')`, '<p><code>smf.ols("결과 ~ 원인1 + 원인2", data=df).fit()</code> — R 의 <code>lm()</code> 과 같은 식이에요. 계수는 <code>model.params</code>.</p>'),
  sm(2, '회귀표 읽기: p값과 신뢰구간', '<p>같은 회귀에서 <code>term</code>, <code>coef</code>, <code>p</code>(p값), <code>low</code>, <code>high</code>(95% 신뢰구간)를 모두 소수 셋째 자리로 담으세요.</p>',
    `model = smf.ols('app_visits ~ age + tenure_months', data=df).fit()\nci = model.conf_int()\nresult = pd.DataFrame({'term': model.params.index, 'coef': model.params.values, 'p': model.pvalues.values,\n                       'low': ci[0].values, 'high': ci[1].values}).round(3)`, '<p><code>model.pvalues</code>, <code>model.conf_int()</code>(열 이름이 0, 1). 전체 표는 <code>print(model.summary())</code>. 신뢰구간이 0을 포함하면 영향이 있다고 말하기 어려워요.</p>'),
  sm(3, '범주형 변수 넣기: C()', '<p><code>monthly_fee</code> 를 요금제 <code>C(plan)</code> 으로 설명하는 회귀를 맞추고 계수를 <code>term</code>, <code>coef</code>(정수로 반올림)로 담으세요. 기준이 되는 요금제는 <code>basic</code> 이에요.</p>',
    `model = smf.ols('monthly_fee ~ C(plan)', data=df).fit()\nresult = model.params.round(0).astype(int).rename_axis('term').reset_index(name='coef')`, '<p><code>C(plan)</code> 은 글자 열을 더미변수로 바꿔 줘요. 계수 = 기준(basic, 절편) 보다 얼마나 비싼지.</p>'),
  sm(3, '모형 비교: 수정 R² 와 AIC', '<p>모형 두 개 <code>app_visits ~ age</code> 와 <code>app_visits ~ age + tenure_months + C(plan)</code> 을 맞추고 <code>model</code>(<code>작은 모형, 큰 모형</code>), <code>adj_r2</code>(소수 넷째 자리), <code>aic</code>(소수 첫째 자리)를 담으세요.</p>',
    `m1 = smf.ols('app_visits ~ age', data=df).fit()\nm2 = smf.ols('app_visits ~ age + tenure_months + C(plan)', data=df).fit()\nresult = pd.DataFrame({'model': ['작은 모형', '큰 모형'],\n                       'adj_r2': [round(m1.rsquared_adj, 4), round(m2.rsquared_adj, 4)],\n                       'aic': [round(m1.aic, 1), round(m2.aic, 1)]})`, '<p><code>rsquared_adj</code> 는 클수록, <code>aic</code> 는 작을수록 좋아요. 변수를 늘린다고 늘 좋아지지는 않아요.</p>'),
  sm(4, '로지스틱 회귀와 오즈비', '<p>이탈(<code>churned</code>)을 <code>tenure_months</code> 와 <code>app_visits</code> 로 설명하는 <b>로지스틱 회귀</b>를 맞추고 <code>term</code>, 오즈비 <code>odds_ratio</code>(계수의 지수, 소수 셋째 자리), <code>p</code>(소수 넷째 자리)를 담으세요.</p>',
    `model = smf.logit('churned ~ tenure_months + app_visits', data=df).fit(disp=0)\nresult = pd.DataFrame({'term': model.params.index,\n                       'odds_ratio': np.exp(model.params).round(3).values,\n                       'p': model.pvalues.round(4).values})`, '<p>결과가 0/1 이면 <code>smf.logit</code>. <code>np.exp(계수)</code> 가 1보다 작으면 그 값이 커질수록 이탈 가능성이 줄어요. <code>disp=0</code> 은 안내문 끄기.</p>'),
];

// ================= 7단계: A/B 테스트 =================
const A = 'A/B 테스트';
const ab = (l, ti, d, c, h, o = {}) => t(A, l, ti, d, c, h, { datasets: ['ab_test'], intro: AB, packages: ['statsmodels', 'scipy'], ...o });
const ABT = [
  ab(1, '① 그룹별 전환율 요약', '<p>그룹별 인원 <code>n</code>, 구매자 수 <code>buyers</code>, 전환율 <code>rate</code>(%, 소수 둘째 자리)를 <code>grp</code> 순으로 담으세요.</p>',
    `result = ab_test.groupby('grp', as_index=False).agg(n=('converted', 'size'), buyers=('converted', 'sum'), rate=('converted', 'mean'))\nresult['rate'] = (result['rate'] * 100).round(2)`, '<p>0/1 열의 합 = 구매자 수, 평균 = 전환율</p>'),
  ab(2, '② 실험이 제대로 나뉘었나 (SRM 점검)', '<p>50:50 으로 나누려던 실험이에요. 실제 인원이 우연히 벌어질 만한 수준인지 <b>카이제곱 적합도 검정</b>으로 확인해 <code>n_a</code>, <code>n_b</code>, <code>p</code>(소수 셋째 자리), <code>ok</code>(p ≥ 0.01 이면 True)를 한 행으로 담으세요.</p>',
    `n_a = (ab_test['grp'] == 'A').sum()\nn_b = (ab_test['grp'] == 'B').sum()\np = stats.chisquare([n_a, n_b]).pvalue\nresult = pd.DataFrame({'n_a': [n_a], 'n_b': [n_b], 'p': [round(p, 3)], 'ok': [p >= 0.01]})`, '<p><code>stats.chisquare([n_a, n_b])</code> 는 "똑같이 나뉘었다"를 가정해요. 여기서 걸리면 결과를 보기 전에 실험 장치부터 고쳐요.</p>', { pre: 'from scipy import stats\n' }),
  ab(3, '③ 전환율 차이 검정 (z-검정)', '<p>두 그룹의 전환율이 다른지 <code>proportions_ztest</code> 로 검정해 <code>diff</code>(B − A, %p, 소수 둘째 자리), <code>z</code>(소수 셋째 자리), <code>p</code>(소수 넷째 자리)를 한 행으로 담으세요. <b>B 를 먼저</b> 넣어요.</p>',
    `s = ab_test.groupby('grp')['converted'].agg(['sum', 'size'])\nz, p = proportions_ztest([s.loc['B', 'sum'], s.loc['A', 'sum']], [s.loc['B', 'size'], s.loc['A', 'size']])\ndiff = s.loc['B', 'sum'] / s.loc['B', 'size'] - s.loc['A', 'sum'] / s.loc['A', 'size']\nresult = pd.DataFrame({'diff': [round(diff * 100, 2)], 'z': [round(z, 3)], 'p': [round(p, 4)]})`, '<p><code>proportions_ztest([구매자B, 구매자A], [인원B, 인원A])</code></p>', { pre: 'from statsmodels.stats.proportion import proportions_ztest\n' }),
  ab(3, '④ 차이의 95% 신뢰구간', '<p>전환율 차이(B − A)의 95% 신뢰구간을 공식으로 구해 <code>diff</code>, <code>low</code>, <code>high</code>(모두 %p, 소수 둘째 자리)를 한 행으로 담으세요.</p><pre class="out">표준오차 = √( pA(1−pA)/nA + pB(1−pB)/nB ),  차이 ± 1.96 × 표준오차</pre>',
    `r = ab_test.groupby('grp')['converted'].agg(['mean', 'size'])\npa, na = r.loc['A', 'mean'], r.loc['A', 'size']\npb, nb = r.loc['B', 'mean'], r.loc['B', 'size']\nse = np.sqrt(pa * (1 - pa) / na + pb * (1 - pb) / nb)\ndiff = pb - pa\nresult = pd.DataFrame({'diff': [diff * 100], 'low': [(diff - 1.96 * se) * 100], 'high': [(diff + 1.96 * se) * 100]}).round(2)`, '<p>"유의하다"만 말하지 말고 <b>얼마나</b> 좋아졌는지 범위로 말하는 게 실무 보고 방식이에요.</p>'),
  ab(3, '⑤ 기기별로도 같은 결과인가', '<p>기기(<code>device</code>)별로 A 전환율 <code>A</code>, B 전환율 <code>B</code>(%, 소수 둘째 자리)와 차이 <code>diff</code>(B − A, 소수 둘째 자리)를 <code>device</code> 순으로 담으세요. 반올림은 맨 마지막에 해요.</p>',
    `result = ab_test.pivot_table(index='device', columns='grp', values='converted', aggfunc='mean') * 100\nresult['diff'] = result['B'] - result['A']\nresult = result.round(2).reset_index()`, '<p><code>pivot_table(index="device", columns="grp", values="converted", aggfunc="mean")</code>. 조각낼수록 인원이 줄어 차이가 우연히 커 보일 수 있으니, 여기서 나온 차이는 결론이 아니라 다음 실험의 가설로 써요.</p>'),
  ab(4, '⑥ 다음 실험에 필요한 인원', '<p>전환율이 <b>10% → 12%</b> 로 오르는 것을 잡아내려면 그룹당 몇 명이 필요할까요? 유의수준 0.05, 검정력 0.8 로 계산해 <code>effect</code>(효과크기, 소수 넷째 자리), <code>n_per_group</code>(올림한 정수)을 한 행으로 담으세요.</p>',
    `effect = proportion_effectsize(0.12, 0.10)\nn = NormalIndPower().solve_power(effect_size=effect, alpha=0.05, power=0.8)\nresult = pd.DataFrame({'effect': [round(effect, 4)], 'n_per_group': [int(np.ceil(n))]})`, '<p><code>proportion_effectsize(0.12, 0.10)</code> → <code>NormalIndPower().solve_power(effect_size=, alpha=, power=)</code>. 인원은 실험 <b>전에</b> 정해요.</p>', { pre: 'from statsmodels.stats.proportion import proportion_effectsize\nfrom statsmodels.stats.power import NormalIndPower\n', datasets: [], intro: '' }),
];

// ================= 8단계: scikit-learn 실전 =================
const K1 = 'scikit-learn 실전 ① 전처리와 파이프라인', K2 = 'scikit-learn 실전 ② 평가와 튜닝';
const SPLIT = `X = churn_customers[['age', 'tenure_months', 'monthly_fee', 'app_visits', 'plan', 'city']]\ny = churn_customers['churned']\n`;
const SPLITDO = `from sklearn.model_selection import train_test_split\n\n${SPLIT}X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)\n`;
const PIPE = `from sklearn.compose import ColumnTransformer\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n`;
const PIPEDO = `num = ['age', 'tenure_months', 'monthly_fee', 'app_visits']\ncat = ['plan', 'city']\nprep = ColumnTransformer([\n    ('num', Pipeline([('fill', SimpleImputer(strategy='median')), ('scale', StandardScaler())]), num),\n    ('cat', OneHotEncoder(handle_unknown='ignore'), cat),\n])\nmodel = Pipeline([('prep', prep), ('clf', LogisticRegression(max_iter=1000))])\n`;
const FITTED = `${PIPE}\n${PIPEDO}model.fit(X_train, y_train)\nproba = model.predict_proba(X_test)[:, 1]   # 이탈할 확률\n`;
const sk = (cat, l, ti, d, c, h, pr) => t(cat, l, ti, d, c, h, { pre: pr, datasets: ['churn_customers'], packages: ['scikit-learn'], intro: CH });
const SPD = '<p class="muted">학습용 <code>X_train, y_train</code> 과 시험용 <code>X_test, y_test</code> 가 이미 나뉘어 있어요.</p>';
const FTD = '<p class="muted">학습된 파이프라인 <code>model</code>, 시험용 <code>X_test, y_test</code>, 이탈 확률 <code>proba</code> 가 준비되어 있어요.</p>';
const SK1 = [
  sk(K1, 2, '이탈 비율이 똑같게 나누기 (stratify)', '<p><code>X</code>, <code>y</code> 를 시험용 25%, <code>random_state=42</code>, <b>이탈 비율을 유지</b>(<code>stratify=y</code>)하며 나누고 <code>part</code>(<code>train, test</code>), <code>n</code>, <code>churn_rate</code>(%, 소수 첫째 자리)를 담으세요.</p>',
    `X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)\nresult = pd.DataFrame({'part': ['train', 'test'], 'n': [len(y_train), len(y_test)],\n                       'churn_rate': [round(y_train.mean() * 100, 1), round(y_test.mean() * 100, 1)]})`, '<p><code>train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)</code></p>', `from sklearn.model_selection import train_test_split\n\n${SPLIT}`),
  sk(K1, 2, '찍기만 해도 몇 점일까? (DummyClassifier)', SPD + '<p>무조건 <b>가장 많은 쪽</b>으로 찍는 모델의 시험 정확도 <code>accuracy</code>(소수 셋째 자리)와, 그 모델이 찾아낸 이탈 고객 비율 <code>recall</code> 을 한 행으로 담으세요. 진짜 모델은 이보다 나아야 의미가 있어요.</p>',
    `base = DummyClassifier(strategy='most_frequent').fit(X_train, y_train)\npred = base.predict(X_test)\nresult = pd.DataFrame({'accuracy': [round(accuracy_score(y_test, pred), 3)], 'recall': [recall_score(y_test, pred)]})`, '<p><code>DummyClassifier(strategy="most_frequent")</code>. 정확도가 그럴듯해도 이탈 고객은 한 명도 못 찾아요.</p>', `from sklearn.dummy import DummyClassifier\nfrom sklearn.metrics import accuracy_score, recall_score\n${SPLITDO}`),
  sk(K1, 2, '빈 값은 학습용 기준으로 채우기 (SimpleImputer)', SPD + '<p><code>age</code> 와 <code>monthly_fee</code> 의 결측을 <b>학습 데이터의 중앙값</b>으로 채워요. <code>X_train</code> 으로 <code>fit</code> 한 뒤, <code>column</code>, 채울 값 <code>fill_value</code>, 채운 뒤 시험 데이터의 결측 수 <code>test_missing</code> 를 담으세요.</p>',
    `cols = ['age', 'monthly_fee']\nimp = SimpleImputer(strategy='median').fit(X_train[cols])\nfilled = imp.transform(X_test[cols])\nresult = pd.DataFrame({'column': cols, 'fill_value': imp.statistics_, 'test_missing': np.isnan(filled).sum(axis=0)})`, '<p><code>SimpleImputer(strategy="median").fit(학습)</code> → <code>.transform(시험)</code>. 시험 데이터까지 보고 중앙값을 정하면 <b>정보 누수</b>예요. 배운 값은 <code>.statistics_</code>.</p>', `from sklearn.impute import SimpleImputer\n${SPLITDO}`),
  sk(K1, 2, '단위가 다른 숫자 맞춰 주기 (StandardScaler)', SPD + '<p><code>tenure_months</code>, <code>app_visits</code> 를 학습 데이터로 <code>fit</code> 한 <code>StandardScaler</code> 로 표준화하고, <b>시험 데이터 첫 3행</b>의 표준화 값을 <code>tenure_z</code>, <code>visits_z</code>(소수 셋째 자리)로 담으세요.</p>',
    `cols = ['tenure_months', 'app_visits']\nscaler = StandardScaler().fit(X_train[cols])\nz = scaler.transform(X_test[cols])\nresult = pd.DataFrame(z[:3], columns=['tenure_z', 'visits_z']).round(3)`, '<p><code>fit</code> 은 학습 데이터만, <code>transform</code> 은 둘 다.</p>', `from sklearn.preprocessing import StandardScaler\n${SPLITDO}`),
  sk(K1, 2, '요금제 이름을 숫자로 바꾸기 (OneHotEncoder)', SPD + '<p><code>plan</code> 을 원-핫 인코딩으로 바꾸고, 만들어진 열 이름 <code>feature</code> 와 학습 데이터에서 1의 개수 <code>n</code> 을 담으세요.</p>',
    `enc = OneHotEncoder(sparse_output=False).fit(X_train[['plan']])\narr = enc.transform(X_train[['plan']])\nresult = pd.DataFrame({'feature': enc.get_feature_names_out(), 'n': arr.sum(axis=0).astype(int)})`, '<p><code>OneHotEncoder(sparse_output=False)</code>, 열 이름은 <code>get_feature_names_out()</code>. 입력은 2차원이라 <code>X_train[["plan"]]</code>.</p>', `from sklearn.preprocessing import OneHotEncoder\n${SPLITDO}`),
  sk(K1, 3, '숫자 열과 글자 열 따로 손질하기 (ColumnTransformer)', SPD + '<p>숫자 열 <code>tenure_months, app_visits</code> 는 표준화(이름 <code>num</code>), 글자 열 <code>plan, city</code> 는 원-핫(이름 <code>cat</code>)으로 처리하는 <code>ColumnTransformer</code> 를 만들어 학습시키고, 만들어진 열 이름을 <code>feature</code> 로 담으세요.</p>',
    `prep = ColumnTransformer([\n    ('num', StandardScaler(), ['tenure_months', 'app_visits']),\n    ('cat', OneHotEncoder(), ['plan', 'city']),\n])\nprep.fit(X_train)\nresult = pd.DataFrame({'feature': prep.get_feature_names_out()})`, '<p><code>ColumnTransformer([("이름", 변환기, [열들]), ...])</code></p>', `from sklearn.compose import ColumnTransformer\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n${SPLITDO}`),
  sk(K1, 4, '손질부터 예측까지 한 번에 잇기 (Pipeline)', SPD + '<p>숫자 열 <code>age, tenure_months, monthly_fee, app_visits</code>: 중앙값 채우기 → 표준화. 글자 열 <code>plan, city</code>: 원-핫(<code>handle_unknown="ignore"</code>). 그 뒤에 <code>LogisticRegression(max_iter=1000)</code> 을 이은 <b>파이프라인</b>을 학습시키고, 학습·시험 정확도를 <code>part</code>(<code>train, test</code>), <code>accuracy</code>(소수 셋째 자리)로 담으세요.</p>',
    `${PIPEDO}model.fit(X_train, y_train)\nresult = pd.DataFrame({'part': ['train', 'test'],\n                       'accuracy': [round(model.score(X_train, y_train), 3), round(model.score(X_test, y_test), 3)]})`, '<p><code>Pipeline([("이름", 단계), ...])</code>. 전처리까지 한 덩어리라 <code>fit</code> 한 번이면 누수 없이 끝나요. 실무 기본형이니 통째로 익혀 두세요. 시험 정확도가 앞의 찍기 모델과 비슷하죠? 그래서 다음 단원에서 정확도 말고 다른 점수를 배워요.</p>', `${PIPE}${SPLITDO}`),
];
const SK2 = [
  sk(K2, 2, '정확도만 보면 안 되는 이유', FTD + '<p>시험 데이터 예측의 정확도·정밀도·재현율·F1 을 <code>metric</code>(<code>accuracy, precision, recall, f1</code>), <code>value</code>(소수 셋째 자리)로 담으세요.</p>',
    `pred = model.predict(X_test)\nresult = pd.DataFrame({'metric': ['accuracy', 'precision', 'recall', 'f1'],\n                       'value': [accuracy_score(y_test, pred), precision_score(y_test, pred), recall_score(y_test, pred), f1_score(y_test, pred)]}).round(3)`, '<p>정밀도 = 이탈이라 한 사람 중 진짜 이탈, 재현율 = 진짜 이탈 중 찾아낸 비율</p>', `from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score\n${SPLITDO}${FITTED}`),
  sk(K2, 3, '몇 %가 넘으면 이탈로 볼까 (threshold)', FTD + '<p>확률이 기준점 이상이면 이탈로 봐요. 기준점 <code>0.3, 0.5, 0.7</code> 각각의 정밀도와 재현율을 <code>threshold</code>, <code>precision</code>, <code>recall</code>(소수 셋째 자리)로 담으세요.</p>',
    `rows = []\nfor th in [0.3, 0.5, 0.7]:\n    pred = (proba >= th).astype(int)\n    rows.append({'threshold': th, 'precision': round(precision_score(y_test, pred), 3), 'recall': round(recall_score(y_test, pred), 3)})\nresult = pd.DataFrame(rows)`, '<p><code>(proba &gt;= th).astype(int)</code>. 이탈 고객을 놓치는 게 더 아까우면 기준점을 낮춰요. 이건 수학이 아니라 <b>비용</b>의 문제예요.</p>', `from sklearn.metrics import precision_score, recall_score\n${SPLITDO}${FITTED}`),
  sk(K2, 3, '기준을 안 정하고 매기는 점수 (ROC AUC)', FTD + '<p>학습·시험 데이터의 ROC AUC 를 <code>part</code>(<code>train, test</code>), <code>auc</code>(소수 셋째 자리)로 담으세요.</p>',
    `result = pd.DataFrame({'part': ['train', 'test'],\n                       'auc': [round(roc_auc_score(y_train, model.predict_proba(X_train)[:, 1]), 3), round(roc_auc_score(y_test, proba), 3)]})`, '<p><code>roc_auc_score(정답, 확률)</code> — 예측(0/1)이 아니라 <b>확률</b>을 넣어요. 0.5 는 찍기, 1 은 완벽.</p>', `from sklearn.metrics import roc_auc_score\n${SPLITDO}${FITTED}`),
  sk(K2, 3, '여러 번 나눠서 공정하게 비교 (교차검증)', SPD + '<p>전처리 <code>prep</code> 은 준비되어 있어요. 모델 세 개를 파이프라인으로 이어 <b>학습 데이터</b>에서 5겹 교차검증 AUC 를 구해 <code>model</code>, <code>auc</code>(평균, 소수 셋째 자리)로 <b>적힌 순서대로</b> 담으세요.</p><pre class="out">로지스틱: LogisticRegression(max_iter=1000)\n트리: DecisionTreeClassifier(random_state=0)\n랜덤포레스트: RandomForestClassifier(n_estimators=50, random_state=0)</pre>',
    `models = {'로지스틱': LogisticRegression(max_iter=1000),\n          '트리': DecisionTreeClassifier(random_state=0),\n          '랜덤포레스트': RandomForestClassifier(n_estimators=50, random_state=0)}\nrows = []\nfor name, clf in models.items():\n    pipe = Pipeline([('prep', prep), ('clf', clf)])\n    score = cross_val_score(pipe, X_train, y_train, cv=5, scoring='roc_auc').mean()\n    rows.append({'model': name, 'auc': round(score, 3)})\nresult = pd.DataFrame(rows)`, '<p><code>cross_val_score(파이프라인, X_train, y_train, cv=5, scoring="roc_auc").mean()</code>. 시험 데이터는 마지막에 한 번만 써요.</p>',
    `from sklearn.ensemble import RandomForestClassifier\nfrom sklearn.model_selection import cross_val_score\nfrom sklearn.tree import DecisionTreeClassifier\n${PIPE}${SPLITDO}\n${PIPEDO.split('model = ')[0]}`),
  sk(K2, 4, '설정값 자동으로 찾기 (GridSearchCV)', SPD + '<p>파이프라인 <code>model</code> 이 준비되어 있어요. <code>clf__C</code> 를 <code>[0.01, 0.1, 1, 10]</code> 으로 바꿔 가며 5겹 교차검증(AUC)으로 고르고, 후보별 <code>C</code>, 평균 점수 <code>auc</code>(소수 셋째 자리)와 고른 값인지 <code>best</code>(True/False)를 담으세요.</p>',
    `gs = GridSearchCV(model, {'clf__C': [0.01, 0.1, 1, 10]}, cv=5, scoring='roc_auc').fit(X_train, y_train)\nresult = pd.DataFrame({'C': [0.01, 0.1, 1, 10], 'auc': gs.cv_results_['mean_test_score'].round(3)})\nresult['best'] = result['C'] == gs.best_params_['clf__C']`, '<p>파이프라인 안의 설정은 <code>단계이름__설정</code>(밑줄 두 개). 결과는 <code>cv_results_["mean_test_score"]</code>, <code>best_params_</code>.</p>', `from sklearn.model_selection import GridSearchCV\n${PIPE}${SPLITDO}\n${PIPEDO}`),
  sk(K2, 4, '어떤 단서가 이탈과 관련 있나 (계수 해석)', FTD + '<p>로지스틱 회귀의 계수를 <code>feature</code>, <code>coef</code>(소수 셋째 자리)로, <b>절댓값이 큰 순서 5개</b>를 담으세요. 양수면 이탈을 높이는 쪽이에요.</p>',
    `names = model.named_steps['prep'].get_feature_names_out()\ncoef = model.named_steps['clf'].coef_[0]\ndf = pd.DataFrame({'feature': names, 'coef': coef.round(3)})\nresult = df.sort_values('coef', key=abs, ascending=False).head(5)`, '<p><code>model.named_steps["단계"]</code> 로 안을 꺼내요. <code>sort_values(key=abs)</code>. 계수는 <b>관련</b>이지 원인의 증거는 아니에요.</p>', `${SPLITDO}${FITTED}`),
];

// ================= 9단계: 종합 프로젝트 =================
const Z = '종합 프로젝트: 고객 이탈 예측';
const CDS = ['churn_customers', 'churn_tickets'];
const BASE = `tk = churn_tickets.groupby('customer_id').size().rename('n_tickets').reset_index()\ndf = churn_customers.merge(tk, on='customer_id', how='left')\ndf['n_tickets'] = df['n_tickets'].fillna(0).astype(int)\ndf['age'] = df['age'].fillna(df['age'].median())\ndf['monthly_fee'] = df['monthly_fee'].fillna(df['plan'].map({'basic': 9900, 'standard': 14900, 'premium': 19900}))\n`;
const DFN = '<p class="muted">앞 단계에서 만든 분석용 표 <code>df</code>(고객 정보 + 문의 수 <code>n_tickets</code>, 결측 처리 완료)가 준비되어 있어요.</p>';
const z = (l, ti, d, c, h, pr, packages = []) => t(Z, l, ti, d, c, h, { pre: pr, datasets: CDS, packages, intro: CT });
const ZPIPE = `from sklearn.compose import ColumnTransformer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.metrics import roc_auc_score\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\n`;
const ZFIT = `num = ['age', 'tenure_months', 'monthly_fee', 'app_visits', 'n_tickets']\ncat = ['plan', 'city']\nX_train, X_test, y_train, y_test = train_test_split(df[num + cat], df['churned'], test_size=0.25, random_state=42, stratify=df['churned'])\nmodel = Pipeline([\n    ('prep', ColumnTransformer([('num', StandardScaler(), num), ('cat', OneHotEncoder(handle_unknown='ignore'), cat)])),\n    ('clf', LogisticRegression(max_iter=1000)),\n])\nmodel.fit(X_train, y_train)\n`;
const CAP = [
  z(2, '① SQL 로 문의 수 모으기', '<p><b>과제:</b> "다음 달 떠날 것 같은 고객을 미리 알려 주세요." 먼저 DB 에서 고객별 문의 수 <code>n_tickets</code> 를 가져와요. <b>문의가 없는 고객도 0</b> 으로 나오게 SQL 로 조회해 <code>customer_id</code>, <code>n_tickets</code> 를 문의 많은 순(같으면 번호 순) <b>상위 5명</b>만 담으세요. 표 이름은 <code>customers</code>, <code>tickets</code> 예요.</p>',
    `result = pd.read_sql("""\nSELECT c.customer_id, COUNT(t.ticket_id) AS n_tickets\nFROM customers c LEFT JOIN tickets t ON c.customer_id = t.customer_id\nGROUP BY c.customer_id\nORDER BY n_tickets DESC, c.customer_id\nLIMIT 5\n""", con)`, '<p><code>LEFT JOIN</code> 후 <code>COUNT(t.ticket_id)</code>. <code>COUNT(*)</code> 로 세면 문의 없는 고객이 1로 나와요!</p>',
    `import sqlite3\n\ncon = sqlite3.connect(':memory:')\nchurn_customers.to_sql('customers', con, index=False)\nchurn_tickets.to_sql('tickets', con, index=False)\n`),
  z(3, '② 분석용 표 만들고 검수하기', '<p>고객표에 문의 수를 붙이고(없으면 0), <code>age</code> 결측은 <b>중앙값</b>, <code>monthly_fee</code> 결측은 <b>요금제 가격</b>(basic 9900, standard 14900, premium 19900)으로 채우세요. 검수 결과를 <code>rows</code>(행 수), <code>dup_ids</code>(중복 번호 수), <code>missing</code>(전체 결측 칸 수), <code>total_tickets</code>(문의 합계) 한 행으로 담으세요.</p>',
    `${BASE}result = pd.DataFrame({'rows': [len(df)], 'dup_ids': [df['customer_id'].duplicated().sum()],\n                       'missing': [df.isna().sum().sum()], 'total_tickets': [df['n_tickets'].sum()]})`, '<p>합친 뒤 행 수가 300 그대로인지, 문의 합계가 원본 행 수와 같은지 확인하는 게 검수예요. 요금제 가격은 <code>df["plan"].map({...})</code>.</p>', ''),
  { ...g(Z, 3, '③ 그래프로 가설 세우기', DFN + '<p>문의 수를 <code>0회, 1회, 2회, 3회 이상</code> 으로 묶어 <b>이탈률(%)</b> 막대그래프를 이 순서로 그리세요.</p><p>제목 <code>문의가 많을수록 떠난다</code>, x축 <code>문의 수</code>, y축 <code>이탈률(%)</code>. 제목에는 <b>결론</b>을 적는 게 보고용 그래프의 요령이에요.</p>',
    `band = df['n_tickets'].clip(upper=3).map({0: '0회', 1: '1회', 2: '2회', 3: '3회 이상'})\nrate = df.groupby(band)['churned'].mean() * 100\nplt.bar(rate.index, rate.values)\nplt.title('문의가 많을수록 떠난다')\nplt.xlabel('문의 수')\nplt.ylabel('이탈률(%)')`, '<p><code>clip(upper=3)</code> 은 3보다 큰 값을 3으로 눌러요.</p>', { pre: BASE, datasets: CDS, check: ['title', 'xlabel', 'ylabel'], intro: CT }) },
  z(3, '④ 우연인지 검정하기', DFN + '<p>두 가지를 검정해 <code>test</code>, <code>p</code>(소수 넷째 자리), <code>significant</code>(p &lt; 0.05)를 담으세요.</p><p>1) <code>문의 수</code>: 이탈/유지 고객의 <code>n_tickets</code> 평균 차이 (Welch t-검정, <code>equal_var=False</code>)<br>2) <code>도시</code>: <code>city</code> 와 이탈의 관련 (카이제곱 독립성 검정)</p>',
    `a = df[df['churned'] == 1]['n_tickets']\nb = df[df['churned'] == 0]['n_tickets']\np1 = stats.ttest_ind(a, b, equal_var=False).pvalue\np2 = stats.chi2_contingency(pd.crosstab(df['city'], df['churned'])).pvalue\nresult = pd.DataFrame({'test': ['문의 수', '도시'], 'p': [round(p1, 4), round(p2, 4)], 'significant': [p1 < 0.05, p2 < 0.05]})`, '<p><code>stats.ttest_ind(a, b, equal_var=False)</code>, <code>stats.chi2_contingency(교차표)</code></p>', `from scipy import stats\n\n${BASE}`, ['scipy']),
  z(4, '⑤ 예측 모델 만들기', DFN + '<p>숫자 열 <code>age, tenure_months, monthly_fee, app_visits, n_tickets</code> 는 표준화, 글자 열 <code>plan, city</code> 는 원-핫(<code>handle_unknown="ignore"</code>), 모델은 <code>LogisticRegression(max_iter=1000)</code> 인 파이프라인을 만드세요. 시험용 25%, <code>random_state=42</code>, <code>stratify</code> 로 나누고 시험 AUC 를 <code>auc</code>(소수 셋째 자리) 한 행으로 담으세요.</p>',
    `${ZFIT}auc = roc_auc_score(y_test, model.predict_proba(X_test)[:, 1])\nresult = pd.DataFrame({'auc': [round(auc, 3)]})`, '<p>9단계의 파이프라인 틀을 그대로 가져와 열만 바꿔요. 문의 수를 넣기 전(9단계)의 AUC 와도 비교해 보세요.</p>', `${ZPIPE}\n${BASE}`, ['scikit-learn']),
  z(4, '⑥ 위험 고객 명단 전달하기', DFN + '<p>학습된 <code>model</code> 이 준비되어 있어요. <b>아직 떠나지 않은</b>(<code>churned == 0</code>) 고객의 이탈 확률 <code>risk</code>(%, 소수 첫째 자리)를 구해, 위험한 순 <b>상위 10명</b>의 <code>customer_id</code>, <code>plan</code>, <code>n_tickets</code>, <code>risk</code> 를 담으세요. 마케팅팀이 바로 쓸 수 있는 결과물이에요.</p>',
    `stay = df[df['churned'] == 0].copy()\nstay['risk'] = (model.predict_proba(stay[num + cat])[:, 1] * 100).round(1)\nresult = stay.sort_values(['risk', 'customer_id'], ascending=[False, True]).head(10)[['customer_id', 'plan', 'n_tickets', 'risk']]`, '<p><code>predict_proba(...)[:, 1]</code> 이 이탈 확률이에요. 같은 값이면 <code>customer_id</code> 순으로 정렬해요.</p>', `${ZPIPE}\n${BASE}${ZFIT}`, ['scikit-learn']),
];

// 입문 튜토리얼 바로 다음 단원의 앞쪽(별 2개) 문제: 결과 표 줄은 미리 적어 두고 모델 코드에만 집중하게 한다
const easy = p => {
  if (p.level > 2) return p;
  const tail = p.solution.slice(p.solution.lastIndexOf('\nresult = ') + 1);
  return { ...p, starter: p.starter.replace('# 정답 표를 result 변수에 담아 주세요.\nresult = None\n', `# 여기에 직접 써 보세요. (아래 결과 표에서 쓰는 변수 이름을 맞춰 주세요)\n\n\n# 결과 표는 미리 적어 두었어요.\n${tail}\n`) };
};
export default [...SQL, ...JSN, ...SNS, ...EDA, ...STM, ...ABT, ...SK1.map(easy), ...SK2, ...CAP];
