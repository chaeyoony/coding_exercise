// 실전 데이터 ①~⑩: 수업에서 쓰는 진짜 파일(site/files)을 직접 읽는 것부터 시작하는 프로젝트
import { tutor } from './prac_common.mjs';
export const REAL = {
  load: '실전 데이터 ① 파일 불러오기 (csv·txt·json·엑셀)',
  regex: '실전 데이터 ② 글자 정리하기 (regex_example_df)',
  score: '실전 데이터 ③ 학교 성적 보고서 (class_scores)',
  bike: '실전 데이터 ④ 자전거는 언제 많이 빌릴까 (bike_rental + bike_weather)',
  aws: '실전 데이터 ⑤ 서울과 대구의 여름 (AWS_sample)',
  dia: '실전 데이터 ⑥ 다이아몬드 가격의 수수께끼 (diamonds)',
  iris: '실전 데이터 ⑦ 붓꽃 종류 맞히기 (iris)',
  pima: '실전 데이터 ⑧ 당뇨 위험 찾기 (diabetes)',
  bank: '실전 데이터 ⑨ 누구에게 전화할까 (bank)',
  demand: '실전 데이터 ⑩ 자전거 수요 예측 (bike.json)',
};
const ML = ['pandas', 'numpy', 'scikit-learn'];
const mk = (category, intro, files, packages = ['pandas', 'numpy']) => {
  const t = tutor({ data: {}, packages, ds: null });
  return (level, title, desc, code, hint, extra = {}) => {
    const { files: f = files, ...rest } = extra;
    return { ...t(category, level, title, (intro ? `<p class="muted">${intro}</p>` : '') + desc, code, hint, null), files: f, ...rest };
  };
};
const FREE = '# 여기에 직접 써 보세요\nresult = None\n';
const cols = s => `<p class="muted">열: ${s}</p>`;
const chart = { chart: true, check: ['title', 'xlabel', 'ylabel'], packages: ['pandas', 'numpy', 'matplotlib'] };
const NP = 'import numpy as np\n', PLT = 'import matplotlib.pyplot as plt\n';

// ---------- ① 불러오기 ----------
const L = mk(REAL.load, '분석은 파일을 읽는 것부터 시작해요. <b>먼저 "파일 열어 보기"로 앞부분을 눈으로 보고</b>, 무엇으로 칸이 나뉘는지 확인한 뒤 코드를 쓰세요.', []);
const load = [
  L(1, 'csv 읽기: iris.csv', '<p>칸이 <b>쉼표</b>로 나뉜 가장 흔한 파일이에요. 읽어서 앞 5줄을 보세요.</p>',
    `\ndf = pd.{{read_csv('iris.csv')}}\n\nresult = df.head()`, '<p><code>pd.read_csv("파일 이름")</code>. 내 컴퓨터에서는 코드와 같은 폴더에 있으면 이름만, 다른 곳에 있으면 경로까지 적어요.</p>', { files: ['iris.csv'] }),
  L(1, '쉼표가 아닌 csv: bank.csv', '<p>이름은 csv 인데 칸이 <b>세미콜론(;)</b>으로 나뉘어 있어요. 그냥 읽으면 열이 <b>1개</b>로 뭉쳐요. 두 방법의 열 개수를 비교하세요.</p>',
    `\nwrong = pd.read_csv('bank.csv')\nright = pd.read_csv('bank.csv', {{sep=';'}})\n\nresult = pd.DataFrame({'방법': ['그냥 읽기', '구분자 지정'], '열 개수': [wrong.shape[1], right.{{shape[1]}}]})`, '<p><code>sep=";"</code> 로 나누는 글자를 알려 줘요. 읽은 뒤 <b>열이 1개면</b> 구분자가 다른 거예요.</p>', { files: ['bank.csv'] }),
  L(2, 'txt 도 read_csv 로: AWS_sample.txt', '<p>확장자가 txt 여도 칸이 나뉘어 있으면 똑같이 읽어요. 이 기상 관측 파일은 <b>#</b> 으로 나뉘어 있고, 맨 끝 열 <code>X.</code> 은 모두 <code>=</code> 라서 쓸모가 없어요. 그 열을 버리고 앞 3줄을 보세요.</p>',
    `\naws = pd.read_csv({{'AWS_sample.txt', sep='#'}})\naws = aws.{{drop(columns='X.')}}\n\nresult = aws.head(3)`, '<p><code>pd.read_csv("파일", sep="#")</code> 다음 <code>drop(columns="열")</code>. 탭으로 나뉜 파일은 <code>sep="\\t"</code> 예요.</p>', { files: ['AWS_sample.txt'] }),
  L(1, 'json 읽기: bike.json', '<p>웹에서 받은 자료는 JSON 이 많아요. 이 파일은 <code>[{줄 하나}, {줄 하나}, …]</code> 모양이라 바로 표가 돼요. 행과 열의 개수를 구하세요.</p>',
    `\nbike = pd.{{read_json('bike.json')}}\n\nresult = pd.DataFrame({'행': [bike.shape[0]], '열': [bike.shape[1]]})`, '<p><code>pd.read_json("파일")</code>. 안쪽에 또 묶음이 들어 있는 복잡한 JSON 은 <code>pd.json_normalize</code> 를 써요.</p>', { files: ['bike.json'] }),
  L(1, '엑셀 읽기: iris.xlsx', '<p>엑셀은 <code>read_excel</code> 이에요. <b>Sheet1</b> 시트를 읽어 앞 3줄을 보세요.</p>',
    `\ndf = pd.{{read_excel}}('iris.xlsx', sheet_name={{'Sheet1'}})\n\nresult = df.head(3)`, '<p><code>pd.read_excel("파일", sheet_name="시트 이름")</code>. 시트 이름을 안 적으면 첫 번째 시트예요. 내 컴퓨터에서 오류가 나면 <code>pip install openpyxl</code> 을 해 주세요.</p>', { files: ['iris.xlsx'] }),
  L(2, '같은 자료일까? csv 와 엑셀 비교', '<p>두 파일은 같은 붓꽃 자료인데 열 이름이 <code>Sepal_Length</code> 와 <code>Sepal.Length</code> 로 달라요. 엑셀 쪽 이름의 점(<code>.</code>)을 밑줄(<code>_</code>)로 바꾼 뒤 내용이 같은지 확인하세요.</p>',
    `\na = pd.read_csv({{'iris.csv'}})\nb = pd.read_excel({{'iris.xlsx'}})\n\nbefore = a.equals(b)\nb.columns = b.columns.str.replace({{'.', '_'}}, regex=False)\nafter = a.{{equals(b)}}\n\nresult = pd.DataFrame({'언제': ['이름 바꾸기 전', '바꾼 뒤'], '똑같은가': [before, after]})`, '<p>열 이름에도 <code>.str.replace</code> 를 쓸 수 있어요. <code>표1.equals(표2)</code> 는 이름과 값이 모두 같을 때만 참이에요.</p>', { files: ['iris.csv', 'iris.xlsx'] }),
  L(2, '읽으면서 날짜로 바꾸기: bike.csv', '<p>날짜 열은 그냥 읽으면 글자예요. 읽을 때 <code>parse_dates</code> 를 쓰면 바로 날짜가 돼요. 첫 시각과 마지막 시각을 구하세요.</p>',
    `\nbike = pd.read_csv('bike.csv', {{parse_dates=['datetime']}})\n\nresult = pd.DataFrame({'처음': [bike['datetime'].{{min()}}], '마지막': [bike['datetime'].{{max()}}]})`, '<p><code>parse_dates=["날짜 열"]</code>. 열이 여러 개일 수 있어서 리스트로 적어요.</p>', { files: ['bike.csv'] }),
  L(2, '큰 파일에서 필요한 열만: diamonds.csv', '<p>5만 줄이 넘는 파일이에요. 필요한 열 <code>carat</code>, <code>cut</code>, <code>price</code> 만 읽으면 빠르고 메모리도 아껴요. 앞 3줄을 보세요.</p>',
    `\ndia = pd.read_csv('diamonds.csv', {{usecols=['carat', 'cut', 'price']}})\n\nresult = dia.head(3)`, '<p><code>usecols=[열 이름들]</code>. 어떤 파일인지 맛만 볼 때는 <code>nrows=100</code> 으로 앞부분만 읽어요.</p>', { files: ['diamonds.csv'] }),
  L(3, '혼자서: 받은 파일 점검표', '<p>파일을 받으면 가장 먼저 만드는 표예요. 아래 네 파일을 <b>각각 알맞게</b> 읽고 점검표를 만드세요.</p><ul><li>순서: <code>class_scores.csv</code>, <code>bank.csv</code>, <code>AWS_sample.txt</code>, <code>diabetes.csv</code></li><li>AWS 는 열을 버리지 말고 그대로</li></ul>' + cols('<code>파일</code>, <code>행</code>, <code>열</code>, <code>빈칸</code>(빈 값의 전체 개수), <code>중복</code>(완전히 같은 줄 수)'),
    `\n{{tables = {\n    'class_scores.csv': pd.read_csv('class_scores.csv'),\n    'bank.csv': pd.read_csv('bank.csv', sep=';'),\n    'AWS_sample.txt': pd.read_csv('AWS_sample.txt', sep='#'),\n    'diabetes.csv': pd.read_csv('diabetes.csv'),\n}\nrows = []\nfor name, t in tables.items():\n    rows.append({'파일': name, '행': t.shape[0], '열': t.shape[1], '빈칸': t.isna().sum().sum(), '중복': t.duplicated().sum()})\nresult = pd.DataFrame(rows)||${FREE}}}`, '<p>읽은 표를 딕셔너리에 담고 반복하면 짧아요. 전체 빈칸은 <code>isna().sum().sum()</code>, 중복은 <code>duplicated().sum()</code>. 빈칸이 0이라고 안심하면 안 돼요. <b>0이나 unknown 으로 숨은 빈칸</b>을 뒤에서 만나요.</p>', { files: ['class_scores.csv', 'bank.csv', 'AWS_sample.txt', 'diabetes.csv'] }),
];

