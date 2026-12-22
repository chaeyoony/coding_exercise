// 텍스트 데이터 분석 · 파일 불러오기/저장 · apply/lambda 사다리 (파이썬과 R 짝 문제)
import { pair } from './mpair.mjs';

const RV = '<p class="muted">앱 후기 데이터 <code>app_reviews</code>(30건: <code>review_id, platform(web/app), text, rating(1~5), written_on</code>). 띄어쓰기로 단어를 나눠 분석하는 연습용 자료예요.</p>';
const T1 = '텍스트 분석 ① 단어 세기', RT1 = 'R 텍스트 분석 ① 단어 세기';
const T2 = '텍스트 분석 ② 키워드·감성', RT2 = 'R 텍스트 분석 ② 키워드·감성';
const T3 = '텍스트 분석 ③ 후기 리포트 프로젝트', RT3 = 'R 텍스트 분석 ③ 후기 리포트 프로젝트';
const rv = o => pair({ datasets: ['app_reviews'], data: RV, ...o });

// 공통 전처리 (설명과 정답 코드에서 같은 규칙을 쓴다)
const PYW = `clean = app_reviews['text'].str.replace(r'[^가-힣a-zA-Z0-9 ]', '', regex=True)\nwords = clean.str.split().explode()\n`;
const RW = `clean <- gsub("[^가-힣a-zA-Z0-9 ]", "", app_reviews$text)\nwords <- unlist(strsplit(clean, " +"))\nwords <- words[words != ""]\n`;
const RULE = '<p>전처리 규칙: 한글·영문·숫자·공백이 <b>아닌 글자(문장부호)를 지우고</b> 공백으로 나눠요.</p>';
const POS = `['좋아요', '만족', '추천', '빠르고', '친절', '편리', '간편']`, NEG = `['불편해요', '최악', '오류', '환불', '불량', '느려요', '멈춰요', '비싸요']`;
const RPOS = POS.replace('[', 'c(').replace(']', ')'), RNEG = NEG.replace('[', 'c(').replace(']', ')');
const DICT = `<p>긍정 단어: <code>${POS.replace(/'/g, '')}</code><br>부정 단어: <code>${NEG.replace(/'/g, '')}</code></p>`;
const SCORE_PY = `clean = app_reviews['text'].str.replace(r'[^가-힣a-zA-Z0-9 ]', '', regex=True)\npos = ${POS}\nneg = ${NEG}\ntokens = clean.str.split()\napp_reviews['score'] = tokens.apply(lambda ws: sum(w in pos for w in ws) - sum(w in neg for w in ws))\napp_reviews['label'] = np.select([app_reviews['score'] > 0, app_reviews['score'] < 0], ['긍정', '부정'], default='중립')\n`;
const SCORE_R = `clean <- gsub("[^가-힣a-zA-Z0-9 ]", "", app_reviews$text)\npos <- ${RPOS}\nneg <- ${RNEG}\ntokens <- strsplit(clean, " +")\napp_reviews$score <- sapply(tokens, function(ws) sum(ws %in% pos) - sum(ws %in% neg))\napp_reviews$label <- ifelse(app_reviews$score > 0, "긍정", ifelse(app_reviews$score < 0, "부정", "중립"))\n`;
const KW = `['배송', '가격', '품질', '환불', '포장']`;

