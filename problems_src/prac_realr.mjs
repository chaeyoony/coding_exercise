// R 실전 데이터 ①~⑩: prac_real.mjs 와 같은 파일을 R 로. 계산 결과가 같아야 하는 문제는 파이썬 정답과 서로 대조한다(cross)
import { tutor } from './prac_common.mjs';
import PY, { REAL } from './prac_real.mjs';
const NAME = k => 'R ' + REAL[k];
const mk = (key, intro, files, pk = ['dplyr']) => {
  return (level, title, desc, code, hint, { py, files: f = files, pk: k = pk, ...rest } = {}) => {
    // py: 대조할 파이썬 문제의 제목 앞부분
    const same = py && PY.find(p => p.category === REAL[key] && p.title.startsWith(py));
    if (py && !same) throw new Error('대조할 파이썬 문제가 없어요: ' + py);
    const t = tutor({ data: {}, packages: k, ds: null, track: 'r', head: k.map(x => `library(${x})\n`).join('') });
    const { noCross, ...p } = t(NAME(key), level, title, (intro ? `<p class="muted">${intro}</p>` : '') + desc, code, hint, null);
    return { ...p, files: f, ...(same ? { cross: { lang: 'py', code: same.solution, packages: same.packages } } : { noCross }), ...rest };
  };
};
const FREE = '# 여기에 직접 써 보세요\nresult <- NULL\n', PFREE = '# 여기에 직접 써 보세요. 그래프는 p 에 담아요\np <- NULL\n';
const cols = s => `<p class="muted">열: ${s}</p>`;
const chart = { chart: true, check: ['title', 'xlabel', 'ylabel'], pk: ['dplyr', 'ggplot2'] };

// ---------- ① ----------
const L = mk('load', '분석은 파일을 읽는 것부터 시작해요. <b>먼저 "파일 열어 보기"로 앞부분을 눈으로 보고</b>, 무엇으로 칸이 나뉘는지 확인한 뒤 코드를 쓰세요.', [], []);
const load = [
  L(1, 'csv 읽기: iris.csv', '<p>칸이 <b>쉼표</b>로 나뉜 가장 흔한 파일이에요. 읽어서 앞 5줄을 보세요.</p>',
    `df <- {{read.csv("iris.csv")}}\n\nresult <- head(df, {{5}})`, '<p><code>read.csv("파일 이름")</code>. R 의 <code>head()</code> 는 기본이 <b>6줄</b>이라 5를 적어야 해요.</p>', { files: ['iris.csv'], py: 'csv 읽기' }),
  L(1, '쉼표가 아닌 csv: bank.csv', '<p>칸이 <b>세미콜론(;)</b>으로 나뉘어 있어요. 그냥 읽으면 열이 <b>1개</b>로 뭉쳐요. 두 방법의 열 개수를 비교하세요.</p>',
    `wrong <- read.csv("bank.csv")\nright <- read.csv("bank.csv", {{sep = ";"}})\n\nresult <- data.frame(방법 = c("그냥 읽기", "구분자 지정"), 열개수 = c(ncol(wrong), {{ncol(right)}}))`, '<p><code>sep = ";"</code>. 열 개수는 <code>ncol()</code>, 행 개수는 <code>nrow()</code>.</p>', { files: ['bank.csv'], py: '쉼표가 아닌' }),
  L(2, 'txt 도 똑같이: AWS_sample.txt', '<p>이 기상 관측 파일은 <b>#</b> 으로 나뉘어 있고, 맨 끝 열 <code>X.</code> 은 모두 <code>=</code> 라서 쓸모가 없어요. 그 열을 버리고 앞 3줄을 보세요.</p>',
    `aws <- read.csv({{"AWS_sample.txt", sep = "#"}})\naws${'$'}X. <- {{NULL}}\n\nresult <- head(aws, 3)`, '<p>열에 <code>NULL</code> 을 담으면 그 열이 사라져요. <code>read.table</code> 은 <code>#</code> 을 주석으로 여겨 뒤를 버리니, 이 파일에는 <code>read.csv</code> 가 안전해요.</p>', { files: ['AWS_sample.txt'], py: 'txt 도' }),
  L(1, 'json 읽기: bike.json', '<p>JSON 은 <code>jsonlite</code> 패키지의 <code>fromJSON</code> 으로 읽어요. 행과 열의 개수를 구하세요.</p>',
    `bike <- {{fromJSON("bike.json")}}\n\nresult <- data.frame(행 = {{nrow(bike)}}, 열 = ncol(bike))`, '<p><code>fromJSON("파일")</code>. <code>[{…}, {…}]</code> 모양이면 바로 데이터프레임이 돼요.</p>', { files: ['bike.json'], pk: ['jsonlite'], py: 'json 읽기' }),
  L(1, '엑셀 읽기: iris.xlsx', '<p>엑셀은 <code>readxl</code> 패키지의 <code>read_excel</code> 이에요. <b>Sheet1</b> 시트를 읽어 앞 3줄을 보세요.</p>',
    `df <- {{read_excel}}("iris.xlsx", sheet = {{"Sheet1"}})\n\nresult <- head(df, 3)`, '<p><code>read_excel("파일", sheet = "시트 이름")</code>. 내 컴퓨터에서는 처음 한 번 <code>install.packages("readxl")</code> 이 필요해요.</p>', { files: ['iris.xlsx'], pk: ['readxl'], py: '엑셀 읽기' }),
  L(2, '같은 자료일까? csv 와 엑셀 비교', '<p>두 파일은 같은 붓꽃 자료인데 열 이름이 <code>Sepal_Length</code> 와 <code>Sepal.Length</code> 로 달라요. 점을 밑줄로 바꾼 뒤 내용이 같은지 확인하세요.</p>',
    `a <- read.csv({{"iris.csv"}})\nb <- as.data.frame(read_excel({{"iris.xlsx"}}))\n\nbefore <- isTRUE(all.equal(a, b))\nnames(b) <- gsub({{".", "_"}}, names(b), fixed = TRUE)\nafter <- isTRUE({{all.equal(a, b)}})\n\nresult <- data.frame(언제 = c("이름 바꾸기 전", "바꾼 뒤"), 똑같은가 = c(before, after))`, '<p><code>names(표)</code> 는 열 이름 묶음이에요. <code>all.equal</code> 은 다르면 설명 글을 돌려줘서 <code>isTRUE</code> 로 감싸요. <code>fixed = TRUE</code> 를 빼면 점이 "아무 글자"라는 뜻이 돼요.</p>', { files: ['iris.csv', 'iris.xlsx'], pk: ['readxl'], py: '같은 자료일까' }),
  L(2, '글자를 날짜로: bike.csv', '<p>R 은 날짜 열을 글자로 읽어요. <code>as.Date</code> 로 바꾸고 첫날, 마지막 날, 그 사이가 며칠인지 구하세요.</p>',
    `bike <- read.csv({{"bike.csv"}})\nday <- {{as.Date}}(bike${'$'}datetime)\n\nresult <- data.frame(처음 = {{min(day)}}, 마지막 = {{max(day)}}, 간격 = as.integer(max(day) - min(day)))`, '<p><code>as.Date(글자 열)</code> 로 바꾸면 <code>min</code>, <code>max</code>, 빼기가 돼요. 시각까지 필요하면 <code>as.POSIXct</code> 를 써요.</p>', { files: ['bike.csv'] }),
  L(2, '큰 파일은 맛보기부터: diamonds.csv', '<p>5만 줄이 넘는 파일이에요. 전부 읽기 전에 <b>앞 100줄만</b> 읽어 모양을 보세요. 세 열 <code>carat</code>, <code>cut</code>, <code>price</code> 의 앞 3줄이 필요해요.</p>',
    `dia <- read.csv("diamonds.csv", {{nrows = 100}})\n\nresult <- head(dia[, {{c("carat", "cut", "price")}}], 3)`, '<p><code>nrows = 100</code> 은 앞의 100줄만 읽으라는 뜻이에요. 열 고르기는 <code>표[, c("열1", "열2")]</code>. 쉼표 앞이 행, 뒤가 열이에요.</p>', { files: ['diamonds.csv'], py: '큰 파일' }),
  L(3, '혼자서: 받은 파일 점검표', '<p>아래 네 파일을 <b>각각 알맞게</b> 읽고 점검표를 만드세요.</p><ul><li>순서: <code>class_scores.csv</code>, <code>bank.csv</code>, <code>AWS_sample.txt</code>, <code>diabetes.csv</code></li></ul>' + cols('<code>파일</code>, <code>행</code>, <code>열</code>, <code>빈칸</code>(빈 값의 전체 개수), <code>중복</code>(완전히 같은 줄 수)'),
    `{{tables <- list(\n  "class_scores.csv" = read.csv("class_scores.csv"),\n  "bank.csv" = read.csv("bank.csv", sep = ";"),\n  "AWS_sample.txt" = read.csv("AWS_sample.txt", sep = "#"),\n  "diabetes.csv" = read.csv("diabetes.csv")\n)\nresult <- data.frame(\n  파일 = names(tables),\n  행 = sapply(tables, nrow),\n  열 = sapply(tables, ncol),\n  빈칸 = sapply(tables, function(t) sum(is.na(t))),\n  중복 = sapply(tables, function(t) sum(duplicated(t)))\n)||${FREE}}}`, '<p>읽은 표를 <code>list</code> 에 담고 <code>sapply(목록, 함수)</code> 로 같은 일을 네 번 시켜요. 빈칸이 0이라고 안심하면 안 돼요. <b>0이나 unknown 으로 숨은 빈칸</b>을 뒤에서 만나요.</p>', { files: ['class_scores.csv', 'bank.csv', 'AWS_sample.txt', 'diabetes.csv'], py: '혼자서' }),
];