// ---------- ② 글자 ----------
const X = mk(REAL.regex, '<code>regex_example_df.csv</code>: 4줄짜리 글자 연습 파일이에요. <code>num</code>(숫자), <code>eng</code>(영어), <code>kor</code>(한글), <code>pun</code>(문장부호). 파일을 열어 눈으로 답을 짐작한 뒤 코드로 확인하세요.', ['regex_example_df.csv']);
const RX = `\ndf = pd.read_csv({{'regex_example_df.csv'}})\n`;
const regex = [
  X(2, '대괄호 안에 있는 글자는 버리기', '<p><code>eng</code> 의 <code>Abc[abc]</code> 에서 <b>대괄호와 그 안</b>을 지워 <code>Abc</code> 로 만들고, 모두 소문자로 바꿔 <code>clean</code> 열에 담으세요.</p>',
    RX + `df['clean'] = df['eng'].str.replace({{r'\\[.*?\\]'}}, '', regex=True).str.{{lower()}}\n\nresult = df[['eng', 'clean']]`, '<p>대괄호는 정규식에서 특별한 뜻이 있어서 <code>\\[</code>, <code>\\]</code> 처럼 앞에 <code>\\</code> 를 붙여요. <code>.*?</code> 는 "가장 짧게 아무 글자나".</p>'),
  X(2, '괄호 속 내용만 꺼내기', '<p><code>pun</code> 에서 소괄호 <code>( )</code> 안의 글자만 꺼내 <code>inside</code> 열에 담으세요. 없으면 빈 값이에요.</p>',
    RX + `df['inside'] = df['pun'].str.{{extract}}(r'\\({{(.*?)}}\\)')\n\nresult = df[['pun', 'inside']]`, '<p><code>str.extract</code> 는 정규식 안의 <b>괄호로 묶은 부분</b>만 꺼내요. <code>\\(</code> 는 진짜 괄호, <code>(.*?)</code> 는 꺼낼 부분이에요.</p>'),
  X(2, 'ㅋㅋ 처럼 자음만 있는 글자 찾기', '<p><code>kor</code> 에 <b>자음이나 모음만 따로 쓴 글자</b>(ㅋ, ㅠ 등)가 있으면 True 인 <code>jamo</code> 열을 만드세요. 후기 글에서 자주 만나요.</p>',
    RX + `df['jamo'] = df['kor'].str.{{contains}}({{'[ㄱ-ㅎㅏ-ㅣ]'}})\n\nresult = df[['kor', 'jamo']]`, '<p>완성된 한글은 <code>[가-힣]</code>, 자음은 <code>[ㄱ-ㅎ]</code>, 모음은 <code>[ㅏ-ㅣ]</code>. 있는지 확인은 <code>str.contains</code>.</p>'),
  X(2, '숫자를 여섯 자리로 맞추기', '<p>상품 번호는 자릿수가 같아야 정렬과 합치기가 편해요. <code>num</code> 을 글자로 바꾸고 앞을 0으로 채워 <b>6자리</b> <code>code</code> 를 만드세요.</p>',
    RX + `df['code'] = df['num'].{{astype(str)}}.str.{{zfill(6)}}\n\nresult = df[['num', 'code']]`, '<p>숫자에는 <code>.str</code> 을 못 써서 <code>astype(str)</code> 먼저. <code>zfill(6)</code> 은 6자리가 되게 앞을 0으로 채워요.</p>'),
  X(3, '혼자서: 네 열을 한 번에 정리', '<p>파일을 읽고 아래 세 열을 가진 표를 만드세요.</p><ul><li><code>eng</code>: 대괄호와 그 안을 지우고 <b>대문자</b>로</li><li><code>kor</code>: 완성된 한글(<code>가-힣</code>)이 <b>아닌</b> 글자는 모두 지우기</li><li><code>pun</code>: 소괄호·대괄호와 <b>그 안의 글자</b>, 마침표를 지우기</li></ul>',
    `\n{{df = pd.read_csv('regex_example_df.csv')\ndf['eng'] = df['eng'].str.replace(r'\\[.*?\\]', '', regex=True).str.upper()\ndf['kor'] = df['kor'].str.replace(r'[^가-힣]', '', regex=True)\ndf['pun'] = df['pun'].str.replace(r'\\(.*?\\)|\\[.*?\\]|\\.', '', regex=True)\nresult = df[['eng', 'kor', 'pun']]||${FREE}}}`, '<p><code>[^가-힣]</code> 의 <code>^</code> 는 "이것이 아닌". 여러 규칙은 <code>|</code> 로 이어요. 첫 줄의 <code>ㅋㅋ</code> 는 완성된 글자가 없어서 빈 글자가 돼요.</p>'),
];

// ---------- ③ 성적 ----------
const C = mk(REAL.score, '<code>class_scores.csv</code>: 학생 600명의 성적. <code>Stu_ID</code>, <code>grade</code>(학년 1~3), <code>class</code>(반 A~E), <code>gender</code>, 과목 5개(<code>Math, English, Science, Marketing, Writing</code>).', ['class_scores.csv']);
const CR = `\ndf = pd.{{read_csv('class_scores.csv')}}\n`;
const SUB = `subjects = ['Math', 'English', 'Science', 'Marketing', 'Writing']\n`;
const score = [
  C(2, '1단계: 읽고 구조 파악하기', '<p>반마다 학생 수가 같은지 확인하세요. 학년과 반별 학생 수를 세어, <b>행은 학년, 열은 반</b>인 표를 만드세요.</p>',
    CR + `\ncount = df.pivot_table(index={{'grade'}}, columns={{'class'}}, values='Stu_ID', aggfunc={{'count'}})\n\nresult = count.reset_index()`, '<p><code>pivot_table</code> 의 <code>aggfunc="count"</code>. 표의 모든 칸이 같으면 빠진 반이 없다는 뜻이에요.</p>'),
  C(2, '2단계: 총점과 평균 만들기', '<p>과목 5개의 <b>총점</b> <code>total</code> 과 <b>평균</b> <code>avg</code> 열을 만들고, 총점이 높은 5명을 보세요(같으면 <code>Stu_ID</code> 작은 순).</p>',
    CR + SUB + `df['total'] = df[subjects].sum({{axis=1}})\ndf['avg'] = df[subjects].{{mean(axis=1)}}\n\nresult = df.sort_values(['total', 'Stu_ID'], ascending=[False, True])[['Stu_ID', 'grade', 'class', 'total', 'avg']].{{head(5)}}`, '<p><code>axis=1</code> 은 <b>가로로</b>(한 학생 안에서) 더하라는 뜻이에요. 안 적으면 세로로 더해 과목별 합이 돼요.</p>'),
  C(3, '3단계: 학년별 과목 평균표', '<p>학년별 과목 평균을 구하되 <b>과목이 행, 학년이 열</b>이 되게 하세요. 소수 첫째 자리로 반올림하고 과목은 원래 순서로 두세요.</p>' + cols('<code>과목</code>, <code>1학년</code>, <code>2학년</code>, <code>3학년</code>'),
    CR + SUB + `\n{{t = df.groupby('grade')[subjects].mean().round(1).T.reset_index()\nt.columns = ['과목', '1학년', '2학년', '3학년']\nresult = t||${FREE}}}`, '<p><code>groupby</code> 결과는 학년이 행이에요. <code>.T</code> 로 행과 열을 뒤집고 <code>reset_index()</code>, 그다음 열 이름을 새로 붙여요.</p>'),
  C(3, '4단계: 반에서 몇 등?', '<p>같은 <b>학년과 반</b> 안에서 총점 순위를 매기고(높은 점수가 1등, 같으면 같은 등수 <code>method="min"</code>), <b>1학년의 반 1등</b>만 반 순서로 보세요.</p>' + cols('<code>class</code>, <code>Stu_ID</code>, <code>total</code>'),
    CR + SUB + `df['total'] = df[subjects].sum(axis=1)\n\n{{df['rank'] = df.groupby(['grade', 'class'])['total'].rank(method='min', ascending=False)\ntop = df[(df['grade'] == 1) & (df['rank'] == 1)]\nresult = top.sort_values(['class', 'Stu_ID'])[['class', 'Stu_ID', 'total']]||${FREE}}}`, '<p><code>groupby([두 열])["total"].rank(...)</code> 로 순위 열을 만든 뒤 두 조건으로 골라요.</p>'),
  C(3, '5단계: 도움이 필요한 학생 찾기', '<p>40점 미만인 과목 수를 <code>low</code> 로 세고, <b>세 과목 이상</b>인 학생이 학년마다 몇 명인지 구하세요.</p>' + cols('<code>grade</code>, <code>학생수</code>'),
    CR + SUB + `\n{{df['low'] = (df[subjects] < 40).sum(axis=1)\nresult = df[df['low'] >= 3].groupby('grade').size().reset_index(name='학생수')||${FREE}}}`, '<p><code>(df[과목들] &lt; 40)</code> 은 칸마다 참/거짓이에요. 가로로 더하면 40점 미만 과목 수가 나와요.</p>'),
  C(3, '6단계: 가장 잘하는 과목', '<p>학생마다 점수가 가장 높은 과목을 <code>best</code> 에 담고, 과목별로 몇 명인지 많은 순서로 세세요. 점수가 같으면 왼쪽 과목으로 해요.</p>' + cols('<code>best</code>, <code>학생수</code>'),
    CR + SUB + `df['best'] = df[subjects].{{idxmax(axis=1)}}\n\nresult = df['best'].{{value_counts()}}.reset_index(name='학생수')`, '<p><code>idxmax(axis=1)</code> 은 가장 큰 값이 있는 <b>열 이름</b>을 돌려줘요. 값 자체는 <code>max(axis=1)</code>.</p>'),
  C(4, '7단계: 이 차이, 말해도 될까?', '<p>"여학생이 과학을 더 잘한다"고 써도 될까요? 과목별로 성별 평균 차이(<code>차이</code> = F − M)와 그 차이를 <b>과목 점수의 표준편차로 나눈 값</b>(<code>효과크기</code>)을 구하세요. 0.2 보다 작으면 아주 작은 차이로 봐요.</p>' + cols('<code>과목</code>, <code>차이</code>(소수 첫째 자리), <code>효과크기</code>(소수 둘째 자리). 과목은 원래 순서'),
    CR + SUB + `\n{{m = df.groupby('gender')[subjects].mean()\ndiff = m.loc['F'] - m.loc['M']\nresult = pd.DataFrame({'과목': subjects, '차이': diff.round(1).values, '효과크기': (diff / df[subjects].std()).round(2).values})||${FREE}}}`, '<p><code>m.loc["F"] - m.loc["M"]</code> 으로 과목별 차이가 한 번에 나와요. 모두 0.2 보다 작으니 "성별로 큰 차이는 보이지 않는다"가 알맞은 결론이에요. 뒤의 통계 단계에서 검정으로도 확인할 수 있어요.</p>'),
];