const TEXT = [
  rv({ cat: T1, rcat: RT1, level: 1, title: '후기마다 단어 수 세기',
    desc: `${RULE}<p>후기마다 단어 수 <code>n_words</code> 를 구해 <code>review_id</code>, <code>n_words</code> 를 <code>review_id</code> 순으로 담으세요.</p>`,
    py: `clean = app_reviews['text'].str.replace(r'[^가-힣a-zA-Z0-9 ]', '', regex=True)\napp_reviews['n_words'] = clean.str.split().str.len()\nresult = app_reviews[['review_id', 'n_words']]`,
    r: `clean <- gsub("[^가-힣a-zA-Z0-9 ]", "", app_reviews$text)\nresult <- data.frame(review_id = app_reviews$review_id, n_words = sapply(strsplit(clean, " +"), length))`,
    pyHint: '<p><code>str.replace(패턴, "", regex=True)</code> → <code>str.split()</code> → <code>str.len()</code></p>', rHint: '<p><code>gsub</code> → <code>strsplit</code> → <code>sapply(..., length)</code></p>' }),
  rv({ cat: T1, rcat: RT1, level: 2, title: '전체 단어 빈도 상위 5개',
    desc: `${RULE}<p>모든 후기의 단어를 모아 <b>가장 많이 나온 5개</b>를 <code>word</code>, <code>n</code> 열로 담으세요. 횟수 많은 순, 같으면 단어 가나다 순.</p>`,
    py: `${PYW}cnt = words.value_counts().rename_axis('word').reset_index(name='n')\nresult = cnt.sort_values(['n', 'word'], ascending=[False, True]).head(5)`,
    r: `${RW}result <- data.frame(word = words) %>%\n  count(word) %>%\n  arrange(desc(n), word) %>%\n  head(5)`,
    pyHint: '<p><code>explode()</code> 로 리스트를 행으로 펼치고 <code>value_counts()</code></p>', rHint: '<p><code>unlist(strsplit(...))</code> 로 한 벡터를 만든 뒤 <code>count()</code></p>' }),
  rv({ cat: T1, rcat: RT1, level: 2, title: '불용어 빼고 세기',
    desc: `${RULE}<p>분석에 의미가 없는 <b>불용어</b> <code>정말, 너무, 그냥, 조금, 하고, 해요, 자주</code> 를 뺀 뒤 상위 5개 단어를 <code>word</code>, <code>n</code> 으로 담으세요. 정렬은 앞 문제와 같아요.</p>`,
    py: `${PYW}stop = ['정말', '너무', '그냥', '조금', '하고', '해요', '자주']\nwords = words[~words.isin(stop)]\ncnt = words.value_counts().rename_axis('word').reset_index(name='n')\nresult = cnt.sort_values(['n', 'word'], ascending=[False, True]).head(5)`,
    r: `${RW}stop <- c("정말", "너무", "그냥", "조금", "하고", "해요", "자주")\nwords <- words[!(words %in% stop)]\nresult <- data.frame(word = words) %>%\n  count(word) %>%\n  arrange(desc(n), word) %>%\n  head(5)`,
    pyHint: '<p><code>words[~words.isin(stop)]</code> — <code>~</code> 는 "아닌 것".</p>', rHint: '<p><code>words[!(words %in% stop)]</code></p>' }),
  rv({ cat: T1, rcat: RT1, level: 3, title: '평점 낮은 후기에서 자주 나오는 단어',
    desc: `${RULE}<p><b>평점 2 이하</b> 후기의 단어 중 <b>2번 이상</b> 나온 단어를 <code>word</code>, <code>n</code> 으로 담으세요. 횟수 많은 순, 같으면 가나다 순. 불만이 무엇인지 보이는 표예요.</p>`,
    py: `low = app_reviews[app_reviews['rating'] <= 2]\nclean = low['text'].str.replace(r'[^가-힣a-zA-Z0-9 ]', '', regex=True)\ncnt = clean.str.split().explode().value_counts().rename_axis('word').reset_index(name='n')\nresult = cnt[cnt['n'] >= 2].sort_values(['n', 'word'], ascending=[False, True])`,
    r: `low <- app_reviews %>% filter(rating <= 2)\nclean <- gsub("[^가-힣a-zA-Z0-9 ]", "", low$text)\nwords <- unlist(strsplit(clean, " +"))\nresult <- data.frame(word = words) %>%\n  count(word) %>%\n  filter(n >= 2) %>%\n  arrange(desc(n), word)`,
    pyHint: '<p>먼저 평점으로 거르고, 그 후기들만 단어로 쪼개요.</p>', rHint: '<p><code>filter(rating &lt;= 2)</code> 를 먼저.</p>' }),
  rv({ cat: T1, rcat: RT1, level: 4, title: '두 단어 묶음(바이그램) 세기',
    desc: `${RULE}<p>한 단어로는 뜻이 모자랄 때 <b>바로 이어진 두 단어</b>를 세요(예: <code>배송 빠르고</code>). 2번 이상 나온 묶음을 <code>bigram</code>, <code>n</code> 으로, 횟수 많은 순(같으면 가나다 순)으로 담으세요. 후기와 후기 사이는 잇지 않아요.</p>`,
    py: `clean = app_reviews['text'].str.replace(r'[^가-힣a-zA-Z0-9 ]', '', regex=True)\nbigrams = []\nfor ws in clean.str.split():\n    bigrams += [a + ' ' + b for a, b in zip(ws, ws[1:])]\ncnt = pd.Series(bigrams).value_counts().rename_axis('bigram').reset_index(name='n')\nresult = cnt[cnt['n'] >= 2].sort_values(['n', 'bigram'], ascending=[False, True])`,
    r: `clean <- gsub("[^가-힣a-zA-Z0-9 ]", "", app_reviews$text)\nbigrams <- unlist(lapply(strsplit(clean, " +"), function(ws) if (length(ws) > 1) paste(head(ws, -1), tail(ws, -1)) else character(0)))\nresult <- data.frame(bigram = bigrams) %>%\n  count(bigram) %>%\n  filter(n >= 2) %>%\n  arrange(desc(n), bigram)`,
    pyHint: '<p><code>zip(ws, ws[1:])</code> 는 (1번,2번), (2번,3번) … 짝을 만들어요.</p>', rHint: '<p><code>paste(head(ws, -1), tail(ws, -1))</code> 가 이웃한 두 단어를 이어요.</p>' }),
  rv({ cat: T2, rcat: RT2, level: 2, title: '키워드별 언급 후기 수',
    desc: `<p>키워드 <code>배송, 가격, 품질, 환불, 포장</code> 각각이 <b>들어 있는 후기 수</b> <code>n</code> 을 구해 <code>keyword</code>, <code>n</code> 을 <b>위 순서 그대로</b> 담으세요.</p>`,
    py: `keywords = ${KW}\nresult = pd.DataFrame({'keyword': keywords,\n                       'n': [int(app_reviews['text'].str.contains(k).sum()) for k in keywords]})`,
    r: `keywords <- c("배송", "가격", "품질", "환불", "포장")\nresult <- data.frame(keyword = keywords,\n                     n = sapply(keywords, function(k) sum(grepl(k, app_reviews$text, fixed = TRUE)), USE.NAMES = FALSE))`,
    pyHint: '<p><code>str.contains(k).sum()</code> 을 키워드마다 반복해요.</p>', rHint: '<p><code>sum(grepl(k, 열, fixed = TRUE))</code> 를 <code>sapply</code> 로.</p>' }),
  rv({ cat: T2, rcat: RT2, level: 3, title: '후기를 주제로 분류하기',
    desc: `<p>후기마다 주제 <code>topic</code> 을 하나 정해요. 위에서부터 <b>먼저 맞는 것</b>: <code>환불</code> 또는 <code>불량</code> 포함 → <code>'불만'</code>, <code>배송</code> 포함 → <code>'배송'</code>, <code>가격</code> 포함 → <code>'가격'</code>, 그 밖 → <code>'기타'</code>. 주제별 후기 수 <code>n</code> 을 <code>topic</code>, <code>n</code> 으로 많은 순(같으면 가나다 순)으로 담으세요.</p>`,
    py: `t = app_reviews['text']\ntopic = np.select([t.str.contains('환불|불량'), t.str.contains('배송'), t.str.contains('가격')], ['불만', '배송', '가격'], default='기타')\ncnt = pd.Series(topic).value_counts().rename_axis('topic').reset_index(name='n')\nresult = cnt.sort_values(['n', 'topic'], ascending=[False, True])`,
    r: `t <- app_reviews$text\ntopic <- case_when(grepl("환불|불량", t) ~ "불만", grepl("배송", t) ~ "배송", grepl("가격", t) ~ "가격", TRUE ~ "기타")\nresult <- data.frame(topic = topic) %>%\n  count(topic) %>%\n  arrange(desc(n), topic)`,
    pyHint: '<p><code>np.select([조건들], [값들], default=)</code> 는 앞 조건부터 검사해요. 엑셀의 중첩 IF.</p>', rHint: '<p><code>case_when(조건 ~ 값, ..., TRUE ~ 기본값)</code></p>' }),
  rv({ cat: T2, rcat: RT2, level: 3, title: '감성 점수 매기기 (단어 사전)',
    desc: `${RULE}${DICT}<p>후기마다 <b>점수 = 긍정 단어 수 − 부정 단어 수</b> 를 구해 <code>review_id</code>, <code>score</code> 를 <code>review_id</code> 순으로 담으세요. (단어가 완전히 같을 때만 세요)</p>`,
    py: `${SCORE_PY}result = app_reviews[['review_id', 'score']]`,
    r: `${SCORE_R}result <- app_reviews[, c("review_id", "score")]`,
    pyHint: '<p><code>tokens.apply(lambda ws: sum(w in pos for w in ws) - sum(w in neg for w in ws))</code></p>', rHint: '<p><code>sapply(tokens, function(ws) sum(ws %in% pos) - sum(ws %in% neg))</code></p>' }),
  rv({ cat: T2, rcat: RT2, level: 4, title: '사전 분류가 평점과 맞는지 확인',
    desc: `${RULE}${DICT}<p>점수가 0보다 크면 <code>'긍정'</code>, 작으면 <code>'부정'</code>, 0이면 <code>'중립'</code>. 라벨별 후기 수 <code>n</code> 과 <b>평균 평점</b> <code>avg_rating</code>(소수 둘째 자리)을 <code>label</code> 가나다 순으로 담으세요. 긍정의 평점이 높게 나오면 사전이 쓸 만하다는 뜻이에요.</p>`,
    py: `${SCORE_PY}result = app_reviews.groupby('label', as_index=False).agg(n=('review_id', 'count'), avg_rating=('rating', 'mean'))\nresult['avg_rating'] = result['avg_rating'].round(2)`,
    r: `${SCORE_R}result <- app_reviews %>%\n  group_by(label) %>%\n  summarise(n = n(), avg_rating = round(mean(rating), 2))`,
    pyHint: '<p>라벨을 만든 뒤 <code>groupby("label").agg(...)</code>. 만든 방법이 맞는지 <b>정답(평점)과 비교</b>하는 게 분석의 검증 습관이에요.</p>', rHint: '<p><code>group_by(label) %&gt;% summarise(...)</code></p>' }),
  rv({ cat: T3, rcat: RT3, level: 3, title: '① 월별 부정 후기 비율',
    desc: `${RULE}${DICT}<p><b>프로젝트: 후기 리포트 만들기.</b> 감성 점수가 0보다 작으면 부정이에요. <code>written_on</code> 앞 7글자를 월 <code>month</code> 로, 월별 후기 수 <code>n</code> 과 부정 비율 <code>neg_pct</code>(%, 소수 첫째 자리)를 월 순으로 담으세요.</p>`,
    py: `${SCORE_PY}app_reviews['month'] = app_reviews['written_on'].str[:7]\napp_reviews['is_neg'] = app_reviews['label'] == '부정'\nresult = app_reviews.groupby('month', as_index=False).agg(n=('review_id', 'count'), neg_pct=('is_neg', 'mean'))\nresult['neg_pct'] = (result['neg_pct'] * 100).round(1)`,
    r: `${SCORE_R}result <- app_reviews %>%\n  mutate(month = substr(written_on, 1, 7)) %>%\n  group_by(month) %>%\n  summarise(n = n(), neg_pct = round(mean(label == "부정") * 100, 1))`,
    pyHint: '<p>True/False 의 평균 = 비율</p>', rHint: '<p><code>mean(조건)</code> = 비율</p>' }),
  rv({ cat: T3, rcat: RT3, level: 4, title: '② 플랫폼 × 키워드 표',
    desc: `<p>플랫폼(<code>app, web</code>)별로 키워드 <code>배송, 가격, 품질, 환불</code> 이 들어 있는 후기 수를 열로 하는 표를 담으세요. 열 순서: <code>platform, 배송, 가격, 품질, 환불</code>, 행은 app → web.</p>`,
    py: `for k in ['배송', '가격', '품질', '환불']:\n    app_reviews[k] = app_reviews['text'].str.contains(k).astype(int)\nresult = app_reviews.groupby('platform', as_index=False)[['배송', '가격', '품질', '환불']].sum()`,
    r: `result <- app_reviews %>%\n  group_by(platform) %>%\n  summarise(배송 = sum(grepl("배송", text)), 가격 = sum(grepl("가격", text)),\n            품질 = sum(grepl("품질", text)), 환불 = sum(grepl("환불", text)))`,
    pyHint: '<p>키워드마다 0/1 열을 만들고 <code>groupby().sum()</code></p>', rHint: '<p><code>summarise</code> 안에서 <code>sum(grepl(...))</code></p>' }),
  rv({ cat: T3, rcat: RT3, level: 4, title: '③ 개선 우선순위 표',
    desc: `<p>평점 2 이하(불만) 후기에서 키워드 <code>배송, 가격, 품질, 환불, 오류, 상담</code> 이 들어 있는 후기 수 <code>n_complaint</code> 와, 전체 불만 후기 중 비율 <code>share</code>(%, 소수 첫째 자리)를 구해 <code>keyword</code>, <code>n_complaint</code>, <code>share</code> 로 담으세요. 많은 순(같으면 가나다 순), 0건은 빼요.</p>`,
    py: `low = app_reviews[app_reviews['rating'] <= 2]\nrows = []\nfor k in ['배송', '가격', '품질', '환불', '오류', '상담']:\n    n = int(low['text'].str.contains(k).sum())\n    if n > 0:\n        rows.append({'keyword': k, 'n_complaint': n, 'share': round(n / len(low) * 100, 1)})\nresult = pd.DataFrame(rows).sort_values(['n_complaint', 'keyword'], ascending=[False, True])`,
    r: `low <- app_reviews %>% filter(rating <= 2)\nkw <- c("배송", "가격", "품질", "환불", "오류", "상담")\nn <- sapply(kw, function(k) sum(grepl(k, low$text, fixed = TRUE)), USE.NAMES = FALSE)\nresult <- data.frame(keyword = kw, n_complaint = n, share = round(n / nrow(low) * 100, 1)) %>%\n  filter(n_complaint > 0) %>%\n  arrange(desc(n_complaint), keyword)`,
    pyHint: '<p>반복문으로 행(딕셔너리)을 모아 <code>pd.DataFrame(rows)</code></p>', rHint: '<p><code>sapply</code> 로 개수 벡터를 만든 뒤 <code>data.frame</code></p>' }),
];