// ---------- ② ----------
const X = mk('regex', '<code>regex_example_df.csv</code>: 4줄짜리 글자 연습 파일이에요. <code>num</code>(숫자), <code>eng</code>(영어), <code>kor</code>(한글), <code>pun</code>(문장부호). 파일을 열어 눈으로 답을 짐작한 뒤 코드로 확인하세요.', ['regex_example_df.csv'], ['stringr']);
const RX = `df <- {{read.csv("regex_example_df.csv")}}\n`;
const regex = [
  X(2, '대괄호 안에 있는 글자는 버리기', '<p><code>eng</code> 의 <code>Abc[abc]</code> 에서 <b>대괄호와 그 안</b>을 지우고 모두 소문자로 바꿔 <code>clean</code> 열에 담으세요.</p>',
    RX + `df${'$'}clean <- str_to_lower({{str_remove_all}}(df${'$'}eng, {{"\\\\[.*?\\\\]"}}))\n\nresult <- df[, c("eng", "clean")]`, '<p><code>str_remove_all(글자, 규칙)</code>. R 에서는 <code>\\</code> 를 <b>두 번</b> 써서 <code>\\\\[</code> 로 적어요. <code>.*?</code> 는 "가장 짧게 아무 글자나".</p>', { py: '대괄호' }),
  X(2, '괄호 속 내용만 꺼내기', '<p><code>pun</code> 에서 소괄호 안의 글자만 꺼내 <code>inside</code> 열에 담으세요. 없으면 빈 값(NA)이에요.</p>',
    RX + `df${'$'}inside <- {{str_match}}(df${'$'}pun, "\\\\({{(.*?)}}\\\\)")[, 2]\n\nresult <- df[, c("pun", "inside")]`, '<p><code>str_match</code> 는 표를 돌려줘요. 1번 열은 찾은 전체 <code>(물리)</code>, 2번 열은 괄호로 묶은 부분 <code>물리</code>.</p>', { py: '괄호 속' }),
  X(2, 'ㅋㅋ 처럼 자음만 있는 글자 찾기', '<p><code>kor</code> 에 <b>자음이나 모음만 따로 쓴 글자</b>가 있으면 TRUE 인 <code>jamo</code> 열을 만드세요.</p>',
    RX + `df${'$'}jamo <- {{str_detect}}(df${'$'}kor, {{"[ㄱ-ㅎㅏ-ㅣ]"}})\n\nresult <- df[, c("kor", "jamo")]`, '<p>있는지 확인은 <code>str_detect(글자, 규칙)</code>. 완성된 한글은 <code>[가-힣]</code>, 자음은 <code>[ㄱ-ㅎ]</code>, 모음은 <code>[ㅏ-ㅣ]</code>.</p>', { py: 'ㅋㅋ' }),
  X(2, '숫자를 여섯 자리로 맞추기', '<p><code>num</code> 의 앞을 0으로 채워 <b>6자리 글자</b> <code>code</code> 를 만드세요.</p>',
    RX + `df${'$'}code <- {{str_pad}}(df${'$'}num, width = {{6}}, pad = {{"0"}})\n\nresult <- df[, c("num", "code")]`, '<p><code>str_pad(값, width = 자리 수, pad = "채울 글자")</code>. 기본이 왼쪽 채우기예요.</p>', { py: '숫자를' }),
  X(3, '혼자서: 세 열을 한 번에 정리', '<p>파일을 읽고 아래 세 열을 가진 표를 만드세요.</p><ul><li><code>eng</code>: 대괄호와 그 안을 지우고 <b>대문자</b>로</li><li><code>kor</code>: 완성된 한글(<code>가-힣</code>)이 <b>아닌</b> 글자는 모두 지우기</li><li><code>pun</code>: 소괄호·대괄호와 <b>그 안의 글자</b>, 마침표를 지우기</li></ul>',
    `{{df <- read.csv("regex_example_df.csv")\ndf${'$'}eng <- str_to_upper(str_remove_all(df${'$'}eng, "\\\\[.*?\\\\]"))\ndf${'$'}kor <- str_remove_all(df${'$'}kor, "[^가-힣]")\ndf${'$'}pun <- str_remove_all(df${'$'}pun, "\\\\(.*?\\\\)|\\\\[.*?\\\\]|\\\\.")\nresult <- df[, c("eng", "kor", "pun")]||${FREE}}}`, '<p><code>[^가-힣]</code> 의 <code>^</code> 는 "이것이 아닌". 여러 규칙은 <code>|</code> 로 이어요.</p>', { py: '혼자서' }),
];