// ---------- ④ 자전거 ----------
const B = mk(REAL.bike, '자전거 대여 기록과 날씨가 <b>두 파일</b>로 나뉘어 있어요. <code>bike_rental.csv</code>: <code>datetime</code>, <code>casual</code>(비회원), <code>registered</code>(회원), <code>count</code>(합계). <code>bike_weather.csv</code>: <code>date</code>, <code>hour</code>, <code>workingday</code>(근무일 1), <code>weather</code>(1 맑음 ~ 4 악천후), <code>temp</code>(기온) 등.', ['bike_rental.csv', 'bike_weather.csv']);
const BR = `\nrental = pd.read_csv({{'bike_rental.csv', parse_dates=['datetime']}})\nweather = pd.read_csv({{'bike_weather.csv', parse_dates=['date']}})\n`;
const BM = BR + `rental['date'] = rental['datetime'].dt.normalize()   # 시각을 떼고 날짜만\nrental['hour'] = rental['datetime'].dt.hour\ndf = rental.merge(weather, on={{['date', 'hour']}}, how='left')\n`;
const bike = [
  B(2, '1단계: 두 파일의 열쇠 맞추기', '<p>한쪽은 <code>datetime</code> 하나, 다른 쪽은 <code>date</code> 와 <code>hour</code> 두 열이에요. 대여 표에서 날짜와 시를 꺼내 <b>열쇠를 같게</b> 만드세요.</p>',
    BR + `\nrental['date'] = rental['datetime'].dt.{{normalize()}}   # 시각을 떼고 날짜만\nrental['hour'] = rental['datetime'].dt.{{hour}}\n\nresult = rental[['datetime', 'date', 'hour', 'count']].head(3)`, '<p><code>.dt.normalize()</code> 는 시각을 0시로 맞춘 날짜, <code>.dt.hour</code> 는 시예요.</p>'),
  B(3, '2단계: 합치고 검산하기', '<p>날짜와 시로 합친 뒤 <b>줄 수, 날씨가 빈 줄 수, 대여 합계</b>가 괜찮은지 확인하세요. 검산 세 줄은 직접 써요.</p>' + cols('<code>검사</code>(줄 수가 그대로, 날씨 빈 줄 없음, 대여 합계가 그대로), <code>통과</code>'),
    BM + `\n{{same_rows = len(df) == len(rental)\nno_blank = df['weather'].notna().all()\nsame_sum = df['count'].sum() == rental['count'].sum()||# 여기에 직접 써 보세요 (same_rows, no_blank, same_sum)\n}}\n\nresult = pd.DataFrame({'검사': ['줄 수가 그대로', '날씨 빈 줄 없음', '대여 합계가 그대로'], '통과': [bool(same_rows), bool(no_blank), bool(same_sum)]})`, '<p>합치기 전후의 <code>len</code> 과 <code>sum()</code> 을 비교해요. <code>notna().all()</code> 은 빈 값이 하나도 없으면 참이에요.</p>'),
  B(3, '3단계: 근무일과 쉬는 날의 하루', '<p>시간대별 평균 대여 수를 <b>근무일과 쉬는 날로 나눠</b> 보고, 각각 <b>가장 바쁜 시각</b>을 찾으세요.</p>' + cols('<code>workingday</code>(0, 1), <code>hour</code>(가장 바쁜 시), <code>평균</code>(반올림한 정수)'),
    BM + `\n{{h = df.groupby(['workingday', 'hour'])['count'].mean().reset_index(name='평균')\nh = h.sort_values('평균', ascending=False).groupby('workingday').head(1).sort_values('workingday')\nh['평균'] = h['평균'].round().astype(int)\nresult = h||${FREE}}}`, '<p>두 열로 묶어 평균 → 큰 순서로 정렬 → <code>groupby("workingday").head(1)</code>. 근무일은 퇴근 시간, 쉬는 날은 한낮이에요.</p>'),
  B(3, '4단계: 시간대 선 그래프', '<p>x축은 시, y축은 평균 대여 수인 선 두 개를 그리세요. <b>쉬는 날(0)을 먼저, 근무일(1)을 나중에</b> 그려요.</p><ul><li>제목 <code>시간대별 평균 대여 수</code>, x축 <code>시</code>, y축 <code>평균 대여 수</code></li><li>범례 이름은 <code>쉬는 날</code>, <code>근무일</code></li></ul>',
    PLT + BM + `\n{{h = df.pivot_table(index='hour', columns='workingday', values='count', aggfunc='mean')\nplt.plot(h.index, h[0], label='쉬는 날')\nplt.plot(h.index, h[1], label='근무일')\nplt.title('시간대별 평균 대여 수')\nplt.xlabel('시')\nplt.ylabel('평균 대여 수')\nplt.legend()||# 여기에 직접 써 보세요\n}}`, '<p>피벗으로 시 × 근무일 표를 만들면 열 하나가 선 하나예요. <code>plt.plot(x, y, label="이름")</code> 을 두 번, 마지막에 <code>plt.legend()</code>.</p>', { ...chart, check: ['title', 'xlabel', 'ylabel', 'legend'] }),
  B(3, '5단계: 비 오면 누가 안 탈까', '<p>날씨별로 비회원과 회원의 평균 대여 수를 구하고, <b>맑은 날(1)을 100으로 봤을 때</b>의 값으로 바꾸세요. 줄이 1개뿐인 날씨 4는 빼요.</p>' + cols('<code>weather</code>, <code>casual</code>, <code>registered</code> (반올림해 소수 첫째 자리)'),
    BM + `\n{{t = df[df['weather'] < 4].groupby('weather')[['casual', 'registered']].mean()\nresult = (t / t.loc[1] * 100).round(1).reset_index()||${FREE}}}`, '<p><code>t / t.loc[1]</code> 은 모든 줄을 1번 줄로 나눠요. 비회원(casual)이 날씨에 더 민감한지 보세요. 단, 날씨는 시간대·계절과도 섞여 있어요.</p>'),
  B(4, '6단계: 이 월별 합계, 믿어도 될까?', '<p>월별 합계를 보고하기 전에 <b>날짜가 빠지지 않았는지</b> 확인해요. 연월마다 기록이 있는 <b>날짜 수</b>와 <b>마지막 일</b>을 구해, 2011년 1월부터 3월까지만 보세요.</p>' + cols('<code>month</code>(2011-01 형식), <code>날짜수</code>, <code>마지막일</code>'),
    `\nrental = pd.read_csv({{'bike_rental.csv', parse_dates=['datetime']}})\n\n{{rental['month'] = rental['datetime'].dt.to_period('M').astype(str)\nrental['date'] = rental['datetime'].dt.date\nrental['day'] = rental['datetime'].dt.day\nresult = rental.groupby('month').agg(날짜수=('date', 'nunique'), 마지막일=('day', 'max')).reset_index().head(3)||${FREE}}}`, '<p>서로 다른 날짜 수는 <code>nunique</code>. 매달 <b>19일까지만</b> 있어요! 예측 대회용이라 뒤쪽을 떼어 놓은 자료거든요. 이걸 모르고 "월 매출"이라고 쓰면 큰 실수예요.</p>', { files: ['bike_rental.csv'] }),
  B(4, '7단계: 1년 사이 얼마나 컸나', '<p>매달 1~19일이라는 조건이 두 해 모두 같으니 <b>같은 달끼리 비교</b>는 할 수 있어요. 월별로 2011년과 2012년의 대여 합계와 증가율(%)을 구해 증가율이 큰 순서로 위 3개월을 보세요.</p>' + cols('<code>월</code>, <code>2011</code>, <code>2012</code>(열 이름은 숫자), <code>증가율</code>(소수 첫째 자리)'),
    `\nrental = pd.read_csv({{'bike_rental.csv', parse_dates=['datetime']}})\n\n{{rental['월'] = rental['datetime'].dt.month\nrental['연도'] = rental['datetime'].dt.year\nt = rental.pivot_table(index='월', columns='연도', values='count', aggfunc='sum').reset_index()\nt['증가율'] = ((t[2012] / t[2011] - 1) * 100).round(1)\nresult = t.sort_values('증가율', ascending=False).head(3)||${FREE}}}`, '<p>월 × 연도로 펼친 뒤 두 열을 나눠요. 열 이름이 숫자라 <code>t[2012]</code> 처럼 따옴표 없이 꺼내요.</p>', { files: ['bike_rental.csv'] }),
];