// ---------- 파일 불러오기 · 저장 ----------
const F = '파일 불러오기·저장 (pandas)', RF = 'R 파일 불러오기·저장';
const PYIO = 'import io\n';
const fio = o => pair({ cat: F, rcat: RF, datasets: [], data: '<p class="muted">파일 대신 코드에 적힌 <b>글자(text)</b>를 파일처럼 읽어요. 실제 파일이라면 글자 자리에 <code>"data.csv"</code> 경로를 쓰면 돼요.</p>', ...o });
const CSV1 = 'name,age,city\n김,23,서울\n이,31,부산\n박,27,대구';
const pytxt = s => `text = '''${s}'''\n`;
const rtxt = s => `text <- "${s.replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\t/g, '\\t')}"\n`;
const show = s => `<pre class="out">${s.replace(/\t/g, '→')}</pre><p class="muted">이 내용이 코드의 <code>text</code> 변수에 이미 들어 있어요.</p>`;
const withStarter = (o, s) => {
  const x = fio(o);
  x.ds.starter = x.ds.starter.replace('result = None', 'import io\n' + pytxt(s) + 'result = None');
  x.r.starter = x.r.starter.replace('result <- NULL', rtxt(s) + 'result <- NULL');
  return x;
};
const io_ = (s, o) => withStarter({ ...o, desc: show(s) + o.desc, py: `import io\n${pytxt(s)}${o.py}`, r: `${rtxt(s)}${o.r}` }, s);
const SEMI = 'id;name;score\n1;가;90\n2;나;85';
const HEADLESS = '001,서울,120\n002,부산,95\n003,대구,70';
const NAS = 'id,temp\n1,21.5\n2,-\n3,없음\n4,19.0';
const META = '# 매출 보고서\n# 작성: 2024\nitem,sales\n펜,1200\n노트,3400';
const THOU = 'item,price\n노트북,"1,250,000"\n마우스,"25,000"';
const TSV = 'code\tqty\tmemo\nA1\t3\t급함\nB2\t5\t';