// ---------- ③ ----------
const C = mk('score', '<code>class_scores.csv</code>: 학생 600명의 성적. <code>Stu_ID</code>, <code>grade</code>(학년 1~3), <code>class</code>(반 A~E), <code>gender</code>, 과목 5개(<code>Math, English, Science, Marketing, Writing</code>).', ['class_scores.csv']);
const CR = `df <- {{read.csv("class_scores.csv")}}\n`;
const SUB = `subjects <- c("Math", "English", "Science", "Marketing", "Writing")\n`;
const TD = { pk: ['dplyr', 'tidyr'] };
const score = [
  C(2, '1단계: 읽고 구조 파악하기', '<p>반마다 학생 수가 같은지 확인하세요. <b>행은 학년, 열은 반</b>인 표를 만드세요.</p>',
    CR + `\nresult <- df %>%\n  {{count(grade, class)}} %>%\n  pivot_wider(names_from = {{class}}, values_from = {{n}})`, '<p><code>count(열1, 열2)</code> 는 조합마다 줄 수를 <code>n</code> 에 담아요. <code>pivot_wider</code> 는 <code>names_from</code> 의 값을 열 이름으로 펼쳐요.</p>', { ...TD, py: '1단계' }),
  C(2, '2단계: 총점과 평균 만들기', '<p>과목 5개의 <b>총점</b> <code>total</code> 과 <b>평균</b> <code>avg</code> 열을 만들고, 총점이 높은 5명을 보세요(같으면 <code>Stu_ID</code> 작은 순).</p>',
    CR + SUB + `df${'$'}total <- {{rowSums}}(df[, subjects])\ndf${'$'}avg <- {{rowMeans}}(df[, subjects])\n\nresult <- df %>%\n  arrange({{desc(total)}}, Stu_ID) %>%\n  select(Stu_ID, grade, class, total, avg) %>%\n  head(5)`, '<p><code>rowSums</code>, <code>rowMeans</code> 는 <b>가로로</b>(한 학생 안에서) 계산해요. 세로는 <code>colSums</code>, <code>colMeans</code>.</p>', { py: '2단계' }),
  C(3, '3단계: 학년별 과목 평균표', '<p><b>과목이 행, 학년이 열</b>인 평균표를 만드세요. 먼저 <code>pivot_longer</code> 로 길게 만든 뒤 묶고, 다시 펼쳐요.</p>',
    CR + SUB + `\nresult <- df %>%\n  pivot_longer({{all_of(subjects)}}, names_to = "subject", values_to = "score") %>%\n  mutate(subject = factor(subject, levels = subjects)) %>%   # 과목 순서 지키기\n  group_by({{subject, grade}}) %>%\n  summarise(avg = round(mean(score), 1), .groups = "drop") %>%\n  pivot_wider(names_from = {{grade}}, values_from = {{avg}})`, '<p>과목 5열 → "과목, 점수" 두 열로 길게 → 과목과 학년으로 묶어 평균 → 학년을 열로 펼치기. <code>factor</code> 의 <code>levels</code> 가 순서를 정해요. 안 하면 알파벳순이 돼요.</p>', { ...TD, py: '3단계' }),
  C(3, '4단계: 반에서 몇 등?', '<p>같은 <b>학년과 반</b> 안에서 총점 순위를 매기고(높은 점수가 1등, 같으면 같은 등수), <b>1학년의 반 1등</b>을 반 순서로 보세요.</p>' + cols('<code>class</code>, <code>Stu_ID</code>, <code>total</code>'),
    CR + SUB + `df${'$'}total <- rowSums(df[, subjects])\n\n{{result <- df %>%\n  group_by(grade, class) %>%\n  mutate(rank = min_rank(desc(total))) %>%\n  ungroup() %>%\n  filter(grade == 1, rank == 1) %>%\n  arrange(class, Stu_ID) %>%\n  select(class, Stu_ID, total)||${FREE}}}`, '<p><code>group_by</code> 뒤의 <code>mutate</code> 는 줄 수를 그대로 두고 그룹 안에서 계산해요. 순위는 <code>min_rank(desc(total))</code>.</p>', { py: '4단계' }),
  C(3, '5단계: 도움이 필요한 학생 찾기', '<p>40점 미만인 과목이 <b>세 개 이상</b>인 학생이 학년마다 몇 명인지 구하세요.</p>' + cols('<code>grade</code>, 학생 수'),
    CR + SUB + `\n{{df$low <- rowSums(df[, subjects] < 40)\nresult <- df %>% filter(low >= 3) %>% count(grade)||${FREE}}}`, '<p><code>df[, subjects] &lt; 40</code> 은 칸마다 참/거짓이에요. <code>rowSums</code> 로 더하면 40점 미만 과목 수가 나와요.</p>', { py: '5단계' }),
  C(3, '6단계: 가장 잘하는 과목', '<p>학생마다 점수가 가장 높은 과목을 <code>best</code> 에 담고, 과목별 인원을 많은 순서로 세세요. 같으면 왼쪽 과목으로 해요.</p>',
    CR + SUB + `df${'$'}best <- subjects[{{max.col}}(df[, subjects], ties.method = {{"first"}})]\n\nresult <- df %>% {{count(best, sort = TRUE)}}`, '<p><code>max.col</code> 은 줄마다 가장 큰 값이 <b>몇 번째 열</b>인지 알려 줘요. 그 번호로 과목 이름을 꺼내요. <code>ties.method</code> 를 안 적으면 동점일 때 <b>아무거나</b> 골라 실행할 때마다 달라져요.</p>', { py: '6단계' }),
  C(4, '7단계: 이 차이, 말해도 될까?', '<p>과목별로 성별 평균 차이(F − M)와, 그 차이를 <b>과목 점수의 표준편차로 나눈 효과크기</b>를 구하세요. 0.2 보다 작으면 아주 작은 차이로 봐요.</p>' + cols('과목, 차이(소수 첫째 자리), 효과크기(소수 둘째 자리). 과목은 원래 순서'),
    CR + SUB + `\n{{f <- colMeans(df[df$gender == "F", subjects])\nm <- colMeans(df[df$gender == "M", subjects])\ns <- sapply(df[, subjects], sd)\nresult <- data.frame(과목 = subjects, 차이 = round(f - m, 1), 효과크기 = round((f - m) / s, 2))||${FREE}}}`, '<p>여학생 평균과 남학생 평균을 <code>colMeans</code> 로 각각 구해 빼요. 모두 0.2 보다 작으니 "성별로 큰 차이는 보이지 않는다"가 알맞은 결론이에요.</p>', { py: '7단계' }),
];

// ---------- ④ ----------
const B = mk('bike', '자전거 대여 기록과 날씨가 <b>두 파일</b>로 나뉘어 있어요. <code>bike_rental.csv</code>: <code>datetime</code>, <code>casual</code>(비회원), <code>registered</code>(회원), <code>count</code>(합계). <code>bike_weather.csv</code>: <code>date</code>, <code>hour</code>, <code>workingday</code>(근무일 1), <code>weather</code>(1 맑음 ~ 4 악천후), <code>temp</code>(기온) 등.', ['bike_rental.csv', 'bike_weather.csv']);
const BR = `rental <- {{read.csv("bike_rental.csv")}}\nweather <- {{read.csv("bike_weather.csv")}}\n`;
const BM = BR + `rental <- rental %>%\n  mutate(date = substr(datetime, 1, 10), hour = as.integer(substr(datetime, 12, 13)))\ndf <- rental %>% left_join(weather, by = {{c("date", "hour")}})\n`;
const bike = [
  B(2, '1단계: 두 파일의 열쇠 맞추기', '<p>한쪽은 <code>datetime</code> 하나, 다른 쪽은 <code>date</code> 와 <code>hour</code> 두 열이에요. <code>2011-01-01 05:00:00</code> 에서 날짜(1~10번째 글자)와 시(12~13번째 글자)를 잘라 <b>열쇠를 같게</b> 만드세요.</p>',
    BR + `\nrental <- rental %>%\n  mutate(date = substr(datetime, {{1, 10}}), hour = {{as.integer}}(substr(datetime, {{12, 13}})))\n\nresult <- rental %>% select(date, hour, count) %>% slice(5:7)`, '<p><code>substr(글자, 시작, 끝)</code> 은 <b>양쪽 끝이 모두</b> 들어가요. 날씨 쪽 <code>hour</code> 가 숫자라 이쪽도 <code>as.integer</code> 로 맞춰야 합쳐져요.</p>'),
  B(3, '2단계: 합치고 검산하기', '<p>합친 뒤 <b>줄 수, 날씨가 빈 줄, 대여 합계</b>가 괜찮은지 확인하세요. 검산 세 줄은 직접 써요.</p>',
    BM + `\n{{same_rows <- nrow(df) == nrow(rental)\nno_blank <- !any(is.na(df$weather))\nsame_sum <- sum(df$count) == sum(rental$count)||# 여기에 직접 써 보세요 (same_rows, no_blank, same_sum)\n}}\n\nresult <- data.frame(검사 = c("줄 수가 그대로", "날씨 빈 줄 없음", "대여 합계가 그대로"), 통과 = c(same_rows, no_blank, same_sum))`, '<p>합치기 전후의 <code>nrow</code> 와 <code>sum</code> 을 비교해요. <code>any(is.na(열))</code> 은 빈 값이 하나라도 있으면 TRUE, 앞에 <code>!</code> 를 붙이면 반대예요.</p>', { py: '2단계' }),
  B(3, '3단계: 근무일과 쉬는 날의 하루', '<p>근무일과 쉬는 날 각각 평균 대여 수가 <b>가장 많은 시각</b>을 찾으세요.</p>' + cols('<code>workingday</code>(0, 1), <code>hour</code>, 평균(반올림한 정수)'),
    BM + `\n{{result <- df %>%\n  group_by(workingday, hour) %>%\n  summarise(avg = mean(count), .groups = "drop") %>%\n  group_by(workingday) %>%\n  slice_max(avg, n = 1) %>%\n  ungroup() %>%\n  mutate(avg = round(avg))||${FREE}}}`, '<p>두 열로 묶어 평균 → 다시 <code>workingday</code> 로 묶어 <code>slice_max(avg, n = 1)</code>. 근무일은 퇴근 시간, 쉬는 날은 한낮이에요.</p>', { py: '3단계' }),
  B(3, '4단계: 시간대 선 그래프', '<p>x축은 시, y축은 평균 대여 수이고, 근무일과 쉬는 날을 <b>선 색</b>으로 나눈 그래프를 <code>p</code> 에 담으세요.</p><ul><li>제목 <code>시간대별 평균 대여 수</code>, x축 <code>시</code>, y축 <code>평균 대여 수</code></li></ul>',
    BM + `h <- df %>%\n  mutate(day = if_else(workingday == 1, "근무일", "쉬는 날")) %>%\n  group_by(day, hour) %>%\n  summarise(avg = mean(count), .groups = "drop")\n\n{{p <- ggplot(h, aes(x = hour, y = avg, color = day)) +\n  geom_line() +\n  labs(title = "시간대별 평균 대여 수", x = "시", y = "평균 대여 수")||${PFREE}}}`, '<p><code>aes(x = hour, y = avg, color = day)</code> 에 <code>geom_line()</code>. 색으로 나누면 선이 저절로 두 개가 돼요.</p>', chart),
  B(3, '5단계: 비 오면 누가 안 탈까', '<p>날씨별로 비회원과 회원의 평균 대여 수를 구하고 <b>맑은 날(1)을 100</b>으로 바꾸세요. 줄이 1개뿐인 날씨 4는 빼요.</p>' + cols('<code>weather</code>, <code>casual</code>, <code>registered</code> (소수 첫째 자리)'),
    BM + `\n{{result <- df %>%\n  filter(weather < 4) %>%\n  group_by(weather) %>%\n  summarise(casual = mean(casual), registered = mean(registered)) %>%\n  mutate(casual = round(casual / first(casual) * 100, 1), registered = round(registered / first(registered) * 100, 1))||${FREE}}}`, '<p>요약표의 첫 줄이 날씨 1이라 <code>first(열)</code> 로 나누면 돼요. 비회원이 날씨에 더 민감한지 보세요.</p>', { py: '5단계' }),
  B(4, '6단계: 이 월별 합계, 믿어도 될까?', '<p>연월마다 기록이 있는 <b>날짜 수</b>와 <b>마지막 일</b>을 구해, 처음 3개월만 보세요.</p>' + cols('연월(<code>2011-01</code> 형식), 날짜 수, 마지막 일'),
    `rental <- {{read.csv("bike_rental.csv")}}\n\n{{result <- rental %>%\n  mutate(month = substr(datetime, 1, 7), date = substr(datetime, 1, 10), day = as.integer(substr(datetime, 9, 10))) %>%\n  group_by(month) %>%\n  summarise(n_day = n_distinct(date), last_day = max(day)) %>%\n  head(3)||${FREE}}}`, '<p>서로 다른 날짜 수는 <code>n_distinct</code>. 매달 <b>19일까지만</b> 있어요! 이걸 모르고 "월 매출"이라고 쓰면 큰 실수예요.</p>', { files: ['bike_rental.csv'], py: '6단계' }),
  B(4, '7단계: 1년 사이 얼마나 컸나', '<p>두 해 모두 1~19일이니 <b>같은 달끼리는</b> 비교할 수 있어요. 월별 2011년, 2012년 합계와 증가율(%)을 구해 증가율이 큰 3개월을 보세요.</p>' + cols('월(숫자), 2011년, 2012년, 증가율(소수 첫째 자리)'),
    `rental <- {{read.csv("bike_rental.csv")}}\n\n{{result <- rental %>%\n  mutate(year = substr(datetime, 1, 4), month = as.integer(substr(datetime, 6, 7))) %>%\n  group_by(month, year) %>%\n  summarise(total = sum(count), .groups = "drop") %>%\n  pivot_wider(names_from = year, values_from = total, names_prefix = "y") %>%\n  mutate(growth = round((y2012 / y2011 - 1) * 100, 1)) %>%\n  arrange(desc(growth)) %>%\n  head(3)||${FREE}}}`, '<p>열 이름이 숫자로 시작하면 쓰기 불편해서 <code>names_prefix = "y"</code> 로 앞에 글자를 붙여요. 그러면 <code>y2012 / y2011</code> 로 계산할 수 있어요.</p>', { files: ['bike_rental.csv'], ...TD, py: '7단계' }),
];