// ---------- ⑤ AWS ----------
const A = mk(REAL.aws, '<code>AWS_sample.txt</code>: 2016년 7~10월 두 지점의 시간별 관측. <code>AWS_ID</code>(108 서울, 143 대구), <code>TM</code>(날짜와 시), <code>TA</code>(기온 ℃), <code>Wind</code>(풍속 m/s).', ['AWS_sample.txt']);
const AR = `\naws = pd.read_csv({{'AWS_sample.txt', sep='#'}})\n`;
const AD = AR + `aws['TM'] = pd.to_datetime(aws['TM'], format={{'%Y-%m-%d %H'}})\naws['date'] = aws['TM'].dt.normalize()\naws['city'] = aws['AWS_ID'].map({108: '서울', 143: '대구'})\n`;
const DAILY = AD + `daily = aws.groupby(['city', 'date'])['TA'].agg(['min', 'max']).reset_index()\n`;
const aws = [
  A(2, '1단계: 읽고 날짜로 바꾸기', '<p><code>TM</code> 은 <code>2016-07-01 00</code> 처럼 <b>시까지만</b> 있는 글자예요. 모양을 알려 주며 날짜로 바꾸고, 지점 번호를 도시 이름으로 바꾸세요.</p>',
    AR + `aws['TM'] = pd.to_datetime(aws['TM'], format={{'%Y-%m-%d %H'}})\naws['city'] = aws['AWS_ID'].map({{{108: '서울', 143: '대구'} }})\n\nresult = aws[['city', 'TM', 'TA', 'Wind']].head(3)`, '<p><code>%Y</code> 연도, <code>%m</code> 월, <code>%d</code> 일, <code>%H</code> 시. 이름 바꾸기는 <code>map({번호: "이름"})</code>.</p>'),
  A(3, '2단계: 빠진 시간은 없을까', '<p>관측 자료는 기계 고장으로 줄이 빠질 때가 많아요. 도시별로 <b>실제 줄 수</b>와 처음부터 끝까지 <b>있어야 할 줄 수</b>를 비교하세요.</p>' + cols('<code>city</code>, <code>실제</code>, <code>있어야할</code>. <code>city</code> 가나다순'),
    AD + `\n{{t = aws.groupby('city')['TM'].agg(['count', 'min', 'max']).reset_index()\nt['있어야할'] = ((t['max'] - t['min']) / pd.Timedelta(hours=1)).astype(int) + 1\nresult = t.rename(columns={'count': '실제'})[['city', '실제', '있어야할']]||${FREE}}}`, '<p>마지막 시각에서 첫 시각을 빼고 1시간으로 나누면 간격 수, 여기에 <b>+1</b> 하면 줄 수예요. 둘이 같으면 빠진 시간이 없어요.</p>'),
  A(3, '3단계: 가장 더웠던 날', '<p>도시와 날짜별 <b>최고 기온</b>을 구하고, 도시마다 가장 더웠던 날 하루씩 보세요(같으면 빠른 날짜).</p>' + cols('<code>city</code>, <code>date</code>, <code>max</code>. <code>city</code> 가나다순'),
    AD + `\n{{daily = aws.groupby(['city', 'date'])['TA'].max().reset_index(name='max')\ndaily = daily.sort_values(['city', 'max', 'date'], ascending=[True, False, True])\nresult = daily.groupby('city').head(1)||${FREE}}}`, '<p>묶기 → 정렬 → <code>groupby("city").head(1)</code>. "그룹별 1등"은 늘 이 틀이에요.</p>'),
  A(4, '4단계: 폭염일과 열대야 세기', '<p>이 자료로 간단하게 세어 봐요. 하루 최고 기온이 <b>33℃ 이상</b>이면 폭염일, 최저 기온이 <b>25℃ 이상</b>이면 열대야로 쳐요.</p>' + cols('<code>city</code>, <code>폭염일</code>, <code>열대야</code>. <code>city</code> 가나다순') + '<p class="muted">기상청의 공식 기준은 이보다 까다로워요. 시간별 값만으로 센 것이라 공식 통계와 다를 수 있어요.</p>',
    DAILY + `\n{{daily['폭염일'] = daily['max'] >= 33\ndaily['열대야'] = daily['min'] >= 25\nresult = daily.groupby('city')[['폭염일', '열대야']].sum().reset_index()||${FREE}}}`, '<p>참/거짓 열을 만들어 더하면 날짜 수가 돼요. 낮은 대구, 밤은 서울이 더 덥다는 게 보이나요? 도시가 밤에 늦게 식는 현상과 관련이 있을 수 있어요.</p>'),
  A(3, '5단계: 월별 평균 기온 막대그래프', '<p>7~10월의 월평균 기온을 도시별로 나란히 그리세요. 월이 행, 도시가 열인 표를 만들고 <code>표.plot(kind="bar")</code> 를 써요.</p><ul><li>제목 <code>월평균 기온</code>, x축 <code>월</code>, y축 <code>기온(℃)</code></li></ul>',
    PLT + AD + `\n{{t = aws.pivot_table(index=aws['TM'].dt.month, columns='city', values='TA', aggfunc='mean')\nt.plot(kind='bar')\nplt.title('월평균 기온')\nplt.xlabel('월')\nplt.ylabel('기온(℃)')||# 여기에 직접 써 보세요\n}}`, '<p><code>pivot_table(index=aws["TM"].dt.month, columns="city", values="TA")</code>. 표의 열 하나가 막대 색 하나가 돼요.</p>', chart),
  A(4, '6단계: 하루 중 언제 가장 더울까', '<p>8월만 골라 도시별로 <b>평균 기온이 가장 높은 시</b>와 <b>가장 낮은 시</b>를 찾으세요.</p>' + cols('<code>city</code>, <code>더운시</code>, <code>시원한시</code>. <code>city</code> 가나다순'),
    AD + `\n{{aug = aws[aws['TM'].dt.month == 8]\nt = aug.pivot_table(index='city', columns=aug['TM'].dt.hour, values='TA', aggfunc='mean')\nresult = pd.DataFrame({'city': t.index, '더운시': t.idxmax(axis=1).values, '시원한시': t.idxmin(axis=1).values})||${FREE}}}`, '<p>도시 × 시 표를 만들고 <code>idxmax(axis=1)</code> 로 가장 큰 값의 열 이름(시)을 꺼내요.</p>'),
];