const IO = [
  io_(CSV1, { level: 1, title: 'CSV 읽기', desc: `<p>읽어서 표 전체를 <code>result</code> 에 담으세요.</p>`,
    py: `result = pd.read_csv(io.StringIO(text))`, r: `result <- read.csv(text = text)`,
    pyHint: '<p><code>pd.read_csv(io.StringIO(text))</code></p>', rHint: '<p><code>read.csv(text = text)</code></p>' }),
  io_(SEMI, { level: 1, title: '구분자가 세미콜론(;)인 파일', desc: `<p>쉼표가 아니라 <code>;</code> 로 나뉘어 있어요. 구분자를 지정해 읽으세요.</p>`,
    py: `result = pd.read_csv(io.StringIO(text), sep=';')`, r: `result <- read.csv(text = text, sep = ";")`,
    pyHint: '<p><code>sep=";"</code></p>', rHint: '<p><code>sep = ";"</code></p>' }),
  io_(HEADLESS, { level: 2, title: '제목 줄이 없고 0으로 시작하는 코드', desc: `<p>첫 줄부터 데이터예요. 열 이름을 <code>code, city, sales</code> 로 붙이고, <code>code</code> 의 <b>앞자리 0이 사라지지 않게</b> 글자로 읽으세요.</p>`,
    py: `result = pd.read_csv(io.StringIO(text), header=None, names=['code', 'city', 'sales'], dtype={'code': str})`,
    r: `result <- read.csv(text = text, header = FALSE, col.names = c("code", "city", "sales"), colClasses = c("character", "character", "integer"))`,
    pyHint: '<p><code>header=None, names=[...], dtype={"code": str}</code>. 사번·우편번호를 읽을 때 꼭 필요해요.</p>', rHint: '<p><code>header = FALSE, col.names =, colClasses =</code></p>' }),
  io_(NAS, { level: 2, title: '"-", "없음" 을 결측으로 읽기', desc: `<p><code>-</code> 와 <code>없음</code> 은 "값 없음"이에요. 결측으로 읽어서 표를 담으세요. (그러면 <code>temp</code> 가 숫자 열이 돼요)</p>`,
    py: `result = pd.read_csv(io.StringIO(text), na_values=['-', '없음'])`, r: `result <- read.csv(text = text, na.strings = c("-", "없음"))`,
    pyHint: '<p><code>na_values=[...]</code></p>', rHint: '<p><code>na.strings = c(...)</code></p>' }),
  io_(META, { level: 2, title: '위의 설명 줄 건너뛰기', desc: `<p>표 위에 설명 두 줄이 있어요. 건너뛰고 읽으세요.</p>`,
    py: `result = pd.read_csv(io.StringIO(text), skiprows=2)`, r: `result <- read.csv(text = text, skip = 2)`,
    pyHint: '<p><code>skiprows=2</code></p>', rHint: '<p><code>skip = 2</code></p>' }),
  io_(THOU, { level: 3, title: '천 단위 쉼표가 있는 숫자', desc: `<p><code>"1,250,000"</code> 을 숫자로 읽어 <code>item</code>, <code>price</code> 를 담으세요.</p>`,
    py: `result = pd.read_csv(io.StringIO(text), thousands=',')`,
    r: `result <- read.csv(text = text)\nresult$price <- as.numeric(gsub(",", "", result$price))`,
    pyHint: '<p><code>thousands=","</code></p>', rHint: '<p>읽은 뒤 <code>gsub(",", "", x)</code> → <code>as.numeric</code></p>' }),
  io_(TSV, { level: 3, title: '탭 파일에서 필요한 열만', desc: `<p>탭(<code>→</code>)으로 나뉜 파일에서 <code>code</code>, <code>qty</code> 열만 담으세요.</p>`,
    py: `result = pd.read_csv(io.StringIO(text), sep='\\t', usecols=['code', 'qty'])`,
    r: `result <- read.delim(text = text)[, c("code", "qty")]`,
    pyHint: '<p><code>sep="\\t", usecols=[...]</code></p>', rHint: '<p><code>read.delim()</code> 은 탭 구분이 기본.</p>' }),
  fio({ level: 3, title: '표를 CSV 글자로 저장하기', datasets: [],
    desc: `<p>표 <code>df</code>(<code>item: 펜, 노트 / qty: 3, 5</code>)를 CSV 로 저장할 때의 <b>각 줄</b>을 <code>line</code> 열에 담으세요. 행 번호는 저장하지 않아요. 실제 파일이면 <code>to_csv("out.csv", index=False)</code> 예요. 한글이 엑셀에서 깨지면 <code>encoding="utf-8-sig"</code> 를 써요.</p>`,
    py: `df = pd.DataFrame({'item': ['펜', '노트'], 'qty': [3, 5]})\ntext = df.to_csv(index=False)\nresult = pd.DataFrame({'line': text.strip().splitlines()})`,
    r: `df <- data.frame(item = c("펜", "노트"), qty = c(3, 5))\nlines <- capture.output(write.csv(df, row.names = FALSE, quote = FALSE))\nresult <- data.frame(line = lines)`,
    pyHint: '<p><code>to_csv()</code> 에 경로를 안 주면 글자를 돌려줘요. <code>splitlines()</code></p>', rHint: '<p><code>capture.output(write.csv(...))</code> 는 화면에 쓸 내용을 글자로 받아요.</p>' }),
];