// ---------- ⑤ ----------
const A = mk('aws', '<code>AWS_sample.txt</code>: 2016년 7~10월 두 지점의 시간별 관측. <code>AWS_ID</code>(108 서울, 143 대구), <code>TM</code>(날짜와 시), <code>TA</code>(기온 ℃), <code>Wind</code>(풍속 m/s).', ['AWS_sample.txt']);
const AR = `aws <- read.csv({{"AWS_sample.txt", sep = "#"}})\n`;
const AD = AR + `aws <- aws %>% mutate(\n  city = if_else(AWS_ID == 108, "서울", "대구"),\n  date = substr(TM, 1, 10),\n  month = as.integer(substr(TM, 6, 7)),\n  hour = as.integer(substr(TM, 12, 13))\n)\n`;
const aws = [
  A(2, '1단계: 읽고 새 열 만들기', '<p><code>TM</code> 은 <code>2016-07-01 00</code> 같은 글자예요. 도시 이름, 날짜, 월, 시를 꺼내세요.</p>',
    AR + `\naws <- aws %>% mutate(\n  city = {{if_else}}(AWS_ID == 108, "서울", "대구"),\n  date = substr(TM, {{1, 10}}),\n  month = as.integer(substr(TM, {{6, 7}})),\n  hour = as.integer(substr(TM, {{12, 13}}))\n)\n\nresult <- aws %>% select(city, date, month, hour, TA) %>% head(3)`, '<p><code>if_else(조건, 참일 때, 거짓일 때)</code>, <code>substr(글자, 시작, 끝)</code>. R 은 글자 번호를 <b>1부터</b> 세요.</p>'),
  A(3, '2단계: 빠진 시간은 없을까', '<p>도시별로 <b>실제 줄 수</b>와 처음부터 끝까지 <b>있어야 할 줄 수</b>를 비교하세요.</p>',
    AR + `aws${'$'}city <- if_else(aws${'$'}AWS_ID == 108, "서울", "대구")\naws${'$'}time <- as.POSIXct(aws${'$'}TM, format = {{"%Y-%m-%d %H"}}, tz = "UTC")\n\nresult <- aws %>%\n  group_by(city) %>%\n  summarise(actual = {{n()}}, expected = as.numeric(difftime(max(time), min(time), units = {{"hours"}})) + 1)`, '<p><code>%Y-%m-%d %H</code> 로 날짜와 시를 읽어요. <code>difftime(끝, 처음, units = "hours")</code> 는 간격 수라서 <b>+1</b> 하면 줄 수예요.</p>', { py: '2단계' }),
  A(3, '3단계: 가장 더웠던 날', '<p>도시마다 하루 <b>최고 기온</b>이 가장 높았던 날을 찾으세요(같으면 빠른 날짜).</p>' + cols('<code>city</code>, <code>date</code>, 최고 기온. <code>city</code> 가나다순'),
    AD + `\n{{result <- aws %>%\n  group_by(city, date) %>%\n  summarise(max = max(TA), .groups = "drop") %>%\n  arrange(city, desc(max), date) %>%\n  group_by(city) %>%\n  slice(1) %>%\n  ungroup()||${FREE}}}`, '<p>묶기 → 정렬 → 도시마다 <code>slice(1)</code>. "그룹별 1등"은 늘 이 틀이에요.</p>'),
  A(4, '4단계: 폭염일과 열대야 세기', '<p>하루 최고 기온이 <b>33℃ 이상</b>이면 폭염일, 최저 기온이 <b>25℃ 이상</b>이면 열대야로 세어 보세요.</p>' + cols('<code>city</code>, 폭염일, 열대야') + '<p class="muted">기상청의 공식 기준은 이보다 까다로워요. 시간별 값만으로 센 것이라 공식 통계와 다를 수 있어요.</p>',
    AD + `\n{{result <- aws %>%\n  group_by(city, date) %>%\n  summarise(max = max(TA), min = min(TA), .groups = "drop") %>%\n  group_by(city) %>%\n  summarise(폭염일 = sum(max >= 33), 열대야 = sum(min >= 25))||${FREE}}}`, '<p>두 번 묶어요. ① 도시와 날짜로 최고·최저 → ② 도시로 묶어 조건에 맞는 날 세기. <code>sum(조건)</code> 은 참의 개수예요.</p>', { py: '4단계' }),
  A(3, '5단계: 월별 평균 기온 막대그래프', '<p>7~10월의 월평균 기온을 도시별로 <b>나란히</b> 그려 <code>p</code> 에 담으세요. x는 <code>factor(month)</code> 로 해요.</p><ul><li>제목 <code>월평균 기온</code>, x축 <code>월</code>, y축 <code>기온(℃)</code></li></ul>',
    AD + `m <- aws %>% group_by(city, month) %>% summarise(avg = mean(TA), .groups = "drop")\n\n{{p <- ggplot(m, aes(x = factor(month), y = avg, fill = city)) +\n  geom_col(position = "dodge") +\n  labs(title = "월평균 기온", x = "월", y = "기온(℃)")||${PFREE}}}`, '<p><code>geom_col(position = "dodge")</code> 가 나란히 놓기예요. 안 적으면 위로 쌓여서 기온이 더해진 것처럼 보여요.</p>', chart),
  A(4, '6단계: 하루 중 언제 가장 더울까', '<p>8월만 골라 도시별로 <b>평균 기온이 가장 높은 시</b>와 <b>가장 낮은 시</b>를 찾으세요.</p>' + cols('<code>city</code>, 더운 시, 시원한 시'),
    AD + `\n{{result <- aws %>%\n  filter(month == 8) %>%\n  group_by(city, hour) %>%\n  summarise(avg = mean(TA), .groups = "drop") %>%\n  group_by(city) %>%\n  summarise(hot = hour[which.max(avg)], cool = hour[which.min(avg)])||${FREE}}}`, '<p><code>which.max(avg)</code> 는 가장 큰 값의 <b>위치</b>예요. <code>hour[그 위치]</code> 로 시를 꺼내요.</p>', { py: '6단계' }),
];