// ---------- ⑥ 다이아몬드 ----------
const D = mk(REAL.dia, '<code>diamonds.csv</code>: 다이아몬드 53,940개. <code>carat</code>(무게), <code>cut</code>(세공 등급: Fair &lt; Good &lt; Very Good &lt; Premium &lt; Ideal), <code>color</code>, <code>clarity</code>(투명도), <code>price</code>(달러), <code>x, y, z</code>(길이·너비·깊이 mm).', ['diamonds.csv']);
const DR = `\ndia = pd.{{read_csv('diamonds.csv')}}\n`;
const DC = DR + `dia = dia.drop_duplicates()\ndia = dia[(dia[['x', 'y', 'z']] > 0).all(axis=1) & (dia[['y', 'z']] < 20).all(axis=1)]\norder = ['Fair', 'Good', 'Very Good', 'Premium', 'Ideal']\n`;
const dia = [
  D(2, '1단계: 있을 수 없는 값 찾기', '<p>길이가 0인 보석은 없어요. <code>x, y, z</code> 열마다 <b>0인 줄 수</b>와 <b>20mm 가 넘는 줄 수</b>를 세세요.</p>',
    DR + `size = dia[['x', 'y', 'z']]\n\nresult = pd.DataFrame({'열': ['x', 'y', 'z'], '0인 줄': {{(size == 0).sum()}}.values, '20 초과': {{(size > 20).sum()}}.values})`, '<p>표 전체를 한 번에 비교할 수 있어요: <code>(size == 0).sum()</code>. 빈칸이 없는 파일이어도 이런 값이 숨어 있어요.</p>'),
  D(3, '2단계: 정제하고 몇 줄 버렸는지 적기', '<p>① 완전히 같은 줄 하나만 남기기 → ② <code>x, y, z</code> 중 하나라도 0이거나, <code>y</code> 나 <code>z</code> 가 20 이상인 줄 버리기. 단계마다 남은 줄 수를 기록하세요.</p>' + cols('<code>단계</code>(원본, 중복 제거, 크기 오류 제거), <code>남은 줄</code>'),
    DR + `n0 = len(dia)\n\n{{dia = dia.drop_duplicates()\nn1 = len(dia)\nok = (dia[['x', 'y', 'z']] > 0).all(axis=1) & (dia[['y', 'z']] < 20).all(axis=1)\ndia = dia[ok]\nn2 = len(dia)||# 여기에 직접 써 보세요 (n1, n2 를 만드세요)\n}}\n\nresult = pd.DataFrame({'단계': ['원본', '중복 제거', '크기 오류 제거'], '남은 줄': [n0, n1, n2]})`, '<p><code>.all(axis=1)</code> 은 가로로 모두 참인지 봐요. 버린 줄 수를 적어 두면 나중에 "왜 줄 수가 다르죠?"에 바로 답할 수 있어요.</p>'),
  D(3, '3단계: 수수께끼. 좋은 세공이 더 싸다?', '<p>세공 등급별 <b>가격 중앙값</b>을 등급이 낮은 것부터 순서대로 구하세요. 가장 좋은 Ideal 이 가장 싸게 나와요!</p>' + cols('<code>cut</code>, <code>price</code>(중앙값)'),
    DC + `\nresult = dia.groupby('cut')['price'].{{median()}}.{{reindex(order)}}.reset_index()`, '<p><code>reindex(순서 목록)</code> 은 행을 내가 정한 순서로 놓아요. 글자를 그냥 정렬하면 알파벳순이 돼 버려요.</p>'),
  D(3, '4단계: 범인 찾기', '<p>등급별로 <b>무게(carat)의 중앙값</b>도 함께 보세요. 가격 차이를 만드는 다른 원인이 보일 거예요.</p>' + cols('<code>cut</code>, <code>price</code>, <code>carat</code> (중앙값), <code>n</code>(줄 수). 등급이 낮은 것부터'),
    DC + `\n{{result = dia.groupby('cut').agg(price=('price', 'median'), carat=('carat', 'median'), n=('price', 'size')).reindex(order).reset_index()||${FREE}}}`, '<p><code>agg</code> 로 한 번에 구하고 <code>reindex(order)</code>. Ideal 은 <b>작은 보석</b>이 많아서 쌌던 거예요. 이런 숨은 원인을 <b>교란 변수</b>라고 해요.</p>'),
  D(4, '5단계: 무게를 맞춰 다시 비교', '<p>무게가 <b>1.00 이상 1.10 미만</b>인 것만 골라 등급별 가격 중앙값을 다시 구하세요. 3단계와 결론이 달라지는지 보세요.</p>' + cols('<code>cut</code>, <code>price</code>(중앙값), <code>n</code>. 등급이 낮은 것부터'),
    DC + `\n{{one = dia[(dia['carat'] >= 1.0) & (dia['carat'] < 1.1)]\nresult = one.groupby('cut').agg(price=('price', 'median'), n=('price', 'size')).reindex(order).reset_index()||${FREE}}}`, '<p>비교하려는 것 말고 <b>나머지 조건을 비슷하게</b> 맞추는 게 공정한 비교예요. 이제 Ideal 이 가장 비싸고 Fair 가 가장 싸요. 다만 Very Good 과 Premium 은 순서가 뒤바뀌어 있으니 "대체로 비싸진다"가 정확한 말이에요. 색과 투명도까지 맞추면 더 공정해져요.</p>'),
  D(3, '6단계: 두 그래프로 이야기하기', '<p>왼쪽은 <b>전체</b>, 오른쪽은 <b>1.0~1.1캐럿</b>의 등급별 가격 중앙값 막대그래프를 나란히 그리세요. 등급은 낮은 것부터예요.</p><ul><li>제목은 왼쪽 <code>전체</code>, 오른쪽 <code>1캐럿대만</code></li></ul>',
    PLT + DC + `one = dia[(dia['carat'] >= 1.0) & (dia['carat'] < 1.1)]\nfig, ax = plt.subplots(1, 2, figsize=(11, 4))\n\n{{a = dia.groupby('cut')['price'].median().reindex(order)\nb = one.groupby('cut')['price'].median().reindex(order)\nax[0].bar(a.index, a.values)\nax[0].set_title('전체')\nax[1].bar(b.index, b.values)\nax[1].set_title('1캐럿대만')||# 여기에 직접 써 보세요 (ax[0] 이 왼쪽, ax[1] 이 오른쪽)\n}}`, '<p><code>ax[0].bar(이름들, 값들)</code>, <code>ax[0].set_title("제목")</code>. 두 그림을 나란히 두면 말로 설명하지 않아도 결론이 보여요.</p>', { ...chart, check: ['title'] }),
  D(4, '7단계: 1캐럿의 벽', '<p>1캐럿을 넘는 순간 가격이 뛸까요? <b>0.95~0.99</b> 캐럿과 <b>1.00~1.04</b> 캐럿(양쪽 끝 포함)의 개수와 가격 중앙값을 비교하세요.</p>' + cols('<code>구간</code>(<code>0.95~0.99</code>, <code>1.00~1.04</code>), <code>개수</code>, <code>중앙값</code>'),
    DC + `\n{{rows = []\nfor name, lo, hi in [('0.95~0.99', 0.95, 0.99), ('1.00~1.04', 1.00, 1.04)]:\n    part = dia[dia['carat'].between(lo, hi)]\n    rows.append({'구간': name, '개수': len(part), '중앙값': part['price'].median()})\nresult = pd.DataFrame(rows)||${FREE}}}`, '<p><code>between(시작, 끝)</code> 은 양쪽 끝을 포함해요. 개수도 함께 보세요. 0.95~0.99 캐럿이 아주 드물어요. 1캐럿을 넘기려고 맞춰 깎기 때문이라고 짐작할 수 있어요.</p>'),
];

// ---------- ⑦ 붓꽃 ----------
const I = mk(REAL.iris, '붓꽃 150송이. 꽃받침(<code>Sepal</code>)과 꽃잎(<code>Petal</code>)의 길이·너비(cm)로 종류 <code>Species</code> 를 맞혀요.', ['iris.csv'], ML);
const IR = `\ndf = pd.{{read_csv('iris.csv')}}\n`;
const IX = `X = df.drop(columns='Species')\ny = df['Species']\n`;
const SPL = `from sklearn.model_selection import train_test_split\n`;
const iris = [
  I(2, '1단계: 엑셀로 받았다면', '<p>같은 자료를 이번에는 <b>엑셀 파일</b>로 받았어요. 읽어서 종류별 평균을 구하세요. 어떤 열이 종류를 가장 잘 나눌까요?</p>',
    `\ndf = pd.{{read_excel('iris.xlsx')}}\n\nresult = df.{{groupby('Species')}}.mean().round(2).reset_index()`, '<p>꽃잎(Petal) 평균이 종류마다 크게 달라요. 모델을 만들기 전에 이렇게 표로 먼저 짐작해요.</p>', { files: ['iris.xlsx'] }),
  I(2, '2단계: 나누고 첫 모델', '<p>시험용을 30% 떼어 놓고 <b>결정 트리</b>로 맞혀 보세요. 종류 비율이 같게 나눠요(<code>stratify=y</code>).</p>',
    SPL + `from sklearn.tree import DecisionTreeClassifier\n` + IR + IX + `Xtr, Xte, ytr, yte = train_test_split({{X, y}}, test_size=0.3, random_state=0, stratify=y)\n\nmodel = DecisionTreeClassifier(max_depth=2, random_state=0)\nmodel.{{fit(Xtr, ytr)}}\n\nresult = pd.DataFrame({'무엇': ['훈련 정확도', '시험 정확도'], '값': [round(model.score(Xtr, ytr), 3), round(model.{{score(Xte, yte)}}, 3)]})`, '<p><code>fit(훈련 X, 훈련 y)</code>, <code>score(시험 X, 시험 y)</code>. 시험 자료는 채점할 때만 써요.</p>'),
  I(3, '3단계: 어떤 걸 헷갈렸나', '<p>같은 모델의 <b>혼동 행렬</b>을 만드세요. 행은 진짜 종류, 열은 예측한 종류예요.</p>',
    SPL + `from sklearn.tree import DecisionTreeClassifier\n` + IR + IX + `Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)\nmodel = DecisionTreeClassifier(max_depth=2, random_state=0).fit(Xtr, ytr)\n\npred = model.{{predict(Xte)}}\n\nresult = pd.crosstab({{yte.values, pred}}, rownames=['진짜'], colnames=['예측']).reset_index()`, '<p><code>pd.crosstab(진짜, 예측)</code>. 대각선이 맞힌 수예요. setosa 는 쉽고 나머지 둘이 서로 헷갈려요.</p>'),
  I(3, '4단계: 세 모델 공정하게 비교', '<p>자료가 150줄뿐이라 한 번 나눈 점수는 흔들려요. <b>5번 나눠</b> 평균을 내는 교차검증으로 세 모델을 비교하세요.</p>',
    `from sklearn.model_selection import cross_val_score, StratifiedKFold\nfrom sklearn.tree import DecisionTreeClassifier\nfrom sklearn.neighbors import KNeighborsClassifier\nfrom sklearn.linear_model import LogisticRegression\n` + IR + IX + `cv = StratifiedKFold(5, shuffle=True, random_state=0)\nmodels = {'트리': DecisionTreeClassifier(max_depth=2, random_state=0), 'KNN': KNeighborsClassifier(5), '로지스틱': LogisticRegression(max_iter=1000)}\n\nrows = []\nfor name, m in {{models.items()}}:\n    s = cross_val_score({{m, X, y}}, cv=cv)\n    rows.append({'모델': name, '평균': round(s.{{mean()}}, 3), '흔들림': round(s.std(), 3)})\n\nresult = pd.DataFrame(rows)`, '<p><code>cross_val_score(모델, X, y, cv=cv)</code> 는 점수 5개를 줘요. 평균 차이가 흔들림(표준편차)보다 작으면 "더 좋다"고 말하기 어려워요.</p>'),
  I(4, '5단계: 답을 모른다면? 묶어 보기', '<p>종류를 <b>모른다고 치고</b> K-평균으로 세 묶음을 만든 뒤, 실제 종류와 얼마나 맞는지 표로 보세요. 크기가 다른 열은 먼저 <b>표준화</b>해요.</p>' + cols('<code>Species</code> 와 묶음 <code>0, 1, 2</code> 의 개수'),
    `from sklearn.preprocessing import StandardScaler\nfrom sklearn.cluster import KMeans\n` + IR + `X = df.drop(columns='Species')\n\nZ = StandardScaler().{{fit_transform(X)}}\ndf['묶음'] = KMeans(n_clusters={{3}}, n_init=10, random_state=0).{{fit_predict(Z)}}\n\nresult = pd.crosstab(df['Species'], df['묶음']).reset_index()`, '<p>묶음 번호 0, 1, 2 는 순서에 뜻이 없어요. setosa 는 깔끔하게 한 묶음이 되고, 나머지 두 종류는 섞여요.</p>'),
];