// ---------- apply / lambda ----------
const A = 'pandas apply·lambda', RA = 'R apply 계열 함수';
const inl = o => pair({ cat: A, rcat: RA, datasets: [], data: '', ...o });
const EMP_PY = `df = pd.DataFrame({'name': ['가', '나', '다', '라'], 'base': [300, 450, 280, 520], 'bonus': [50, 0, 80, 30], 'years': [2, 7, 1, 11]})\n`;
const EMP_R = `df <- data.frame(name = c("가", "나", "다", "라"), base = c(300, 450, 280, 520), bonus = c(50, 0, 80, 30), years = c(2, 7, 1, 11))\n`;
const EMP = '<p>직원표 <code>df</code> (문제 코드에서 직접 만들어 주세요)</p><pre class="out">name  base  bonus  years\n가     300     50      2\n나     450      0      7\n다     280     80      1\n라     520     30     11</pre>';
const APPLY = [
  inl({ level: 2, title: '열 하나에 함수 적용 (apply / sapply)', desc: `${EMP}<p>근속 <code>years</code> 가 5 이상이면 <code>'고참'</code>, 아니면 <code>'신입'</code> 인 <code>level</code> 을 만들어 <code>name</code>, <code>level</code> 을 담으세요. 함수를 만들어 <code>apply</code> 로 적용해 보세요.</p>`,
    py: `${EMP_PY}df['level'] = df['years'].apply(lambda y: '고참' if y >= 5 else '신입')\nresult = df[['name', 'level']]`,
    r: `${EMP_R}df$level <- sapply(df$years, function(y) if (y >= 5) "고참" else "신입")\nresult <- df[, c("name", "level")]`,
    pyHint: '<p><code>열.apply(lambda y: "고참" if y >= 5 else "신입")</code> — lambda 는 이름 없는 한 줄 함수.</p>', rHint: '<p><code>sapply(벡터, function(y) ...)</code></p>' }),
  inl({ level: 3, title: '행마다 여러 열 쓰기 (axis=1 / mapply)', desc: `${EMP}<p>총급여 <code>total</code> = base + bonus. 단 <b>근속 10년 이상</b>이면 10% 를 더해요(<code>× 1.1</code>). <code>name</code>, <code>total</code> 을 담으세요.</p>`,
    py: `${EMP_PY}def pay(row):\n    total = row['base'] + row['bonus']\n    return total * 1.1 if row['years'] >= 10 else total\ndf['total'] = df.apply(pay, axis=1)\nresult = df[['name', 'total']]`,
    r: `${EMP_R}pay <- function(b, o, y) if (y >= 10) (b + o) * 1.1 else b + o\ndf$total <- mapply(pay, df$base, df$bonus, df$years)\nresult <- df[, c("name", "total")]`,
    pyHint: '<p><code>df.apply(함수, axis=1)</code> 은 행 하나를 함수에 넘겨요. <code>row["열"]</code> 로 꺼내요.</p>', rHint: '<p><code>mapply(함수, 벡터1, 벡터2, ...)</code> 는 같은 자리끼리 넘겨요.</p>' }),
  inl({ level: 2, title: '값 여러 개를 한꺼번에 바꾸기 (map + lambda)', desc: `<p>표 <code>df</code>(<code>phone: '010-1111-2222', '01033334444'</code>)의 전화번호에서 하이픈을 지우고 <b>뒤 4자리</b>만 남긴 <code>last4</code> 열을 담으세요.</p>`,
    py: `df = pd.DataFrame({'phone': ['010-1111-2222', '01033334444']})\ndf['last4'] = df['phone'].map(lambda s: s.replace('-', '')[-4:])\nresult = df[['last4']]`,
    r: `df <- data.frame(phone = c("010-1111-2222", "01033334444"))\ndf$last4 <- sapply(df$phone, function(s) { d <- gsub("-", "", s); substr(d, nchar(d) - 3, nchar(d)) }, USE.NAMES = FALSE)\nresult <- df["last4"]`,
    pyHint: '<p><code>열.map(lambda s: ...)</code>. 문자열 슬라이싱 <code>[-4:]</code>.</p>', rHint: '<p><code>substr(x, nchar(x)-3, nchar(x))</code></p>' }),
  inl({ level: 3, title: '그룹마다 내 함수 적용', desc: `<p>표 <code>df</code>(<code>team: A,A,B,B,B / score: 80,90,70,60,95</code>)에서 팀별 <b>점수 범위(최댓값 − 최솟값)</b> <code>gap</code> 을 구해 <code>team</code>, <code>gap</code> 을 담으세요.</p>`,
    py: `df = pd.DataFrame({'team': ['A', 'A', 'B', 'B', 'B'], 'score': [80, 90, 70, 60, 95]})\nresult = df.groupby('team')['score'].agg(lambda s: s.max() - s.min()).rename('gap').reset_index()`,
    r: `df <- data.frame(team = c("A", "A", "B", "B", "B"), score = c(80, 90, 70, 60, 95))\nresult <- df %>% group_by(team) %>% summarise(gap = max(score) - min(score))`,
    pyHint: '<p><code>groupby().agg(lambda s: ...)</code> — s 는 그 그룹의 값 묶음.</p>', rHint: '<p><code>summarise</code> 안에 계산식을 바로 써요.</p>' }),
  inl({ level: 3, title: '정렬 기준을 함수로 (key)', desc: `<p>표 <code>df</code>(<code>grade: 'B','A','S','C','A'</code>)를 등급 순서 <b>S → A → B → C</b> 로 정렬해 <code>grade</code> 를 담으세요. 알파벳 순이 아니에요.</p>`,
    py: `df = pd.DataFrame({'grade': ['B', 'A', 'S', 'C', 'A']})\norder = {'S': 0, 'A': 1, 'B': 2, 'C': 3}\nresult = df.sort_values('grade', key=lambda s: s.map(order))`,
    r: `df <- data.frame(grade = c("B", "A", "S", "C", "A"))\nresult <- df[order(factor(df$grade, levels = c("S", "A", "B", "C"))), , drop = FALSE]`,
    pyHint: '<p><code>sort_values(key=lambda s: s.map(순서사전))</code></p>', rHint: '<p><code>factor(levels = 원하는순서)</code> 로 순서를 정하고 <code>order</code>.</p>' }),
  inl({ level: 4, title: '여러 값 한 번에 돌려주기 (apply 로 열 여러 개)', desc: `${EMP}<p>각 직원의 <code>total</code>(base+bonus)과 <code>bonus_pct</code>(보너스÷총액 %, 소수 첫째 자리)를 함수 하나로 만들어 <code>name</code>, <code>total</code>, <code>bonus_pct</code> 를 담으세요.</p>`,
    py: `${EMP_PY}def summarize(row):\n    total = row['base'] + row['bonus']\n    return pd.Series({'total': total, 'bonus_pct': round(row['bonus'] / total * 100, 1)})\nresult = pd.concat([df['name'], df.apply(summarize, axis=1)], axis=1)`,
    r: `${EMP_R}result <- df %>%\n  mutate(total = base + bonus, bonus_pct = round(bonus / total * 100, 1)) %>%\n  select(name, total, bonus_pct)`,
    pyHint: '<p>함수가 <code>pd.Series({...})</code> 를 돌려주면 <code>apply</code> 결과가 열 여러 개가 돼요. (열 단위 계산이 가능하면 그게 더 빨라요)</p>', rHint: '<p>R 은 <code>mutate</code> 로 벡터 계산하는 게 더 자연스러워요.</p>' }),
];

export const mtextDs = [...TEXT, ...IO, ...APPLY].map(x => x.ds);
export const mtextR = [...TEXT, ...IO, ...APPLY].map(x => x.r);