// ---------- ⑥ ----------
const D = mk('dia', '<code>diamonds.csv</code>: 다이아몬드 53,940개. <code>carat</code>(무게), <code>cut</code>(세공 등급: Fair &lt; Good &lt; Very Good &lt; Premium &lt; Ideal), <code>price</code>(달러), <code>x, y, z</code>(길이·너비·깊이 mm).', ['diamonds.csv']);
const DR = `dia <- {{read.csv("diamonds.csv")}}\n`;
const DC = DR + `order <- c("Fair", "Good", "Very Good", "Premium", "Ideal")\ndia <- dia %>%\n  distinct() %>%\n  filter(x > 0, y > 0, z > 0, y < 20, z < 20) %>%\n  mutate(cut = factor(cut, levels = order))\n`;
const dia = [
  D(2, '1단계: 있을 수 없는 값 찾기', '<p>길이가 0인 보석은 없어요. <code>x, y, z</code> 열마다 <b>0인 줄 수</b>와 <b>20mm 가 넘는 줄 수</b>를 세세요.</p>',
    DR + `size <- dia[, c("x", "y", "z")]\n\nresult <- data.frame(열 = c("x", "y", "z"), 영인줄 = {{colSums(size == 0)}}, 이십초과 = {{colSums(size > 20)}})`, '<p>표 전체를 한 번에 비교하고 <code>colSums(size == 0)</code> 으로 열마다 세요.</p>', { py: '1단계' }),
  D(3, '2단계: 정제하고 몇 줄 버렸는지 적기', '<p>① 완전히 같은 줄 하나만 남기기 → ② <code>x, y, z</code> 중 하나라도 0이거나, <code>y</code> 나 <code>z</code> 가 20 이상인 줄 버리기. 남은 줄 수를 기록하세요.</p>',
    DR + `n0 <- nrow(dia)\n\n{{dia <- dia %>% distinct()\nn1 <- nrow(dia)\ndia <- dia %>% filter(x > 0, y > 0, z > 0, y < 20, z < 20)\nn2 <- nrow(dia)||# 여기에 직접 써 보세요 (n1, n2 를 만드세요)\n}}\n\nresult <- data.frame(단계 = c("원본", "중복 제거", "크기 오류 제거"), 남은줄 = c(n0, n1, n2))`, '<p>중복 제거는 <code>distinct()</code>. <code>filter</code> 에 조건을 쉼표로 이으면 <b>모두 만족</b>하는 줄만 남아요.</p>', { py: '2단계' }),
  D(3, '3단계: 수수께끼. 좋은 세공이 더 싸다?', '<p>세공 등급별 <b>가격 중앙값</b>을 등급이 낮은 것부터 구하세요. 가장 좋은 Ideal 이 가장 싸게 나와요!</p>',
    DC + `\nresult <- dia %>%\n  group_by({{cut}}) %>%\n  summarise(price = {{median(price)}})`, '<p>위에서 <code>factor(cut, levels = order)</code> 로 순서를 정해 두어서 저절로 등급 순서가 돼요.</p>', { py: '3단계' }),
  D(3, '4단계: 범인 찾기', '<p>등급별로 <b>무게(carat)의 중앙값</b>도 함께 보세요.</p>' + cols('<code>cut</code>, 가격 중앙값, 무게 중앙값, 줄 수. 등급이 낮은 것부터'),
    DC + `\n{{result <- dia %>%\n  group_by(cut) %>%\n  summarise(price = median(price), carat = median(carat), n = n())||${FREE}}}`, '<p><code>summarise</code> 안에 여러 개를 쉼표로 이어요. Ideal 은 <b>작은 보석</b>이 많아서 쌌던 거예요. 이런 숨은 원인을 <b>교란 변수</b>라고 해요.</p>', { py: '4단계' }),
  D(4, '5단계: 무게를 맞춰 다시 비교', '<p>무게가 <b>1.00 이상 1.10 미만</b>인 것만 골라 등급별 가격 중앙값과 개수를 다시 구하세요. 결론이 달라지는지 보세요.</p>',
    DC + `\n{{result <- dia %>%\n  filter(carat >= 1.0, carat < 1.1) %>%\n  group_by(cut) %>%\n  summarise(price = median(price), n = n())||${FREE}}}`, '<p>비교하려는 것 말고 <b>나머지 조건을 비슷하게</b> 맞추는 게 공정한 비교예요. 이제 Ideal 이 가장 비싸고 Fair 가 가장 싸요.</p>', { py: '5단계' }),
  D(3, '6단계: 두 그래프로 이야기하기', '<p><b>전체</b>와 <b>1캐럿대만</b>을 칸으로 나눠(<code>facet_wrap</code>) 등급별 가격 중앙값 막대를 그려 <code>p</code> 에 담으세요. 묶어 둔 표 <code>g</code> 를 쓰면 돼요.</p><ul><li>제목 <code>세공 등급과 가격</code>, x축 <code>세공</code>, y축 <code>가격 중앙값</code></li></ul>',
    DC + `g <- bind_rows(\n  dia %>% mutate(range = "전체"),\n  dia %>% filter(carat >= 1.0, carat < 1.1) %>% mutate(range = "1캐럿대만")\n) %>%\n  group_by(range, cut) %>%\n  summarise(price = median(price), .groups = "drop")\n\n{{p <- ggplot(g, aes(x = cut, y = price)) +\n  geom_col() +\n  facet_wrap(~ range) +\n  labs(title = "세공 등급과 가격", x = "세공", y = "가격 중앙값")||${PFREE}}}`, '<p><code>facet_wrap(~ range)</code> 가 <code>range</code> 값마다 칸을 나눠요. 두 칸을 나란히 두면 말로 설명하지 않아도 결론이 보여요.</p>', chart),
  D(4, '7단계: 1캐럿의 벽', '<p><b>0.95~0.99</b> 캐럿과 <b>1.00~1.04</b> 캐럿(양쪽 끝 포함)의 개수와 가격 중앙값을 비교하세요.</p>' + cols('구간(<code>0.95~0.99</code>, <code>1.00~1.04</code>), 개수, 중앙값'),
    DC + `\n{{result <- dia %>%\n  filter(carat >= 0.95, carat <= 1.04) %>%\n  mutate(range = if_else(carat <= 0.99, "0.95~0.99", "1.00~1.04")) %>%\n  group_by(range) %>%\n  summarise(n = n(), price = median(price))||${FREE}}}`, '<p>먼저 0.95~1.04 를 고르고 <code>if_else</code> 로 구간 이름을 붙여 묶어요. 0.95~0.99 캐럿이 아주 드물어요. 1캐럿을 넘기려고 맞춰 깎기 때문이라고 짐작할 수 있어요.</p>', { py: '7단계' }),
];