// ---------- ⑧ 당뇨 ----------
const P = mk(REAL.pima, '<code>diabetes.csv</code>: 여성 768명의 검사 결과. <code>Glucose</code>(혈당), <code>BloodPressure</code>, <code>SkinThickness</code>, <code>Insulin</code>, <code>BMI</code>, <code>Age</code> 등으로 <code>Outcome</code>(당뇨 1)을 맞혀요. 공부용 자료이고 실제 진단에는 쓸 수 없어요.', ['diabetes.csv'], ML);
const PR = `\ndf = pd.{{read_csv('diabetes.csv')}}\n`;
const ZERO = `zero_cols = ['Glucose', 'BloodPressure', 'SkinThickness', 'Insulin', 'BMI']\n`;
const PX = PR + ZERO + `df[zero_cols] = df[zero_cols].replace(0, np.nan)\nX = df.drop(columns='Outcome')\ny = df['Outcome']\n`;
const PM = NP + `from sklearn.pipeline import make_pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n`;
const PIPE = `model = make_pipeline(SimpleImputer(strategy='median'), StandardScaler(), LogisticRegression(max_iter=1000))\n`;
const pima = [
  P(2, '1단계: 숨은 빈칸 찾기', '<p>빈칸은 0개로 나오지만, 혈압이나 BMI 가 <b>0인 사람</b>은 있을 수 없어요. 0이 사실은 "안 잰 것"이에요. 다섯 열의 0 개수와 비율(%)을 구해 많은 순서로 보세요.</p>',
    PR + ZERO + `n = (df[zero_cols] == 0).{{sum()}}\n\nresult = pd.DataFrame({'열': n.index, '0 개수': n.values, '비율': (n.values / {{len(df)}} * 100).round(1)}).sort_values('0 개수', ascending=False)`, '<p>인슐린은 절반 가까이가 안 잰 값이에요. <code>Pregnancies</code>(임신 횟수)의 0은 진짜 0이라 건드리면 안 돼요.</p>'),
  P(3, '2단계: 0을 빈 값으로 바꾸기', '<p>다섯 열의 0을 NaN 으로 바꾸고, 바꾸기 <b>전과 후의 평균</b>을 비교하세요.</p>' + cols('<code>열</code>, <code>전</code>, <code>후</code> (소수 첫째 자리)'),
    NP + PR + ZERO + `before = df[zero_cols].mean()\n\ndf[zero_cols] = df[zero_cols].{{replace(0, np.nan)}}\nafter = df[zero_cols].{{mean()}}\n\nresult = pd.DataFrame({'열': zero_cols, '전': before.round(1).values, '후': after.round(1).values})`, '<p><code>replace(0, np.nan)</code>. 평균은 빈 값을 알아서 빼고 계산해요. 인슐린 평균이 두 배 가까이 달라지는 걸 보세요.</p>'),
  P(3, '3단계: 당뇨인 사람은 무엇이 다를까', '<p>당뇨 여부별 중앙값을 구하고 <b>몇 배 차이</b>인지 큰 순서로 보세요.</p>' + cols('<code>열</code>, <code>정상</code>, <code>당뇨</code>, <code>배수</code>(당뇨 ÷ 정상, 소수 둘째 자리). 대상은 <code>zero_cols</code> 와 <code>Age</code>'),
    NP + PR + ZERO + `df[zero_cols] = df[zero_cols].replace(0, np.nan)\ncheck = zero_cols + ['Age']\n\n{{m = df.groupby('Outcome')[check].median()\nt = pd.DataFrame({'열': check, '정상': m.loc[0].values, '당뇨': m.loc[1].values})\nt['배수'] = (t['당뇨'] / t['정상']).round(2)\nresult = t.sort_values('배수', ascending=False)||${FREE}}}`, '<p>모델을 만들기 전에 어떤 단서가 쓸모 있을지 눈으로 짐작하는 단계예요. 인슐린, 혈당, 나이가 눈에 띄어요.</p>'),
  P(3, '4단계: 새지 않는 파이프라인', '<p>빈 값 채우기와 표준화도 <b>훈련 자료에서만</b> 배워야 해요. 파이프라인으로 묶으면 저절로 지켜져요. 세 부품을 순서대로 넣으세요.</p>',
    PM + SPL + PX + `Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)\n\nmodel = make_pipeline({{SimpleImputer(strategy='median')}}, {{StandardScaler()}}, LogisticRegression(max_iter=1000))\nmodel.fit({{Xtr, ytr}})\n\nbase = max(yte.mean(), 1 - yte.mean())   # 모두 "정상"이라고 찍었을 때\nresult = pd.DataFrame({'방법': ['모두 정상이라고 찍기', '모델'], '정확도': [round(base, 3), round(model.score(Xte, yte), 3)]})`, '<p>빈 값 채우기 → 크기 맞추기 → 모델. 아무 생각 없이 찍은 점수와 비교해야 모델의 가치를 알 수 있어요.</p>'),
  P(4, '5단계: 놓친 환자는 몇 명?', '<p>정확도만 보면 <b>놓친 환자</b>가 안 보여요. 당뇨 확률의 기준을 0.5 와 0.3 으로 바꿔 가며 <b>찾은 비율</b>(재현율)과 <b>맞은 비율</b>(정밀도)을 비교하세요.</p>',
    PM + SPL + `from sklearn.metrics import recall_score, precision_score\n` + PX + `Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)\n` + PIPE + `model.fit(Xtr, ytr)\n\nprob = model.{{predict_proba(Xte)[:, 1]}}   # 당뇨일 확률\n\nrows = []\nfor cut in [0.5, 0.3]:\n    pred = (prob {{>= cut}}).astype(int)\n    rows.append({'기준': cut, '재현율': round(recall_score({{yte, pred}}), 3), '정밀도': round(precision_score(yte, pred), 3), '놓친 환자': int(((yte == 1) & (pred == 0)).sum())})\n\nresult = pd.DataFrame(rows)`, '<p><code>predict_proba(X)[:, 1]</code> 은 1일 확률이에요. 기준을 낮추면 환자를 덜 놓치지만 헛걸음도 늘어요. 어느 쪽 실수가 더 나쁜지는 <b>사람이 정할 일</b>이에요. 실무에서는 기준을 시험 자료가 아니라 따로 떼어 둔 검증 자료로 골라요.</p>'),
  P(4, '6단계: 모델 비교는 교차검증으로', '<p>로지스틱과 랜덤 포레스트를 <b>AUC</b>로 비교하세요. AUC 는 "환자에게 더 높은 확률을 준 정도"로, 0.5 면 찍기, 1이면 완벽이에요.</p>',
    PM + `from sklearn.ensemble import RandomForestClassifier\nfrom sklearn.model_selection import cross_val_score, StratifiedKFold\n` + PX + `cv = StratifiedKFold(5, shuffle=True, random_state=0)\nmodels = {\n    '로지스틱': make_pipeline(SimpleImputer(strategy='median'), StandardScaler(), LogisticRegression(max_iter=1000)),\n    '랜덤 포레스트': make_pipeline(SimpleImputer(strategy='median'), RandomForestClassifier(n_estimators=100, min_samples_leaf=5, random_state=0)),\n}\n\n{{rows = []\nfor name, m in models.items():\n    s = cross_val_score(m, X, y, cv=cv, scoring='roc_auc')\n    rows.append({'모델': name, 'AUC': round(s.mean(), 3), '흔들림': round(s.std(), 3)})\nresult = pd.DataFrame(rows)||# 반복문으로 두 모델의 점수를 모아 보세요. scoring='roc_auc'\n# 열: 모델, AUC, 흔들림 (소수 셋째 자리)\nresult = None\n}}`, '<p>붓꽃 4단계의 반복문과 같아요. <code>cross_val_score(m, X, y, cv=cv, scoring="roc_auc")</code>. 점수가 비슷하면 <b>설명하기 쉬운</b> 로지스틱이 좋은 선택이에요.</p>'),
  P(4, '7단계: 무엇을 보고 판단했나', '<p>전체 자료로 로지스틱을 학습하고 <b>계수</b>를 큰 순서로 보세요. 표준화했으니 계수끼리 크기를 비교할 수 있어요.</p>' + cols('<code>열</code>, <code>계수</code>(소수 둘째 자리)'),
    PM + PX + PIPE + `model.fit(X, y)\n\ncoef = model[-1].{{coef_[0]}}   # 마지막 부품(로지스틱)의 계수\n\nresult = pd.DataFrame({'열': X.columns, '계수': coef.round(2)}).{{sort_values('계수', ascending=False)}}`, '<p><code>model[-1]</code> 은 파이프라인의 마지막 부품이에요. 계수가 크다고 <b>원인</b>이라는 뜻은 아니에요. "함께 움직인다"까지만 말할 수 있어요.</p>'),
];