// ---------- ⑦ ----------
const I = mk('iris', '붓꽃 150송이. 꽃받침(<code>Sepal</code>)과 꽃잎(<code>Petal</code>)의 길이·너비(cm)로 종류 <code>Species</code> 를 맞혀요.', ['iris.csv'], ['rpart']);
const IR = `df <- {{read.csv("iris.csv")}}\ndf${'$'}Species <- factor(df${'$'}Species)\n`;
const IS = IR + `\nset.seed(1)                       # 다시 실행해도 같은 줄이 뽑히게\ntest_id <- sample(nrow(df), 45)   # 45줄을 시험용으로\ntrain <- df[-test_id, ]\ntest <- df[test_id, ]\n`;
const iris = [
  I(2, '1단계: 엑셀로 받았다면', '<p>이번에는 <b>엑셀 파일</b>이에요. 읽어서 종류별 평균을 구하세요. 어떤 열이 종류를 가장 잘 나눌까요?</p>',
    `df <- {{read_excel("iris.xlsx")}}\n\nresult <- df %>%\n  group_by({{Species}}) %>%\n  summarise(across({{everything()}}, ~ round(mean(.x), 2)))`, '<p><code>across(everything(), 함수)</code> 는 남은 모든 열에 같은 계산을 해요. 꽃잎(Petal) 평균이 종류마다 크게 달라요.</p>', { files: ['iris.xlsx'], pk: ['readxl', 'dplyr'], py: '1단계' }),
  I(2, '2단계: 훈련용과 시험용 나누기', '<p>모델은 <b>안 본 자료</b>로 채점해야 해요. 150줄에서 45줄을 뽑아 시험용으로 떼어 놓으세요.</p>',
    IR + `\nset.seed(1)                       # 다시 실행해도 같은 줄이 뽑히게\ntest_id <- {{sample}}(nrow(df), 45)\ntrain <- df[{{-test_id}}, ]\ntest <- df[{{test_id}}, ]\n\nresult <- data.frame(묶음 = c("훈련", "시험"), 줄수 = c(nrow(train), nrow(test)))`, '<p><code>sample(150, 45)</code> 는 1~150 에서 번호 45개를 뽑아요. 번호 앞에 <code>-</code> 를 붙이면 "그 줄만 빼고"예요.</p>'),
  I(3, '3단계: 결정 트리로 맞히기', '<p><b>결정 트리</b>는 "꽃잎 길이가 2.5보다 짧은가?" 같은 질문을 이어 가며 답을 찾는 모델이에요. 학습하고 훈련·시험 정확도를 구하세요.</p>',
    IS + `\nmodel <- {{rpart}}(Species ~ ., data = {{train}}, method = "class")\n\nacc <- function(d) mean({{predict(model, d, type = "class")}} == d${'$'}Species)\n\nresult <- data.frame(무엇 = c("훈련 정확도", "시험 정확도"), 값 = round(c(acc(train), acc({{test}})), 3))`, '<p><code>답 ~ .</code> 은 "나머지 열을 모두 단서로"라는 뜻이에요. 예측은 <code>predict(모델, 표, type = "class")</code>. 맞았는지(참/거짓)의 평균이 정확도예요.</p>'),
  I(3, '4단계: 어떤 걸 헷갈렸나', '<p>시험 자료의 <b>혼동 행렬</b>을 만드세요. 행은 진짜 종류, 열은 예측한 종류예요.</p>',
    IS + `model <- rpart(Species ~ ., data = train, method = "class")\n\npred <- {{predict(model, test, type = "class")}}\ntab <- table({{test${'$'}Species, pred}})\n\nresult <- data.frame(진짜 = rownames(tab), as.data.frame.matrix(tab))`, '<p><code>table(진짜, 예측)</code>. 대각선이 맞힌 수예요. setosa 는 쉽고 나머지 둘이 서로 헷갈려요.</p>'),
  I(4, '5단계: 답을 모른다면? 묶어 보기', '<p>종류를 <b>모른다고 치고</b> K-평균으로 세 묶음을 만든 뒤 실제 종류와 비교하세요. 먼저 <b>표준화</b>해요.</p>',
    IR + `\nZ <- {{scale}}(df[, 1:4])\nset.seed(1)\nkm <- {{kmeans}}(Z, centers = {{3}}, nstart = 10)\n\ntab <- table(df${'$'}Species, km${'$'}{{cluster}})\nresult <- data.frame(종류 = rownames(tab), as.data.frame.matrix(tab))`, '<p><code>scale()</code> 은 열마다 평균 0, 표준편차 1로 맞춰요. 묶음 번호는 순서에 뜻이 없어요. setosa 는 한 묶음이 되고 나머지 둘은 섞여요.</p>', { pk: [] }),
];

// ---------- ⑧ ----------
const P = mk('pima', '<code>diabetes.csv</code>: 여성 768명의 검사 결과. <code>Glucose</code>(혈당), <code>BloodPressure</code>, <code>SkinThickness</code>, <code>Insulin</code>, <code>BMI</code>, <code>Age</code> 등으로 <code>Outcome</code>(당뇨 1)을 맞혀요. 공부용 자료이고 실제 진단에는 쓸 수 없어요.', ['diabetes.csv']);
const PR = `df <- {{read.csv("diabetes.csv")}}\n`;
const ZERO = `zero_cols <- c("Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI")\n`;
const PNA = PR + ZERO + `df[zero_cols][df[zero_cols] == 0] <- NA\n`;
const PS = PNA + `\nset.seed(1)\ntest_id <- sample(nrow(df), 230)\ntrain <- df[-test_id, ]\ntest <- df[test_id, ]\n\nfor (col in zero_cols) {\n  m <- median(train[[col]], na.rm = TRUE)   # 훈련 자료에서만 구한 중앙값\n  train[[col]][is.na(train[[col]])] <- m\n  test[[col]][is.na(test[[col]])] <- m\n}\n`;
const AUC = `\nauc <- function(y, prob) {   # 1인 사람이 0인 사람보다 높은 확률을 받은 비율\n  r <- rank(prob)\n  n1 <- sum(y == 1); n0 <- sum(y == 0)\n  (sum(r[y == 1]) - n1 * (n1 + 1) / 2) / (n1 * n0)\n}\n`;
const pima = [
  P(2, '1단계: 숨은 빈칸 찾기', '<p>혈압이나 BMI 가 <b>0인 사람</b>은 있을 수 없어요. 0이 사실은 "안 잰 것"이에요. 다섯 열의 0 개수와 비율(%)을 많은 순서로 보세요.</p>',
    PR + ZERO + `n <- {{colSums}}(df[, zero_cols] == 0)\n\nresult <- data.frame(열 = zero_cols, 개수 = n, 비율 = round(n / {{nrow(df)}} * 100, 1)) %>% arrange({{desc(개수)}})`, '<p>인슐린은 절반 가까이가 안 잰 값이에요. <code>Pregnancies</code>(임신 횟수)의 0은 진짜 0이라 건드리면 안 돼요.</p>', { py: '1단계' }),
  P(3, '2단계: 0을 빈 값으로 바꾸기', '<p>다섯 열의 0을 <code>NA</code> 로 바꾸고, 바꾸기 <b>전과 후의 평균</b>을 비교하세요.</p>',
    PR + ZERO + `before <- colMeans(df[, zero_cols])\n\ndf[zero_cols][df[zero_cols] == 0] <- {{NA}}\nafter <- colMeans(df[, zero_cols], {{na.rm = TRUE}})\n\nresult <- data.frame(열 = zero_cols, 전 = round(before, 1), 후 = round(after, 1))`, '<p>R 은 빈 값이 하나라도 있으면 평균이 <code>NA</code> 가 돼요. <code>na.rm = TRUE</code> 로 빼고 계산해요. (pandas 는 알아서 빼는 것과 달라요)</p>', { py: '2단계' }),
  P(3, '3단계: 당뇨인 사람은 무엇이 다를까', '<p>당뇨 여부별 중앙값과 <b>몇 배 차이</b>인지 큰 순서로 보세요.</p>' + cols('열 이름, 정상, 당뇨, 배수(소수 둘째 자리). 대상은 <code>check</code>'),
    PNA + `check <- c(zero_cols, "Age")\n\n{{med <- function(d) sapply(d[, check], median, na.rm = TRUE)\nok <- med(df[df$Outcome == 0, ])\nsick <- med(df[df$Outcome == 1, ])\nresult <- data.frame(열 = check, 정상 = ok, 당뇨 = sick, 배수 = round(sick / ok, 2)) %>% arrange(desc(배수))||${FREE}}}`, '<p><code>sapply(표, median, na.rm = TRUE)</code> 는 열마다 중앙값을 구해요. 정상과 당뇨로 나눠 두 번 계산해 나누면 배수예요.</p>', { py: '3단계' }),
  P(3, '4단계: 새지 않게 빈칸 채우고 학습하기', '<p>빈칸을 채울 중앙값도 <b>훈련 자료에서만</b> 구해야 해요. 그다음 로지스틱 회귀 <code>glm</code> 으로 학습해 시험 정확도를 구하세요.</p>',
    PNA + `\nset.seed(1)\ntest_id <- sample(nrow(df), 230)\ntrain <- df[-test_id, ]\ntest <- df[test_id, ]\n\nfor (col in zero_cols) {\n  m <- median({{train}}[[col]], na.rm = TRUE)\n  train[[col]][is.na(train[[col]])] <- m\n  test[[col]][is.na(test[[col]])] <- {{m}}\n}\n\nmodel <- glm(Outcome ~ ., data = train, family = {{binomial}})\nprob <- predict(model, test, type = {{"response"}})\n\nbase <- max(mean(test${'$'}Outcome), 1 - mean(test${'$'}Outcome))   # 한쪽으로만 찍었을 때\nresult <- data.frame(방법 = c("한쪽으로 찍기", "모델"), 정확도 = round(c(base, mean((prob >= 0.5) == test${'$'}Outcome)), 3))`, '<p>시험 자료의 빈칸도 <b>훈련에서 구한 m</b>으로 채워요. 확률을 받으려면 <code>type = "response"</code> 를 꼭 적어요.</p>'),
  P(4, '5단계: 놓친 환자는 몇 명?', '<p>확률 기준을 0.5 와 0.3 으로 바꿔 <b>재현율</b>(환자 중 찾은 비율)과 <b>정밀도</b>(환자라고 한 사람 중 맞은 비율)를 비교하세요.</p>',
    PS + `model <- glm(Outcome ~ ., data = train, family = binomial)\nprob <- predict(model, test, type = "response")\ny <- test${'$'}Outcome\n\ncheck <- function(cut) {\n  pred <- prob {{>= cut}}\n  data.frame(기준 = cut, 재현율 = round(mean(pred[{{y == 1}}]), 3), 정밀도 = round(mean(y[{{pred}}]), 3), 놓친환자 = sum(y == 1 & !pred))\n}\n\nresult <- rbind(check(0.5), {{check(0.3)}})`, '<p>재현율은 진짜 환자(<code>y == 1</code>)만 골라 환자라고 한 비율, 정밀도는 환자라고 한 사람만 골라 진짜인 비율이에요. 실무에서는 기준을 시험 자료가 아니라 따로 떼어 둔 자료로 골라요.</p>'),
  P(4, '6단계: 두 모델 비교하기', '<p>로지스틱과 결정 트리를 <b>AUC</b>로 비교하세요. AUC 는 "환자에게 더 높은 확률을 준 정도"로 0.5 면 찍기, 1이면 완벽이에요. 계산 함수 <code>auc</code> 는 만들어 두었어요.</p>',
    PS + AUC + `\ntrain${'$'}Outcome <- factor(train${'$'}Outcome)\nm1 <- {{glm}}(Outcome ~ ., data = train, family = binomial)\nm2 <- {{rpart}}(Outcome ~ ., data = train, method = "class")\n\np1 <- predict(m1, test, type = "response")\np2 <- predict(m2, test, type = "prob")[, {{"1"}}]   # 당뇨(1)일 확률\n\nresult <- data.frame(모델 = c("로지스틱", "결정 트리"), AUC = round(c(auc(test${'$'}Outcome, p1), {{auc(test${'$'}Outcome, p2)}}), 3))`, '<p>트리의 <code>type = "prob"</code> 는 0과 1의 확률을 두 열로 줘요. <code>[, "1"]</code> 로 당뇨 쪽만 꺼내요. 한 번 나눈 결과라 다른 번호로 나누면 조금 달라질 수 있어요.</p>', { pk: ['dplyr', 'rpart'] }),
  P(4, '7단계: 무엇을 보고 판단했나', '<p>훈련 자료의 단서를 <b>표준화</b>해 로지스틱을 학습하고 계수를 큰 순서로 보세요.</p>' + cols('열 이름, 계수(소수 둘째 자리)'),
    PS + `\nX <- as.data.frame({{scale}}(train[, names(train) != "Outcome"]))\nmodel <- glm(train${'$'}Outcome ~ ., data = X, family = binomial)\n\nb <- {{coef(model)}}[-1]   # 첫 번째(절편)는 빼기\nresult <- data.frame(열 = names(b), 계수 = round(b, 2)) %>% arrange({{desc(계수)}})`, '<p>표준화하면 단위가 같아져 계수끼리 비교할 수 있어요. <code>summary(model)</code> 을 찍으면 p값도 보여요. 계수가 크다고 <b>원인</b>이라는 뜻은 아니에요.</p>'),
];