// ---------- ⑨ 은행 ----------
const K = mk(REAL.bank, '<code>bank.csv</code>: 은행이 고객 4,521명에게 전화로 정기예금을 권한 기록. <code>job</code>, <code>balance</code>(잔액), <code>housing</code>·<code>loan</code>(대출), <code>duration</code>(통화 시간, 초), <code>pdays</code>(지난 연락 뒤 며칠, −1은 연락한 적 없음), <code>poutcome</code>(지난 캠페인 결과), <code>y</code>(가입 yes/no).', ['bank.csv'], ML);
const KR = `\nbank = pd.read_csv({{'bank.csv', sep=';'}})\nbank['y'] = (bank['y'] == 'yes').astype(int)   # 가입 1, 아니면 0\n`;
const KM = `from sklearn.compose import make_column_transformer\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.metrics import roc_auc_score\n` + SPL;
const KP = `num = ['age', 'balance', 'campaign', 'previous']\ncat = ['job', 'marital', 'education', 'housing', 'loan', 'contact', 'month', 'poutcome']\nprep = make_column_transformer((StandardScaler(), num), (OneHotEncoder(handle_unknown='ignore'), cat))\nmodel = make_pipeline(prep, LogisticRegression(max_iter=2000))\n`;
const KS = `Xtr, Xte, ytr, yte = train_test_split(bank[num + cat], bank['y'], test_size=0.3, random_state=0, stratify=bank['y'])\n`;
const bank = [
  K(2, '1단계: 읽고 가입률 보기', '<p>세미콜론 파일이에요. 읽고 <code>y</code> 를 1과 0으로 바꾼 뒤 전체 가입률(%)을 구하세요.</p>',
    `\nbank = pd.read_csv({{'bank.csv', sep=';'}})\nbank['y'] = ({{bank['y'] == 'yes'}}).astype(int)\n\nresult = pd.DataFrame({'고객': [len(bank)], '가입': [bank['y'].sum()], '가입률': [round(bank['y'].{{mean()}} * 100, 1)]})`, '<p>1과 0으로 바꾸면 <code>sum()</code> 이 가입자 수, <code>mean()</code> 이 가입률이에요. 가입이 드물어서 <b>정확도로 채점하면 안 되는</b> 자료예요.</p>'),
  K(3, '2단계: unknown 도 빈칸이다', '<p>빈칸 대신 <code>unknown</code> 이라고 적혀 있어요. 글자 열마다 unknown 의 비율(%)을 구해 0보다 큰 것만 많은 순서로 보세요.</p>' + cols('<code>열</code>, <code>unknown</code>(소수 첫째 자리)'),
    KR + `\n{{rate = (bank == 'unknown').mean() * 100\nrate = rate[rate > 0].sort_values(ascending=False).round(1)\nresult = pd.DataFrame({'열': rate.index, 'unknown': rate.values})||${FREE}}}`, '<p><code>(표 == "unknown").mean()</code> 이면 열마다 비율이 나와요. <code>poutcome</code> 의 unknown 은 대부분 <b>처음 연락한 고객</b>이라서, 버리지 말고 그 자체를 정보로 쓰는 게 좋아요.</p>'),
  K(3, '3단계: 누가 잘 가입하나', '<p>지난 캠페인 결과(<code>poutcome</code>)별 고객 수와 가입률(%)을 구하고 가입률이 높은 순서로 정렬하세요.</p>' + cols('<code>poutcome</code>, <code>n</code>, <code>rate</code>(소수 첫째 자리)'),
    KR + `\n{{t = bank.groupby('poutcome').agg(n=('y', 'size'), rate=('y', 'mean')).reset_index()\nt['rate'] = (t['rate'] * 100).round(1)\nresult = t.sort_values('rate', ascending=False)||${FREE}}}`, '<p>한 번 성공한 고객은 또 성공할 가능성이 높아요. 늘 <b>인원수도 함께</b> 보세요.</p>'),
  K(3, '4단계: 너무 좋은 단서를 의심하기', '<p>통화 시간 <code>duration</code> 을 네 구간으로 똑같이 나누면(<code>pd.qcut</code>) 가입률이 크게 달라져요. 그런데 이 단서를 <b>모델에 써도 될까요?</b></p>' + cols('<code>구간</code>(1~4), <code>rate</code>(%, 소수 첫째 자리)'),
    KR + `bank['구간'] = pd.{{qcut}}(bank['duration'], 4, labels=[1, 2, 3, 4])\n\nt = bank.groupby('구간', observed=True)['y'].{{mean()}}.reset_index(name='rate')\nt['rate'] = (t['rate'] * 100).round(1)\nresult = t`, '<p>쓰면 안 돼요! 통화 시간은 <b>전화를 끝내야</b> 알 수 있어요. 누구에게 전화할지 정할 때는 없는 정보죠. 이렇게 미래의 정보가 섞이는 것을 <b>데이터 누수</b>라고 해요.</p>'),
  K(4, '5단계: 전화 전에 아는 것만으로 모델 만들기', '<p>숫자 열은 표준화, 글자 열은 0/1 열로 펼치는(<code>OneHotEncoder</code>) 파이프라인으로 학습하고 시험 AUC 를 구하세요.</p>',
    KM + KR + `num = ['age', 'balance', 'campaign', 'previous']\ncat = ['job', 'marital', 'education', 'housing', 'loan', 'contact', 'month', 'poutcome']\nprep = make_column_transformer((StandardScaler(), {{num}}), (OneHotEncoder(handle_unknown='ignore'), {{cat}}))\nmodel = make_pipeline({{prep}}, LogisticRegression(max_iter=2000))\n` + KS + `\nmodel.fit(Xtr, ytr)\nprob = model.{{predict_proba(Xte)[:, 1]}}\n\nresult = pd.DataFrame({'무엇': ['시험 AUC'], '값': [round(roc_auc_score({{yte, prob}}), 3)]})`, '<p><code>make_column_transformer((도구, 열 목록), …)</code> 은 열마다 다른 전처리를 해 줘요. 열쇠는 <code>duration</code> 을 뺀 것이에요.</p>'),
  K(4, '6단계: 누수가 있었다면', '<p><code>duration</code> 을 넣은 모델과 뺀 모델의 AUC 를 비교하세요. 넣으면 점수는 훌륭하지만 <b>실제로는 쓸 수 없는 점수</b>예요.</p>',
    KM + KR + `cat = ['job', 'marital', 'education', 'housing', 'loan', 'contact', 'month', 'poutcome']\n\ndef auc(num):\n    prep = make_column_transformer((StandardScaler(), num), (OneHotEncoder(handle_unknown='ignore'), cat))\n    model = make_pipeline(prep, LogisticRegression(max_iter=2000))\n    Xtr, Xte, ytr, yte = train_test_split(bank[num + cat], bank['y'], test_size=0.3, random_state=0, stratify=bank['y'])\n    model.{{fit(Xtr, ytr)}}\n    return round(roc_auc_score(yte, model.predict_proba(Xte)[:, 1]), 3)\n\nbase = ['age', 'balance', 'campaign', 'previous']\nresult = pd.DataFrame({'모델': ['duration 빼고', 'duration 넣고'], 'AUC': [auc({{base}}), auc({{base + ['duration']}})]})`, '<p>리스트끼리 <code>+</code> 하면 이어 붙어요. 점수가 갑자기 좋아지면 기뻐하기 전에 <b>"예측하는 순간에 이 값을 알 수 있나?"</b>를 물어보세요.</p>'),
  K(5, '7단계: 전화 20%로 몇 명을 잡을까', '<p>전화 직원이 부족해서 시험 고객 중 <b>확률이 높은 20%</b>에게만 걸 수 있어요. 무작위로 걸 때와 비교하세요.</p>' + cols('<code>전화</code>(건 수), <code>가입률</code>(그중 %, 소수 첫째 자리), <code>전체가입률</code>(시험 고객 전체 %, 소수 첫째 자리), <code>배수</code>(반올림하지 않은 두 가입률을 나눈 값, 소수 둘째 자리), <code>잡은비율</code>(전체 가입자 중 잡은 %, 소수 첫째 자리)') + '<p class="muted">전화 수는 <code>int(시험 고객 수 * 0.2)</code></p>',
    KM + KR + KP + KS + `model.fit(Xtr, ytr)\nprob = model.predict_proba(Xte)[:, 1]\n\n{{t = pd.DataFrame({'y': yte.values, 'prob': prob}).sort_values('prob', ascending=False)\nn = int(len(t) * 0.2)\ntop = t.head(n)\nresult = pd.DataFrame({'전화': [n], '가입률': [round(top['y'].mean() * 100, 1)], '전체가입률': [round(t['y'].mean() * 100, 1)],\n                       '배수': [round(top['y'].mean() / t['y'].mean(), 2)], '잡은비율': [round(top['y'].sum() / t['y'].sum() * 100, 1)]})||${FREE}}}`, '<p>확률 순으로 정렬하고 위에서 n명을 잘라요. AUC 보다 "<b>전화 20%로 가입자의 몇 %를 잡는다</b>"가 팀장님께 훨씬 잘 통하는 말이에요.</p>'),
];