// ---------- ⑨ ----------
const K = mk('bank', '<code>bank.csv</code>: 은행이 고객 4,521명에게 전화로 정기예금을 권한 기록. <code>job</code>, <code>balance</code>(잔액), <code>housing</code>·<code>loan</code>(대출), <code>duration</code>(통화 시간, 초), <code>poutcome</code>(지난 캠페인 결과), <code>y</code>(가입 yes/no).', ['bank.csv']);
const KR = `bank <- read.csv({{"bank.csv", sep = ";"}})\nbank${'$'}y <- as.integer(bank${'$'}y == "yes")   # 가입 1, 아니면 0\n`;
const KS = KR + AUC + `\nset.seed(1)\ntest_id <- sample(nrow(bank), 1356)\ntrain <- bank[-test_id, ]\ntest <- bank[test_id, ]\n`;
const KF = `y ~ age + balance + campaign + previous + job + marital + education + housing + loan + contact + month + poutcome`;
const bank = [
  K(2, '1단계: 읽고 가입률 보기', '<p>세미콜론 파일이에요. 읽고 <code>y</code> 를 1과 0으로 바꾼 뒤 가입률(%)을 구하세요.</p>',
    `bank <- read.csv({{"bank.csv", sep = ";"}})\nbank${'$'}y <- as.integer({{bank${'$'}y == "yes"}})\n\nresult <- data.frame(고객 = nrow(bank), 가입 = sum(bank${'$'}y), 가입률 = round({{mean(bank${'$'}y)}} * 100, 1))`, '<p>1과 0으로 바꾸면 <code>sum</code> 이 가입자 수, <code>mean</code> 이 가입률이에요. 가입이 드물어서 <b>정확도로 채점하면 안 되는</b> 자료예요.</p>', { py: '1단계' }),
  K(3, '2단계: unknown 도 빈칸이다', '<p>열마다 <code>unknown</code> 의 비율(%)을 구해 0보다 큰 것만 많은 순서로 보세요.</p>' + cols('열 이름, 비율(소수 첫째 자리)'),
    KR + `\n{{rate <- colMeans(bank == "unknown") * 100\nrate <- sort(rate[rate > 0], decreasing = TRUE)\nresult <- data.frame(열 = names(rate), unknown = round(rate, 1))||${FREE}}}`, '<p><code>colMeans(bank == "unknown")</code> 이면 열마다 비율이 나와요. <code>poutcome</code> 의 unknown 은 대부분 처음 연락한 고객이라 그 자체가 정보예요.</p>', { py: '2단계' }),
  K(3, '3단계: 누가 잘 가입하나', '<p>지난 캠페인 결과(<code>poutcome</code>)별 고객 수와 가입률(%)을 가입률이 높은 순서로 보세요.</p>' + cols('<code>poutcome</code>, 고객 수, 가입률(소수 첫째 자리)'),
    KR + `\n{{result <- bank %>%\n  group_by(poutcome) %>%\n  summarise(n = n(), rate = round(mean(y) * 100, 1)) %>%\n  arrange(desc(rate))||${FREE}}}`, '<p>한 번 성공한 고객은 또 성공할 가능성이 높아요. 늘 <b>인원수도 함께</b> 보세요.</p>', { py: '3단계' }),
  K(3, '4단계: 너무 좋은 단서를 의심하기', '<p>통화 시간 <code>duration</code> 을 짧은 순서로 네 묶음으로 나눠(<code>ntile</code>) 가입률을 보세요. 이 단서를 <b>모델에 써도 될까요?</b></p>',
    KR + `\nresult <- bank %>%\n  mutate(group = {{ntile(duration, 4)}}) %>%\n  group_by(group) %>%\n  summarise(rate = round({{mean(y)}} * 100, 1))`, '<p>쓰면 안 돼요! 통화 시간은 <b>전화를 끝내야</b> 알 수 있어요. 누구에게 전화할지 정할 때는 없는 정보죠. 이렇게 미래의 정보가 섞이는 것을 <b>데이터 누수</b>라고 해요.</p>'),
  K(4, '5단계: 누수가 있을 때와 없을 때', '<p>로지스틱 회귀에 <code>duration</code> 을 <b>뺐을 때와 넣었을 때</b>의 시험 AUC 를 비교하세요. 넣으면 점수는 훌륭하지만 실제로는 쓸 수 없는 점수예요.</p>',
    KS + `\nf1 <- ${KF}\nf2 <- update(f1, . ~ . + {{duration}})   # f1 에 단서 하나 더하기\n\nscore <- function(f) {\n  model <- glm(f, data = {{train}}, family = binomial)\n  round(auc(test${'$'}y, predict(model, {{test}}, type = "response")), 3)\n}\n\nresult <- data.frame(모델 = c("duration 빼고", "duration 넣고"), AUC = c({{score(f1), score(f2)}}))`, '<p>R 의 <code>glm</code> 은 글자 열을 저절로 0/1 열로 펼쳐 줘요. 점수가 갑자기 좋아지면 <b>"예측하는 순간에 이 값을 알 수 있나?"</b>를 물어보세요.</p>'),
  K(5, '6단계: 전화 20%로 몇 명을 잡을까', '<p>시험 고객 중 <b>확률이 높은 20%</b>에게만 전화할 수 있어요. 무작위로 걸 때와 비교하세요.</p>' + cols('전화 수, 그중 가입률(%, 소수 첫째 자리), 시험 고객 전체 가입률(%, 소수 첫째 자리), 배수(반올림 전 두 가입률을 나눈 값, 소수 둘째 자리), 전체 가입자 중 잡은 비율(%, 소수 첫째 자리)') + '<p class="muted">전화 수는 <code>floor(시험 고객 수 * 0.2)</code></p>',
    KS + `model <- glm(${KF}, data = train, family = binomial)\ntest${'$'}prob <- predict(model, test, type = "response")\n\n{{t <- test %>% arrange(desc(prob))\nn <- floor(nrow(t) * 0.2)\ntop <- head(t, n)\nresult <- data.frame(전화 = n, 가입률 = round(mean(top$y) * 100, 1), 전체가입률 = round(mean(t$y) * 100, 1),\n                     배수 = round(mean(top$y) / mean(t$y), 2), 잡은비율 = round(sum(top$y) / sum(t$y) * 100, 1))||${FREE}}}`, '<p>확률 순으로 정렬하고 위에서 n명을 잘라요. AUC 보다 "<b>전화 20%로 가입자의 몇 %를 잡는다</b>"가 팀장님께 훨씬 잘 통하는 말이에요.</p>'),
];

// ---------- ⑩ ----------
const Q = mk('demand', '<code>bike.json</code>: 2011~2012년 시간별 자전거 대여. <code>datetime</code>, <code>workingday</code>, <code>weather</code>, <code>temp</code>, <code>humidity</code>, <code>casual</code>, <code>registered</code>, <code>count</code>(맞힐 값). 기록은 매달 1~19일만 있어요.', ['bike.json'], ['jsonlite', 'dplyr']);
const QR = `bike <- {{fromJSON("bike.json")}}\n`;
const QF = QR + `bike <- bike %>% mutate(\n  hour = as.integer(substr(datetime, 12, 13)),\n  month = as.integer(substr(datetime, 6, 7)),\n  year = as.integer(substr(datetime, 1, 4))\n)\ntrain <- bike %>% filter(datetime < "2012-09-01")\ntest <- bike %>% filter(datetime >= "2012-09-01")\n`;
const QFF = `count ~ hour + month + year + workingday + weather + temp + humidity`;
const RFP = { pk: ['jsonlite', 'dplyr', 'randomForest'] };
const FOREST = d => `randomForest(${QFF},\n                      data = ${d}, ntree = 30, nodesize = 10)`;
const demand = [
  Q(2, '1단계: JSON 읽고 시간 단서 만들기', '<p>날짜 글자에서 시, 월, 연도를 꺼내 새 열로 만드세요.</p>',
    QR + `\nbike <- bike %>% mutate(\n  hour = as.integer(substr(datetime, {{12, 13}})),\n  month = as.integer(substr(datetime, {{6, 7}})),\n  year = as.integer(substr(datetime, {{1, 4}}))\n)\n\nresult <- bike %>% select(year, month, hour, count) %>% tail(3)`, '<p><code>2011-01-01 05:00:00</code> 에서 자릿수를 세어 보세요. 자전거는 "몇 시인가"가 가장 큰 단서예요.</p>'),
  Q(3, '2단계: 써도 되는 단서, 안 되는 단서', '<p>숫자 열마다 <code>count</code> 와의 <b>상관계수</b>를 큰 순서로 보세요(<code>count</code> 자신은 빼고). 가장 높은 두 개는 왜 쓰면 안 될까요?</p>' + cols('열 이름, 상관(소수 둘째 자리)'),
    QR + `\n{{num <- bike %>% select(-datetime, -count)\nr <- sort(cor(num, bike$count)[, 1], decreasing = TRUE)\nresult <- data.frame(열 = names(r), 상관 = round(r, 2))||${FREE}}}`, '<p><code>cor(표, 벡터)</code> 는 열마다의 상관을 한 번에 구해요. <code>casual + registered = count</code> 라서 두 열은 <b>답을 쪼갠 것</b>이에요.</p>', { py: '2단계' }),
  Q(3, '3단계: 시간 순서로 나누기', '<p><b>2012년 8월까지</b>를 훈련, <b>9월부터</b>를 시험으로 나누세요. 미래를 맞히는 문제는 섞어서 나누면 안 돼요.</p>',
    QR + `\ntrain <- bike %>% filter(datetime {{< "2012-09-01"}})\ntest <- bike %>% filter(datetime {{>= "2012-09-01"}})\n\nresult <- data.frame(묶음 = c("훈련", "시험"), 줄수 = c(nrow(train), nrow(test)), 평균대여 = round(c(mean(train${'$'}count), mean(test${'$'}count)), 1))`, '<p><code>연-월-일</code> 모양의 글자는 글자끼리 비교해도 날짜 순서와 같아요. 시험 기간의 평균이 훨씬 높은 건 서비스가 <b>성장 중</b>이라서예요.</p>', { py: '3단계' }),
  Q(3, '4단계: 넘어야 할 기준선', '<p>훈련 자료의 <b>(근무일, 시)별 평균</b>을 그대로 예측으로 쓰고 평균 오차(MAE)를 구하세요.</p>',
    QF + `\nbase <- train %>% group_by({{workingday, hour}}) %>% summarise(pred = mean(count), .groups = "drop")\nt <- test %>% {{left_join(base, by = c("workingday", "hour"))}}\n\nresult <- data.frame(방법 = "근무일·시 평균", MAE = round(mean({{abs(t${'$'}count - t${'$'}pred)}}), 1))`, '<p>평균표를 시험 자료에 <code>left_join</code> 으로 붙이면 예측이 돼요. MAE 는 "평균 몇 대 틀렸나"예요.</p>', { py: '4단계' }),
  Q(4, '5단계: 랜덤 포레스트로 넘어서기', '<p><b>랜덤 포레스트</b>는 결정 트리를 여러 그루 만들어 평균을 내는 모델이에요. 같은 시험 기간의 MAE 를 구하세요.</p><p class="muted">계산이 있어 몇 초 걸려요.</p>',
    QF + `\nset.seed(1)\nmodel <- {{randomForest}}(${QFF},\n                      data = {{train}}, ntree = 30, nodesize = 10)\npred <- {{predict(model, test)}}\n\nresult <- data.frame(방법 = "랜덤 포레스트", MAE = round(mean(abs(test${'$'}count - pred)), 1))`, '<p><code>답 ~ 단서1 + 단서2</code> 로 적고 <code>data = train</code>. 나무마다 뽑는 줄이 달라서 <code>set.seed</code> 로 결과를 고정해요. 4단계의 기준선보다 줄었는지 보세요.</p>', RFP),
  Q(4, '6단계: 섞어서 나눴다면', '<p>아무렇게나 섞어 나누면 점수가 더 좋아 보여요. 두 방법의 MAE 를 비교하세요.</p>',
    QF + `\nmae <- function(tr, te) {\n  set.seed(1)\n  m <- ${FOREST('tr')}\n  round(mean(abs(te${'$'}count - predict(m, te))), 1)\n}\n\nset.seed(1)\nid <- {{sample}}(nrow(bike), nrow(test))\n\nresult <- data.frame(나누는방법 = c("섞어서", "시간 순서로"), MAE = c(mae(bike[{{-id}}, ], bike[{{id}}, ]), mae({{train, test}})))`, '<p>섞으면 시험 시각의 <b>바로 앞뒤 시간</b>이 훈련에 들어가서 쉬워져요. 실제로 쓸 때의 실력은 시간 순서 쪽이에요.</p>', RFP),
  Q(4, '7단계: 언제 가장 많이 틀리나', '<p>시험 기간의 <b>시별 평균 오차</b>(진짜 − 예측)를 구해, 가장 <b>적게 예측한</b> 3개의 시를 보세요.</p>' + cols('<code>hour</code>, 오차(소수 첫째 자리). 큰 순서'),
    QF + `set.seed(1)\nmodel <- ${FOREST('train')}\n\n{{test$pred <- predict(model, test)\nresult <- test %>%\n  group_by(hour) %>%\n  summarise(error = round(mean(count - pred), 1)) %>%\n  arrange(desc(error)) %>%\n  head(3)||${FREE}}}`, '<p>오차가 양수면 실제보다 적게 예측한 거예요. 그 시간대에는 자전거가 <b>모자랄</b> 위험이 있으니 "예측보다 넉넉히 배치하자"가 보고서의 제안이 돼요.</p>', RFP),
];

export default [...load, ...regex, ...score, ...bike, ...aws, ...dia, ...iris, ...pima, ...bank, ...demand];