// ---------- ⑩ 수요 예측 ----------
const Q = mk(REAL.demand, '<code>bike.json</code>: 2011~2012년 시간별 자전거 대여. <code>datetime</code>, <code>workingday</code>, <code>weather</code>, <code>temp</code>, <code>humidity</code>, <code>casual</code>, <code>registered</code>, <code>count</code>(맞힐 값). 기록은 매달 1~19일만 있어요.', ['bike.json'], ML);
const QR = `\nbike = pd.{{read_json('bike.json')}}\nbike['datetime'] = pd.to_datetime(bike['datetime'])\n`;
const QF = QR + `bike['hour'] = bike['datetime'].dt.hour\nbike['month'] = bike['datetime'].dt.month\nbike['year'] = bike['datetime'].dt.year\nfeatures = ['hour', 'month', 'year', 'workingday', 'weather', 'temp', 'humidity']\ntrain = bike[bike['datetime'] < '2012-09-01']\ntest = bike[bike['datetime'] >= '2012-09-01']\n`;
const RF = `from sklearn.ensemble import RandomForestRegressor\nfrom sklearn.metrics import mean_absolute_error\n`;
const FOREST = `RandomForestRegressor(n_estimators=30, min_samples_leaf=3, random_state=0)`;
const demand = [
  Q(2, '1단계: JSON 읽고 시간 단서 만들기', '<p>날짜 그대로는 모델이 못 써요. 시, 월, 연도를 꺼내 새 열로 만드세요.</p>',
    QR + `bike['hour'] = bike['datetime'].{{dt.hour}}\nbike['month'] = bike['datetime'].{{dt.month}}\nbike['year'] = bike['datetime'].{{dt.year}}\n\nresult = bike[['datetime', 'year', 'month', 'hour', 'count']].tail(3)`, '<p><code>.dt.hour</code>, <code>.dt.month</code>, <code>.dt.year</code>. 자전거는 "몇 시인가"가 가장 큰 단서예요.</p>'),
  Q(3, '2단계: 써도 되는 단서, 안 되는 단서', '<p>숫자 열마다 <code>count</code> 와의 <b>상관계수</b>를 구해 큰 순서로 보세요(<code>count</code> 자신은 빼고). 가장 높은 두 개는 쓰면 안 돼요. 왜일까요?</p>' + cols('<code>열</code>, <code>상관</code>(소수 둘째 자리)'),
    QR + `\n{{r = bike.drop(columns='datetime').corr()['count'].drop('count').sort_values(ascending=False).round(2)\nresult = pd.DataFrame({'열': r.index, '상관': r.values})||${FREE}}}`, '<p><code>corr()["count"]</code> 로 한 열과의 상관만 꺼내요. <code>casual + registered = count</code> 라서, 두 열은 <b>답을 쪼갠 것</b>이에요. 예측할 때는 알 수 없어요.</p>'),
  Q(3, '3단계: 시간 순서로 나누기', '<p>미래를 맞히는 문제는 섞어서 나누면 안 돼요. <b>2012년 8월까지</b>를 훈련, <b>9월부터</b>를 시험으로 나누세요.</p>',
    QR + `\ntrain = bike[bike['datetime'] {{< '2012-09-01'}}]\ntest = bike[bike['datetime'] {{>= '2012-09-01'}}]\n\nresult = pd.DataFrame({'묶음': ['훈련', '시험'], '줄 수': [len(train), len(test)], '평균 대여': [round(train['count'].mean(), 1), round(test['count'].mean(), 1)]})`, '<p>날짜 열은 글자로 적은 날짜와 바로 비교할 수 있어요. 시험 기간의 평균이 훨씬 높죠? 서비스가 <b>성장 중</b>이라 과거만 배운 모델은 낮게 맞히기 쉬워요.</p>'),
  Q(3, '4단계: 넘어야 할 기준선', '<p>모델 전에 간단한 방법부터 만들어요. 훈련 자료의 <b>(근무일, 시)별 평균</b>을 그대로 예측으로 쓰고, 평균 오차(MAE)를 구하세요.</p>',
    QF + `\nbase = train.groupby({{['workingday', 'hour']}})['count'].mean().reset_index(name='pred')\nt = test.{{merge(base, on=['workingday', 'hour'], how='left')}}\n\nmae = (t['count'] - t['pred']).{{abs()}}.mean()\n\nresult = pd.DataFrame({'방법': ['근무일·시 평균'], 'MAE': [round(mae, 1)]})`, '<p>평균표를 시험 자료에 <code>merge</code> 로 붙이면 예측이 돼요. MAE 는 "평균 몇 대 틀렸나"예요. 모델이 이보다 못하면 만들 이유가 없어요.</p>'),
  Q(4, '5단계: 랜덤 포레스트로 넘어서기', '<p>같은 시험 기간에 랜덤 포레스트의 MAE 를 구하세요.</p><p class="muted">계산이 있어 몇 초 걸려요.</p>',
    RF + QF + `\nmodel = ${FOREST}\nmodel.fit({{train[features], train['count']}})\npred = model.{{predict(test[features])}}\n\nresult = pd.DataFrame({'방법': ['랜덤 포레스트'], 'MAE': [round(mean_absolute_error({{test['count'], pred}}), 1)]})`, '<p><code>fit(훈련 단서, 훈련 답)</code> → <code>predict(시험 단서)</code> → <code>mean_absolute_error(진짜, 예측)</code>. 4단계의 기준선보다 얼마나 줄었는지 보세요.</p>'),
  Q(4, '6단계: 섞어서 나눴다면', '<p>아무렇게나 섞어 나누면 점수가 더 좋아 보여요. 두 방법의 MAE 를 비교하세요.</p>',
    RF + SPL + QF + `\ndef mae(tr, te):\n    m = ${FOREST}\n    m.fit(tr[features], tr['count'])\n    return round(mean_absolute_error(te['count'], m.predict(te[features])), 1)\n\nshuffled_train, shuffled_test = train_test_split({{bike}}, test_size=len(test), random_state=0)\n\nresult = pd.DataFrame({'나누는 방법': ['섞어서', '시간 순서로'], 'MAE': [mae({{shuffled_train, shuffled_test}}), mae({{train, test}})]})`, '<p>섞으면 시험 시각의 <b>바로 앞뒤 시간</b>이 훈련에 들어가서 쉬워져요. 게다가 이미 성장한 뒤의 자료도 봤죠. 실제로 쓸 때의 실력은 시간 순서 쪽이에요.</p>'),
  Q(4, '7단계: 언제 가장 많이 틀리나', '<p>시험 기간에 <b>시별 평균 오차</b>(진짜 − 예측)를 구해, 가장 <b>적게 예측한</b> 3개의 시를 보세요. 오차가 양수면 실제보다 적게 예측한 거예요.</p>' + cols('<code>hour</code>, <code>오차</code>(소수 첫째 자리). 큰 순서'),
    RF + QF + `model = ${FOREST}\nmodel.fit(train[features], train['count'])\n\n{{t = test[['hour', 'count']].copy()\nt['오차'] = t['count'] - model.predict(test[features])\nresult = t.groupby('hour')['오차'].mean().round(1).reset_index().sort_values('오차', ascending=False).head(3)||${FREE}}}`, '<p>시험 표에 오차 열을 붙이고 시로 묶어요. 출퇴근 시간에 자전거가 <b>모자랄</b> 위험이 있다는 뜻이에요. "이 시간대는 예측보다 넉넉히 배치하자"가 보고서의 제안이 돼요.</p>'),
];

export default [...load, ...regex, ...score, ...bike, ...aws, ...dia, ...iris, ...pima, ...bank, ...demand];
