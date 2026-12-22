// 회귀분석 사다리 (기초 → 프로젝트). 파이썬(statsmodels)과 R(lm)을 같은 문제로 짝지어, 서로의 결과로 교차검증한다.
// 순서는 표준적인 회귀 교재의 흐름을 따른다: 단순 → 다중 → 진단 → 범주형 → 변환 → 가중·자기상관 → 공선성·선택 → 로지스틱.
import { pair } from './mpair.mjs';

const P1 = ['회귀 ① 산점도와 상관', '회귀 ② 단순회귀', '회귀 ③ 다중회귀', '회귀 ④ 진단: 잔차와 영향점', '회귀 ⑤ 범주형 변수', '회귀 ⑥ 변수 변환', '회귀 ⑦ 가중최소제곱과 자기상관', '회귀 ⑧ 다중공선성과 변수 선택', '회귀 ⑨ 로지스틱 회귀', '회귀 ⑩ 프로젝트: 집값 모형'];
export const REG_DS = P1;
export const REG_R = P1.map(x => 'R ' + x);
const DATA = {
  anscombe: '<code>anscombe</code>(11행: <code>x1~x4, y1~y4</code>). 앤스컴이 만든 유명한 자료 네 쌍이에요.',
  attitude: '<code>attitude</code>(30개 부서의 설문 점수: <code>rating</code>(상사 종합 평가), <code>complaints</code>(불만 처리), <code>privileges</code>(특혜 없음), <code>learning</code>(배울 기회), <code>raises</code>(성과 보상), <code>critical</code>(지나친 비판), <code>advance</code>(승진)). Chatterjee 책의 상사 평가 자료로, R 에 기본으로 들어 있어요.',
  reg_repair: '<code>reg_repair</code>(출장 수리 20건: <code>units</code>(교체 부품 수), <code>minutes</code>(걸린 시간)). 가상 자료예요.',
  reg_salary: '<code>reg_salary</code>(직원 60명: <code>exper</code>(경력 년), <code>educ</code>(고졸/대졸/대학원), <code>manager</code>(1=관리자), <code>salary</code>(만원)). 가상 자료예요.',
  reg_decay: '<code>reg_decay</code>(<code>hour</code>(살균 시간), <code>count</code>(남은 세균 수), 15행). 가상 자료예요.',
  reg_store: '<code>reg_store</code>(매장 30곳: <code>customers</code>(고객 수), <code>cost</code>(운영비)). 가상 자료예요.',
  reg_series: '<code>reg_series</code>(40분기: <code>t</code>(순서), <code>ad</code>(광고비), <code>sales</code>(매출)). 가상 자료예요.',
  reg_house: '<code>reg_house</code>(집 80채: <code>price</code>(백만원), <code>area</code>(㎡), <code>rooms, floor, age, dist</code>(역까지 km), <code>parking</code>). 가상 자료예요.',
  churn_customers: '<code>churn_customers</code>(고객 300명, <code>churned</code>(1=이탈), <code>tenure_months</code>(이용 개월), <code>app_visits</code>(월 방문 수) 등). 가상 자료예요.',
};
const info = d => `<p class="muted">데이터: ${DATA[d]}</p>`;
const SMF = 'import statsmodels.formula.api as smf\n';
const STATS = 'from scipy import stats\n';

// k: 단원 번호(1~10), d: 데이터, py/r: 정답, imp: 파이썬 추가 import
const q = (k, level, d, title, desc, py, r, pyHint, rHint, imp = SMF) => {
  const x = pair({ cat: P1[k - 1], rcat: REG_R[k - 1], level, title, datasets: [d], data: info(d), desc, py: imp + '\n' + py, r, pyHint, rHint });
  x.ds.starter = x.ds.starter.replace('import numpy as np\n', 'import numpy as np\n' + imp);
  return x;
};
// 그래프 문제 (언어별로 따로 채점)
const g = (k, level, d, title, desc, py, r, pyHint, rHint, { imp = '', base = false, check } = {}) => {
  const PI = `import pandas as pd\nimport numpy as np\nimport matplotlib.pyplot as plt\n${imp}\n`, RI = base ? '' : 'library(ggplot2)\n\n';
  const c = { chart: true, level, title, datasets: [d], ...(check ? { check } : {}) };
  return {
    ds: { ...c, track: 'ds', category: P1[k - 1], desc: info(d) + desc, starter: PI + '# 그래프를 그려 보세요.\n', solution: PI + py, hint: pyHint, packages: ['matplotlib', 'pandas', 'numpy'] },
    r: { ...c, track: 'r', category: REG_R[k - 1], desc: info(d) + desc + (base ? '<p>기본 함수 <code>plot</code> 을 쓰세요.</p>' : '<p>그래프는 <code>p</code> 에 담으세요.</p>'), starter: RI + '# 그래프를 그려 보세요.\n', solution: RI + r, hint: rHint, packages: base ? [] : ['ggplot2'] },
  };
};
const LAB = ['title', 'xlabel', 'ylabel'];
const ROUND = n => `<p class="muted">숫자는 모두 소수 ${n}째 자리로 반올림해요.</p>`;
const R3 = ROUND('셋'), R4 = ROUND('넷');
const FULL = 'rating ~ complaints + privileges + learning + raises + critical + advance';

const L = [
  // ================= ① 산점도와 상관 =================
  q(1, 1, 'reg_repair', '공분산과 상관계수 직접 계산', `<p><code>units</code> 와 <code>minutes</code> 의 표본 공분산 <code>cov</code> 와 상관계수 <code>cor</code> 를 <b>공식으로</b> 구해 한 행으로 담으세요.</p><pre class="out">공분산 = Σ(x−x̄)(y−ȳ) / (n−1)\n상관계수 = 공분산 / (x의 표준편차 × y의 표준편차)</pre>${R3}`,
    `x, y = reg_repair['units'], reg_repair['minutes']\ncov = ((x - x.mean()) * (y - y.mean())).sum() / (len(x) - 1)\ncor = cov / (x.std() * y.std())\nresult = pd.DataFrame({'cov': [round(cov, 3)], 'cor': [round(cor, 3)]})`,
    `x <- reg_repair$units; y <- reg_repair$minutes\ncov_xy <- sum((x - mean(x)) * (y - mean(y))) / (length(x) - 1)\ncor_xy <- cov_xy / (sd(x) * sd(y))\nresult <- data.frame(cov = round(cov_xy, 3), cor = round(cor_xy, 3))`,
    '<p>pandas 의 <code>.std()</code> 는 n−1 로 나눠요(표본). 검산은 <code>x.cov(y)</code>, <code>x.corr(y)</code>.</p>', '<p><code>sd()</code> 는 n−1 로 나눠요. 검산은 <code>cov(x, y)</code>, <code>cor(x, y)</code>.</p>', ''),
  q(1, 2, 'anscombe', '앤스컴의 함정 ① 숫자는 똑같다', `<p>네 쌍(<code>x1,y1</code> … <code>x4,y4</code>)마다 <code>set</code>(1~4), y 평균 <code>mean_y</code>, 상관계수 <code>cor</code> 를 <b>소수 둘째 자리</b>로 담으세요. 결과가 어떤지 보고 다음 문제에서 그려 보세요.</p>`,
    `rows = []\nfor i in range(1, 5):\n    x, y = anscombe[f'x{i}'], anscombe[f'y{i}']\n    rows.append({'set': i, 'mean_y': round(y.mean(), 2), 'cor': round(x.corr(y), 2)})\nresult = pd.DataFrame(rows)`,
    `result <- do.call(rbind, lapply(1:4, function(i) {\n  x <- anscombe[[paste0("x", i)]]; y <- anscombe[[paste0("y", i)]]\n  data.frame(set = i, mean_y = round(mean(y), 2), cor = round(cor(x, y), 2))\n}))`,
    '<p>열 이름은 <code>f"x{i}"</code> 로 만들어요.</p>', '<p>열 이름은 <code>paste0("x", i)</code>, 꺼낼 때 <code>[[ ]]</code>. 표 여러 개는 <code>do.call(rbind, 목록)</code>.</p>', ''),
  g(1, 2, 'anscombe', '앤스컴의 함정 ② 그려 보면 다르다', '<p>네 쌍의 산점도를 <b>2×2 칸</b>에 1번부터 차례로 그리세요. 상관계수가 같아도 모양은 전혀 달라요. 회귀 전에 <b>반드시 그려 보는</b> 이유예요.</p>',
    `fig, ax = plt.subplots(2, 2)\nfor i, a in enumerate(ax.flat, start=1):\n    a.scatter(anscombe[f'x{i}'], anscombe[f'y{i}'])`,
    `par(mfrow = c(2, 2))\nfor (i in 1:4) {\n  x <- anscombe[[paste0("x", i)]]; y <- anscombe[[paste0("y", i)]]\n  plot(x, y)\n}`,
    '<p><code>ax.flat</code> 은 2×2 칸을 한 줄로 돌게 해 줘요.</p>', '<p><code>par(mfrow = c(2, 2))</code> 로 칸을 나눠요.</p>', { base: true }),

  // ================= ② 단순회귀 =================
  q(2, 1, 'reg_repair', '회귀식 구하기 (함수로)', `<p><code>minutes</code> 를 <code>units</code> 로 설명하는 회귀의 계수를 <code>term</code>(<code>절편, units</code>), <code>coef</code> 로 담으세요. 기울기 = 부품이 하나 늘 때 시간이 평균 몇 분 느는지예요.</p>${R3}`,
    `m = smf.ols('minutes ~ units', data=reg_repair).fit()\nresult = pd.DataFrame({'term': ['절편', 'units'], 'coef': m.params.round(3).values})`,
    `m <- lm(minutes ~ units, data = reg_repair)\nresult <- data.frame(term = c("절편", "units"), coef = round(unname(coef(m)), 3))`,
    '<p><code>smf.ols("결과 ~ 원인", data=표).fit()</code>, 계수는 <code>.params</code></p>', '<p><code>lm(결과 ~ 원인, data = 표)</code>, 계수는 <code>coef(m)</code></p>'),
  q(2, 2, 'reg_repair', '회귀식 구하기 (손으로)', `<p>같은 계수를 <b>공식으로</b> 구해 <code>b0</code>(절편), <code>b1</code>(기울기) 한 행으로 담으세요.</p><pre class="out">b1 = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)²\nb0 = ȳ − b1·x̄</pre>${R3}`,
    `x, y = reg_repair['units'], reg_repair['minutes']\nb1 = ((x - x.mean()) * (y - y.mean())).sum() / ((x - x.mean()) ** 2).sum()\nb0 = y.mean() - b1 * x.mean()\nresult = pd.DataFrame({'b0': [round(b0, 3)], 'b1': [round(b1, 3)]})`,
    `x <- reg_repair$units; y <- reg_repair$minutes\nb1 <- sum((x - mean(x)) * (y - mean(y))) / sum((x - mean(x))^2)\nb0 <- mean(y) - b1 * mean(x)\nresult <- data.frame(b0 = round(b0, 3), b1 = round(b1, 3))`,
    '<p>기울기 먼저, 그다음 절편. 회귀선은 항상 (x̄, ȳ) 를 지나요.</p>', '<p>기울기 먼저, 그다음 절편. 회귀선은 항상 (x̄, ȳ) 를 지나요.</p>', ''),
  g(2, 2, 'reg_repair', '산점도 위에 회귀선 그리기', '<p>산점도를 그리고 그 위에 <b>회귀 직선</b>을 겹치세요.</p><p>제목 <code>부품 수와 수리 시간</code>, x축 <code>부품 수</code>, y축 <code>시간(분)</code>.</p>',
    `m = smf.ols('minutes ~ units', data=reg_repair).fit()\nxs = np.array([1, 10])\nplt.scatter(reg_repair['units'], reg_repair['minutes'])\nplt.plot(xs, m.params['Intercept'] + m.params['units'] * xs)\nplt.title('부품 수와 수리 시간')\nplt.xlabel('부품 수')\nplt.ylabel('시간(분)')`,
    `p <- ggplot(reg_repair, aes(units, minutes)) + geom_point() +\n  geom_smooth(method = "lm", se = FALSE, formula = y ~ x) +\n  labs(title = "부품 수와 수리 시간", x = "부품 수", y = "시간(분)")`,
    '<p>직선은 <b>점 두 개</b>면 충분해요. x 를 <code>np.array([1, 10])</code> 으로 두고 예측값을 이으세요.</p>', '<p><code>geom_smooth(method = "lm", se = FALSE)</code></p>', { imp: SMF, check: LAB }),
  q(2, 2, 'reg_repair', '예측값과 잔차', `<p>첫 5행의 <code>units</code>, <code>minutes</code>, 예측값 <code>fitted</code>, 잔차 <code>resid</code>(실제 − 예측)를 담으세요.</p>${R3}`,
    `m = smf.ols('minutes ~ units', data=reg_repair).fit()\nresult = reg_repair.assign(fitted=m.fittedvalues.round(3), resid=m.resid.round(3)).head(5)`,
    `m <- lm(minutes ~ units, data = reg_repair)\nresult <- head(data.frame(reg_repair, fitted = round(fitted(m), 3), resid = round(resid(m), 3)), 5)`,
    '<p><code>m.fittedvalues</code>, <code>m.resid</code></p>', '<p><code>fitted(m)</code>, <code>resid(m)</code></p>'),
  q(2, 3, 'reg_repair', '결정계수를 제곱합으로', `<p>전체 제곱합 <code>sst</code>, 회귀가 설명한 <code>ssr</code>, 남은 오차 <code>sse</code>, 그리고 <code>r2</code> 를 한 행으로 담으세요.</p><pre class="out">SST = Σ(y−ȳ)²   SSR = Σ(ŷ−ȳ)²   SSE = Σ(y−ŷ)²\nR² = SSR / SST   (SST = SSR + SSE)</pre>${R3}`,
    `m = smf.ols('minutes ~ units', data=reg_repair).fit()\ny = reg_repair['minutes']\nsst = ((y - y.mean()) ** 2).sum()\nssr = ((m.fittedvalues - y.mean()) ** 2).sum()\nsse = (m.resid ** 2).sum()\nresult = pd.DataFrame({'sst': [sst], 'ssr': [ssr], 'sse': [sse], 'r2': [ssr / sst]}).round(3)`,
    `m <- lm(minutes ~ units, data = reg_repair)\ny <- reg_repair$minutes\nsst <- sum((y - mean(y))^2)\nssr <- sum((fitted(m) - mean(y))^2)\nsse <- sum(resid(m)^2)\nresult <- round(data.frame(sst, ssr, sse, r2 = ssr / sst), 3)`,
    '<p>예측값과 잔차만 있으면 돼요. 검산은 <code>m.rsquared</code>.</p>', '<p>검산은 <code>summary(m)$r.squared</code>.</p>'),
  q(2, 3, 'reg_repair', '기울기의 표준오차와 t-검정', `<p>"기울기가 0인가?"를 검정해요. <code>se</code>, <code>t</code> 를 <b>공식으로</b> 구해 한 행으로 담으세요.</p><pre class="out">σ̂² = SSE / (n−2)\nse = √( σ̂² / Σ(x−x̄)² )     t = b1 / se</pre>${R3}`,
    `m = smf.ols('minutes ~ units', data=reg_repair).fit()\nx = reg_repair['units']\ns2 = (m.resid ** 2).sum() / (len(x) - 2)\nse = np.sqrt(s2 / ((x - x.mean()) ** 2).sum())\nresult = pd.DataFrame({'se': [se], 't': [m.params['units'] / se]}).round(3)`,
    `m <- lm(minutes ~ units, data = reg_repair)\nx <- reg_repair$units\ns2 <- sum(resid(m)^2) / (length(x) - 2)\nse <- sqrt(s2 / sum((x - mean(x))^2))\nresult <- round(data.frame(se = se, t = unname(coef(m)["units"]) / se), 3)`,
    '<p>n−2 인 이유: 절편과 기울기 두 개를 자료로 추정했으니까요. 검산은 <code>m.bse</code>, <code>m.tvalues</code>.</p>', '<p>검산은 <code>summary(m)$coefficients</code>.</p>'),
  q(2, 3, 'reg_repair', '계수의 95% 신뢰구간', `<p>계수마다 <code>term</code>(<code>절편, units</code>), <code>low</code>, <code>high</code> 를 담으세요. 기울기의 구간이 0을 포함하지 않으면 유의해요.</p>${R3}`,
    `m = smf.ols('minutes ~ units', data=reg_repair).fit()\nci = m.conf_int()\nresult = pd.DataFrame({'term': ['절편', 'units'], 'low': ci[0].round(3).values, 'high': ci[1].round(3).values})`,
    `m <- lm(minutes ~ units, data = reg_repair)\nci <- confint(m)\nresult <- data.frame(term = c("절편", "units"), low = round(unname(ci[, 1]), 3), high = round(unname(ci[, 2]), 3))`,
    '<p><code>m.conf_int()</code></p>', '<p><code>confint(m)</code></p>'),
  q(2, 4, 'reg_repair', '평균의 구간 vs 한 건의 구간', `<p>부품이 <b>4개</b>인 수리를 예측해요. 예측값 <code>fit</code>, <b>평균 시간</b>의 95% 신뢰구간 <code>mean_low, mean_high</code>, <b>수리 한 건</b>의 95% 예측구간 <code>one_low, one_high</code> 를 한 행으로 담으세요. 한 건은 흩어짐까지 더해져 더 넓어요.</p>${R3}`,
    `m = smf.ols('minutes ~ units', data=reg_repair).fit()\nf = m.get_prediction(pd.DataFrame({'units': [4]})).summary_frame(alpha=0.05).round(3)\nresult = pd.DataFrame({'fit': f['mean'], 'mean_low': f['mean_ci_lower'], 'mean_high': f['mean_ci_upper'],\n                       'one_low': f['obs_ci_lower'], 'one_high': f['obs_ci_upper']})`,
    `m <- lm(minutes ~ units, data = reg_repair)\nnew <- data.frame(units = 4)\na <- predict(m, new, interval = "confidence")\nb <- predict(m, new, interval = "prediction")\nresult <- round(data.frame(fit = a[1], mean_low = a[2], mean_high = a[3], one_low = b[2], one_high = b[3]), 3)`,
    '<p><code>m.get_prediction(새표).summary_frame(alpha=0.05)</code>: <code>mean_ci_</code> 는 평균, <code>obs_ci_</code> 는 한 건.</p>', '<p><code>predict(m, 새표, interval = "confidence" / "prediction")</code></p>'),

  // ================= ③ 다중회귀 =================
  q(3, 2, 'attitude', '변수 여러 개 넣기', `<p><code>rating</code> 을 나머지 <b>6개 변수 모두</b>로 설명하는 회귀를 맞추고, <code>term</code>(<code>절편</code> 부터 표의 열 순서대로), <code>coef</code>, <code>p</code> 를 담으세요. 어떤 변수가 유의한가요?</p>${R3}`,
    `m = smf.ols('${FULL}', data=attitude).fit()\nresult = pd.DataFrame({'term': ['절편'] + list(m.params.index[1:]), 'coef': m.params.round(3).values, 'p': m.pvalues.round(3).values})`,
    `m <- lm(rating ~ ., data = attitude)\ns <- summary(m)$coefficients\nresult <- data.frame(term = c("절편", rownames(s)[-1]), coef = round(unname(s[, 1]), 3), p = round(unname(s[, 4]), 3))`,
    '<p>변수는 <code>+</code> 로 이어요. p값은 <code>m.pvalues</code>.</p>', '<p><code>rating ~ .</code> 의 점은 "나머지 전부". 계수표는 <code>summary(m)$coefficients</code>.</p>'),
  q(3, 3, 'attitude', '"다른 변수를 고정하고"의 뜻', `<p>다중회귀 <code>rating ~ complaints + learning</code> 에서 <code>learning</code> 의 계수 <code>multi</code> 는, 아래처럼 <b>단순회귀 두 단계</b>로도 똑같이 나와요. 그 값 <code>partial</code> 을 구해 한 행으로 담으세요.</p><pre class="out">1) rating   ~ complaints 의 잔차 e1   (complaints 로 설명 안 된 rating)\n2) learning ~ complaints 의 잔차 e2   (complaints 로 설명 안 된 learning)\n3) e1 ~ e2 의 기울기 = partial</pre>${R3}`,
    `multi = smf.ols('rating ~ complaints + learning', data=attitude).fit().params['learning']\ne = pd.DataFrame({'e1': smf.ols('rating ~ complaints', data=attitude).fit().resid,\n                  'e2': smf.ols('learning ~ complaints', data=attitude).fit().resid})\npartial = smf.ols('e1 ~ e2', data=e).fit().params['e2']\nresult = pd.DataFrame({'multi': [round(multi, 3)], 'partial': [round(partial, 3)]})`,
    `multi <- coef(lm(rating ~ complaints + learning, data = attitude))["learning"]\ne1 <- resid(lm(rating ~ complaints, data = attitude))\ne2 <- resid(lm(learning ~ complaints, data = attitude))\npartial <- coef(lm(e1 ~ e2))["e2"]\nresult <- data.frame(multi = round(unname(multi), 3), partial = round(unname(partial), 3))`,
    '<p>다중회귀 계수 = 다른 변수의 영향을 양쪽에서 걷어 낸 뒤의 관계예요.</p>', '<p>다중회귀 계수 = 다른 변수의 영향을 양쪽에서 걷어 낸 뒤의 관계예요.</p>'),
  q(3, 3, 'attitude', 'R² 와 수정 R²', `<p>세 모형의 <code>r2</code> 와 <code>adj_r2</code> 를 <code>model</code>(<code>1개, 2개, 6개</code>) 순으로 담으세요: <code>complaints</code> 만 / <code>complaints + learning</code> / 6개 모두. R² 는 변수를 넣을수록 늘 커지지만 수정 R² 는 그렇지 않아요.</p>${R3}`,
    `fs = ['rating ~ complaints', 'rating ~ complaints + learning', '${FULL}']\nms = [smf.ols(f, data=attitude).fit() for f in fs]\nresult = pd.DataFrame({'model': ['1개', '2개', '6개'], 'r2': [round(m.rsquared, 3) for m in ms], 'adj_r2': [round(m.rsquared_adj, 3) for m in ms]})`,
    `fs <- c(rating ~ complaints, rating ~ complaints + learning, rating ~ .)\nss <- lapply(fs, function(f) summary(lm(f, data = attitude)))\nresult <- data.frame(model = c("1개", "2개", "6개"), r2 = round(sapply(ss, function(s) s$r.squared), 3), adj_r2 = round(sapply(ss, function(s) s$adj.r.squared), 3))`,
    '<p><code>m.rsquared</code>, <code>m.rsquared_adj</code></p>', '<p><code>summary(m)$r.squared</code>, <code>$adj.r.squared</code></p>'),
  q(3, 3, 'attitude', '모형 전체가 쓸모 있나: F-검정', `<p>6개 변수 모형의 전체 F-검정 결과 <code>F</code>, 자유도 <code>df1</code>(변수 수), <code>df2</code>(n − 변수 수 − 1), <code>p</code>(소수 여섯째 자리)를 <b>제곱합으로 계산해</b> 한 행으로 담으세요. <code>F</code> 는 소수 셋째 자리.</p><pre class="out">F = (SSR / df1) / (SSE / df2)</pre>`,
    `m = smf.ols('${FULL}', data=attitude).fit()\ny = attitude['rating']\nssr = ((m.fittedvalues - y.mean()) ** 2).sum()\nsse = (m.resid ** 2).sum()\ndf1, df2 = 6, len(y) - 6 - 1\nF = (ssr / df1) / (sse / df2)\nresult = pd.DataFrame({'F': [round(F, 3)], 'df1': [df1], 'df2': [df2], 'p': [round(stats.f.sf(F, df1, df2), 6)]})`,
    `m <- lm(rating ~ ., data = attitude)\ny <- attitude$rating\nssr <- sum((fitted(m) - mean(y))^2)\nsse <- sum(resid(m)^2)\ndf1 <- 6; df2 <- length(y) - 6 - 1\nFv <- (ssr / df1) / (sse / df2)\nresult <- data.frame(F = round(Fv, 3), df1 = df1, df2 = df2, p = round(pf(Fv, df1, df2, lower.tail = FALSE), 6))`,
    '<p><code>stats.f.sf(F, df1, df2)</code> 는 오른쪽 꼬리 확률. 검산은 <code>m.fvalue</code>.</p>', '<p><code>pf(F, df1, df2, lower.tail = FALSE)</code>. 검산은 <code>summary(m)$fstatistic</code>.</p>', SMF + STATS),
  q(3, 4, 'attitude', '작은 모형으로 충분한가: 부분 F-검정', `<p>6개 모형(완전모형)에서 <code>complaints, learning</code> 만 남긴 <b>축소모형</b>으로 줄여도 되는지 검정하세요. <code>F</code>(셋째 자리)와 <code>p</code>(넷째 자리), 줄여도 되면 True 인 <code>reduce_ok</code>(p ≥ 0.05)를 한 행으로 담으세요.</p><pre class="out">F = [ (SSE축소 − SSE완전) / 뺀 변수 수 ] / [ SSE완전 / (n − 6 − 1) ]</pre>`,
    `full = smf.ols('${FULL}', data=attitude).fit()\nsmall = smf.ols('rating ~ complaints + learning', data=attitude).fit()\nF = ((small.ssr - full.ssr) / 4) / (full.ssr / full.df_resid)\np = stats.f.sf(F, 4, full.df_resid)\nresult = pd.DataFrame({'F': [round(F, 3)], 'p': [round(p, 4)], 'reduce_ok': [p >= 0.05]})`,
    `full <- lm(rating ~ ., data = attitude)\nsmall <- lm(rating ~ complaints + learning, data = attitude)\na <- anova(small, full)\nresult <- data.frame(F = round(a$F[2], 3), p = round(a$\`Pr(>F)\`[2], 4), reduce_ok = a$\`Pr(>F)\`[2] >= 0.05)`,
    '<p>주의: statsmodels 의 <code>m.ssr</code> 은 이름과 달리 <b>잔차제곱합(SSE)</b> 이에요. 검산은 <code>full.compare_f_test(small)</code>.</p>', '<p><code>anova(축소모형, 완전모형)</code>. 열 이름에 특수문자가 있으면 백틱으로 감싸요.</p>', SMF + STATS),
  q(3, 3, 'attitude', '표준화 계수로 영향력 비교', `<p><code>rating, complaints, learning</code> 을 표준화(평균 0, 표준편차 1)한 뒤 <code>rating ~ complaints + learning</code> 을 맞추고 <code>term</code>, <code>beta</code> 를 담으세요. (절편 제외) 단위가 달라도 크기를 견줄 수 있어요.</p>${R3}`,
    `d = attitude[['rating', 'complaints', 'learning']]\nzd = (d - d.mean()) / d.std()\nm = smf.ols('rating ~ complaints + learning', data=zd).fit()\nresult = pd.DataFrame({'term': ['complaints', 'learning'], 'beta': m.params.iloc[1:].round(3).values})`,
    `zd <- as.data.frame(scale(attitude[, c("rating", "complaints", "learning")]))\nm <- lm(rating ~ complaints + learning, data = zd)\nresult <- data.frame(term = c("complaints", "learning"), beta = round(unname(coef(m)[-1]), 3))`,
    '<p><code>(표 - 표.mean()) / 표.std()</code></p>', '<p><code>as.data.frame(scale(표))</code></p>'),

  // ================= ④ 진단 =================
  g(4, 2, 'reg_repair', '잔차 그림 그리기', '<p>회귀 <code>minutes ~ units</code> 의 <b>예측값(x축) 대 잔차(y축)</b> 산점도를 그리세요. 무늬 없이 0 주변에 흩어져 있으면 가정이 그럴듯해요.</p><p>제목 <code>잔차 그림</code>, x축 <code>예측값</code>, y축 <code>잔차</code>.</p>',
    `m = smf.ols('minutes ~ units', data=reg_repair).fit()\nplt.scatter(m.fittedvalues, m.resid)\nplt.title('잔차 그림')\nplt.xlabel('예측값')\nplt.ylabel('잔차')`,
    `m <- lm(minutes ~ units, data = reg_repair)\nd <- data.frame(f = fitted(m), e = resid(m))\np <- ggplot(d, aes(f, e)) + geom_point() + labs(title = "잔차 그림", x = "예측값", y = "잔차")`,
    '<p><code>plt.scatter(m.fittedvalues, m.resid)</code></p>', '<p>예측값과 잔차를 새 표로 만들어 그려요.</p>', { imp: SMF, check: LAB }),
  q(4, 3, 'anscombe', '지렛값(leverage) 찾기', `<p><code>y4 ~ x4</code> 회귀의 지렛값을 구해 <b>가장 큰 행</b>의 행 번호 <code>row</code>(1부터), <code>x</code>, <code>leverage</code> 를 한 행으로 담으세요. x가 혼자 멀리 떨어진 점은 직선을 끌고 다녀요.</p>${R3}`,
    `m = smf.ols('y4 ~ x4', data=anscombe).fit()\nh = m.get_influence().hat_matrix_diag\ni = int(np.argmax(h))\nresult = pd.DataFrame({'row': [i + 1], 'x': [anscombe['x4'].iloc[i]], 'leverage': [round(h[i], 3)]})`,
    `m <- lm(y4 ~ x4, data = anscombe)\nh <- hatvalues(m)\ni <- which.max(h)\nresult <- data.frame(row = unname(i), x = anscombe$x4[i], leverage = round(unname(h[i]), 3))`,
    '<p><code>m.get_influence().hat_matrix_diag</code>. 1이면 직선이 그 점을 무조건 지나요.</p>', '<p><code>hatvalues(m)</code>. 1이면 직선이 그 점을 무조건 지나요.</p>'),
  q(4, 3, 'anscombe', '표준화 잔차로 이상점 찾기', `<p><code>y3 ~ x3</code> 회귀에서 <b>표준화 잔차</b>(내부 표준화)의 절댓값이 2보다 큰 행의 <code>row</code>(1부터), <code>x</code>, <code>y</code>, <code>std_resid</code> 를 담으세요.</p>${R3}`,
    `m = smf.ols('y3 ~ x3', data=anscombe).fit()\nr = m.get_influence().resid_studentized_internal\nd = pd.DataFrame({'row': range(1, 12), 'x': anscombe['x3'], 'y': anscombe['y3'], 'std_resid': r.round(3)})\nresult = d[d['std_resid'].abs() > 2]`,
    `m <- lm(y3 ~ x3, data = anscombe)\nd <- data.frame(row = 1:11, x = anscombe$x3, y = anscombe$y3, std_resid = round(unname(rstandard(m)), 3))\nresult <- d[abs(d$std_resid) > 2, ]`,
    '<p><code>resid_studentized_internal</code></p>', '<p><code>rstandard(m)</code></p>'),
  q(4, 3, 'attitude', '영향점 표 만들기: Cook의 거리', `<p><code>rating ~ complaints + learning</code> 에서 Cook의 거리가 큰 <b>상위 3개 부서</b>의 <code>row</code>(1부터), <code>leverage</code>, <code>cook</code> 을 큰 순으로 담으세요.</p>${R3}`,
    `m = smf.ols('rating ~ complaints + learning', data=attitude).fit()\ninf = m.get_influence()\nd = pd.DataFrame({'row': range(1, 31), 'leverage': inf.hat_matrix_diag, 'cook': inf.cooks_distance[0]})\nresult = d.sort_values('cook', ascending=False).head(3).round(3)`,
    `m <- lm(rating ~ complaints + learning, data = attitude)\nd <- data.frame(row = 1:30, leverage = unname(hatvalues(m)), cook = unname(cooks.distance(m)))\nresult <- round(head(d[order(-d$cook), ], 3), 3)`,
    '<p><code>inf.cooks_distance[0]</code> (뒤의 [1]은 p값)</p>', '<p><code>cooks.distance(m)</code></p>'),
  q(4, 4, 'anscombe', '그 점을 빼면 얼마나 달라지나', `<p>이상점(3번째 행)을 <b>포함/제외</b>한 <code>y3 ~ x3</code> 회귀를 비교해 <code>data</code>(<code>전체, 제외</code>), <code>b0</code>, <code>b1</code>, <code>r2</code> 를 담으세요. 점 하나가 결론을 바꿀 수 있어요. 단, 이유 없이 지우면 안 돼요.</p>${R3}`,
    `rows = []\nfor name, d in [('전체', anscombe), ('제외', anscombe.drop(index=2))]:\n    m = smf.ols('y3 ~ x3', data=d).fit()\n    rows.append({'data': name, 'b0': round(m.params['Intercept'], 3), 'b1': round(m.params['x3'], 3), 'r2': round(m.rsquared, 3)})\nresult = pd.DataFrame(rows)`,
    `f <- function(name, d) {\n  m <- lm(y3 ~ x3, data = d)\n  data.frame(data = name, b0 = round(unname(coef(m)[1]), 3), b1 = round(unname(coef(m)[2]), 3), r2 = round(summary(m)$r.squared, 3))\n}\nresult <- rbind(f("전체", anscombe), f("제외", anscombe[-3, ]))`,
    '<p>파이썬은 0부터 세니 3번째 행은 <code>drop(index=2)</code></p>', '<p><code>표[-3, ]</code> 은 3번째 행을 뺀 표</p>'),

  // ================= ⑤ 범주형 =================
  q(5, 2, 'reg_salary', '더미변수가 하는 일', `<p><code>salary ~ educ</code> 회귀의 계수를 <code>term</code>(<code>절편, 대졸, 대학원</code>), <code>coef</code>(정수로 반올림)로 담으세요. 기준은 <code>고졸</code> 이라 절편 = 고졸 평균, 나머지는 고졸과의 <b>차이</b>예요.</p>`,
    `m = smf.ols('salary ~ C(educ)', data=reg_salary).fit()\nresult = pd.DataFrame({'term': ['절편', '대졸', '대학원'], 'coef': m.params.round(0).values})`,
    `m <- lm(salary ~ educ, data = reg_salary)\nresult <- data.frame(term = c("절편", "대졸", "대학원"), coef = round(unname(coef(m)), 0))`,
    '<p><code>C(educ)</code>. 범주가 3개면 더미는 2개만 생겨요.</p>', '<p>글자 열은 <code>lm</code> 이 알아서 더미로 바꿔요. 범주가 3개면 더미는 2개.</p>'),
  q(5, 3, 'reg_salary', '경력을 고정하고 비교하기', `<p><code>salary ~ exper + educ + manager</code> 의 계수를 <code>term</code>(<code>절편, exper, 대졸, 대학원, manager</code> 순), <code>coef</code>(소수 첫째 자리)로 담으세요. 이제 학력 계수는 "<b>경력과 직책이 같을 때</b>의 차이"예요.</p>`,
    `m = smf.ols('salary ~ exper + C(educ) + manager', data=reg_salary).fit()\nc = m.params\nresult = pd.DataFrame({'term': ['절편', 'exper', '대졸', '대학원', 'manager'],\n                       'coef': [c['Intercept'], c['exper'], c['C(educ)[T.대졸]'], c['C(educ)[T.대학원]'], c['manager']]}).round(1)`,
    `m <- lm(salary ~ exper + educ + manager, data = reg_salary)\nresult <- data.frame(term = c("절편", "exper", "대졸", "대학원", "manager"), coef = round(unname(coef(m)), 1))`,
    '<p>statsmodels 는 범주형을 앞에 놓아 순서가 달라요. 이름(<code>C(educ)[T.대졸]</code>)으로 꺼내면 안전해요.</p>', '<p>계수는 식에 쓴 순서대로 나와요.</p>'),
  q(5, 4, 'reg_salary', '효과가 그룹마다 다를 때: 상호작용', `<p>관리자 효과가 학력마다 다른지 보려고 <code>educ × manager</code> <b>상호작용</b>을 넣어요. 모형 <code>salary ~ exper + educ * manager</code> 로 학력별 관리자 효과 <code>effect</code>(소수 첫째 자리)를 구해 <code>educ</code>(<code>고졸, 대졸, 대학원</code>) 순으로 담으세요.</p><pre class="out">고졸의 관리자 효과 = manager 계수\n대졸의 관리자 효과 = manager 계수 + (대졸:manager) 계수</pre>`,
    `m = smf.ols('salary ~ exper + C(educ) * manager', data=reg_salary).fit()\nc = m.params\nresult = pd.DataFrame({'educ': ['고졸', '대졸', '대학원'],\n                       'effect': [c['manager'], c['manager'] + c['C(educ)[T.대졸]:manager'], c['manager'] + c['C(educ)[T.대학원]:manager']]}).round(1)`,
    `m <- lm(salary ~ exper + educ * manager, data = reg_salary)\nb <- coef(m)\nresult <- data.frame(educ = c("고졸", "대졸", "대학원"), effect = round(unname(c(b["manager"], b["manager"] + b["educ대졸:manager"], b["manager"] + b["educ대학원:manager"])), 1))`,
    '<p><code>A * B</code> 는 <code>A + B + A:B</code>. 이름은 <code>print(m.params)</code> 로 먼저 확인해요.</p>', '<p><code>A * B</code> 는 <code>A + B + A:B</code>. 이름은 <code>coef(m)</code> 으로 먼저 확인해요.</p>'),
  q(5, 4, 'reg_salary', '상호작용이 필요한지 검정', `<p>상호작용이 <b>없는</b> 모형과 <b>있는</b> 모형을 부분 F-검정으로 비교해 <code>F</code>(소수 둘째 자리), <code>need</code>(p &lt; 0.05 면 True)를 한 행으로 담으세요.</p>`,
    `a = smf.ols('salary ~ exper + C(educ) + manager', data=reg_salary).fit()\nb = smf.ols('salary ~ exper + C(educ) * manager', data=reg_salary).fit()\nF, p, _ = b.compare_f_test(a)\nresult = pd.DataFrame({'F': [round(F, 2)], 'need': [bool(p < 0.05)]})`,
    `a <- lm(salary ~ exper + educ + manager, data = reg_salary)\nb <- lm(salary ~ exper + educ * manager, data = reg_salary)\nv <- anova(a, b)\nresult <- data.frame(F = round(v$F[2], 2), need = v$\`Pr(>F)\`[2] < 0.05)`,
    '<p><code>큰모형.compare_f_test(작은모형)</code> → (F, p, 자유도 차이)</p>', '<p><code>anova(작은모형, 큰모형)</code></p>'),

  // ================= ⑥ 변환 =================
  g(6, 2, 'reg_decay', '직선이 아닌 관계 알아채기', '<p>가로 두 칸에 왼쪽: <code>hour</code> 대 <code>count</code>, 오른쪽: <code>hour</code> 대 <b>log(count)</b>(자연로그) 산점도를 그리세요. 로그를 취하면 곧아져요.</p>',
    `fig, ax = plt.subplots(1, 2, figsize=(8, 3.5))\nax[0].scatter(reg_decay['hour'], reg_decay['count'])\nax[1].scatter(reg_decay['hour'], np.log(reg_decay['count']))`,
    `par(mfrow = c(1, 2))\nplot(reg_decay$hour, reg_decay$count)\nplot(reg_decay$hour, log(reg_decay$count))`,
    '<p><code>np.log</code> 는 자연로그. <code>reg_decay.count</code> 는 함수 이름과 겹치니 <code>["count"]</code> 로 꺼내요.</p>', '<p><code>log()</code> 는 자연로그</p>', { base: true }),
  q(6, 2, 'reg_decay', '로그 변환 회귀', `<p><code>log(count) ~ hour</code> 를 맞추고 <code>b0</code>, <code>b1</code>, <code>r2</code> 를 한 행으로 담으세요.</p>${R4}`,
    `m = smf.ols('np.log(count) ~ hour', data=reg_decay).fit()\nresult = pd.DataFrame({'b0': [m.params.iloc[0]], 'b1': [m.params.iloc[1]], 'r2': [m.rsquared]}).round(4)`,
    `m <- lm(log(count) ~ hour, data = reg_decay)\nresult <- round(data.frame(b0 = unname(coef(m)[1]), b1 = unname(coef(m)[2]), r2 = summary(m)$r.squared), 4)`,
    '<p>식 안에 <code>np.log(count)</code> 를 바로 쓸 수 있어요.</p>', '<p>식 안에 <code>log(count)</code> 를 바로 써요.</p>'),
  q(6, 3, 'reg_decay', '로그 계수를 말로 바꾸기', `<p>로그 모형을 원래 단위로 되돌려요. 처음 세균 수 추정 <code>start</code> = e^b0(정수로 반올림), 한 시간마다 변하는 비율 <code>pct_per_hour</code> = (e^b1 − 1) × 100(소수 첫째 자리)을 한 행으로 담으세요.</p>`,
    `b = smf.ols('np.log(count) ~ hour', data=reg_decay).fit().params\nresult = pd.DataFrame({'start': [round(np.exp(b.iloc[0]))], 'pct_per_hour': [round((np.exp(b.iloc[1]) - 1) * 100, 1)]})`,
    `b <- unname(coef(lm(log(count) ~ hour, data = reg_decay)))\nresult <- data.frame(start = round(exp(b[1])), pct_per_hour = round((exp(b[2]) - 1) * 100, 1))`,
    '<p><code>np.exp</code> 는 로그의 반대. "시간당 약 20% 감소"처럼 말할 수 있게 돼요.</p>', '<p><code>exp()</code> 는 로그의 반대.</p>'),
  q(6, 4, 'reg_decay', '원래 단위에서 오차 비교', `<p>R² 는 단위가 다른 두 모형(<code>count</code> 와 <code>log(count)</code>)을 바로 비교할 수 없어요. 예측을 <b>원래 단위로 되돌린</b> 뒤 RMSE = √평균(실제−예측)² 를 구해 <code>model</code>(<code>직선, 로그</code>), <code>rmse</code>(소수 둘째 자리)로 담으세요.</p>`,
    `y = reg_decay['count']\np1 = smf.ols('count ~ hour', data=reg_decay).fit().fittedvalues\np2 = np.exp(smf.ols('np.log(count) ~ hour', data=reg_decay).fit().fittedvalues)\nrmse = [np.sqrt(((y - p) ** 2).mean()) for p in (p1, p2)]\nresult = pd.DataFrame({'model': ['직선', '로그'], 'rmse': np.round(rmse, 2)})`,
    `y <- reg_decay$count\np1 <- fitted(lm(count ~ hour, data = reg_decay))\np2 <- exp(fitted(lm(log(count) ~ hour, data = reg_decay)))\nrmse <- function(p) sqrt(mean((y - p)^2))\nresult <- data.frame(model = c("직선", "로그"), rmse = round(c(rmse(p1), rmse(p2)), 2))`,
    '<p>로그 모형의 예측은 <code>np.exp()</code> 로 되돌려요.</p>', '<p>로그 모형의 예측은 <code>exp()</code> 로 되돌려요.</p>'),

  // ================= ⑦ WLS · 자기상관 =================
  q(7, 3, 'reg_store', '흩어짐이 커지는지 확인하기', `<p><code>cost ~ customers</code> 를 맞춘 뒤, 고객 수가 <b>중앙값 이하</b>인 매장과 <b>초과</b>인 매장의 잔차 표준편차 <code>sd_resid</code>(소수 첫째 자리)를 <code>group</code>(<code>작은 매장, 큰 매장</code>) 순으로 담으세요. 크게 다르면 <b>이분산</b>이에요.</p>`,
    `m = smf.ols('cost ~ customers', data=reg_store).fit()\nbig = reg_store['customers'] > reg_store['customers'].median()\nresult = pd.DataFrame({'group': ['작은 매장', '큰 매장'], 'sd_resid': [round(m.resid[~big].std(), 1), round(m.resid[big].std(), 1)]})`,
    `m <- lm(cost ~ customers, data = reg_store)\nbig <- reg_store$customers > median(reg_store$customers)\nresult <- data.frame(group = c("작은 매장", "큰 매장"), sd_resid = round(c(sd(resid(m)[!big]), sd(resid(m)[big])), 1))`,
    '<p>잔차를 조건으로 나눠 <code>.std()</code></p>', '<p>잔차를 조건으로 나눠 <code>sd()</code></p>'),
  q(7, 3, 'reg_store', '가중최소제곱 (WLS)', `<p>오차의 표준편차가 <code>customers</code> 에 비례한다고 보고 가중치 <b>1 / customers²</b> 로 회귀해요. 보통 방법과 비교해 <code>method</code>(<code>OLS, WLS</code>), 기울기 <code>slope</code>, 기울기의 표준오차 <code>se</code> 를 담으세요.</p>${R4}`,
    `o = smf.ols('cost ~ customers', data=reg_store).fit()\nw = smf.wls('cost ~ customers', data=reg_store, weights=1 / reg_store['customers'] ** 2).fit()\nresult = pd.DataFrame({'method': ['OLS', 'WLS'], 'slope': [o.params['customers'], w.params['customers']], 'se': [o.bse['customers'], w.bse['customers']]}).round(4)`,
    `o <- summary(lm(cost ~ customers, data = reg_store))$coefficients\nw <- summary(lm(cost ~ customers, data = reg_store, weights = 1 / customers^2))$coefficients\nresult <- data.frame(method = c("OLS", "WLS"), slope = round(c(o[2, 1], w[2, 1]), 4), se = round(c(o[2, 2], w[2, 2]), 4))`,
    '<p><code>smf.wls(식, data=, weights=)</code>. 흩어짐이 큰 점은 덜 믿겠다는 뜻이에요.</p>', '<p><code>lm(..., weights = )</code>. 흩어짐이 큰 점은 덜 믿겠다는 뜻이에요.</p>'),
  q(7, 3, 'reg_series', '더빈-왓슨 통계량', `<p>시간 순서 자료는 오차가 앞 값을 닮기 쉬워요. <code>sales ~ ad</code> 의 잔차로 <code>dw</code> 와 1차 자기상관 <code>rho</code> 를 구해 한 행으로 담으세요. DW 는 2 근처면 정상, 0에 가까우면 양의 자기상관이에요.</p><pre class="out">DW  = Σ(e_t − e_{t−1})² / Σ e_t²\nrho = Σ e_t·e_{t−1} / Σ e_t²</pre>${R3}`,
    `e = smf.ols('sales ~ ad', data=reg_series).fit().resid.values\ndw = ((e[1:] - e[:-1]) ** 2).sum() / (e ** 2).sum()\nrho = (e[1:] * e[:-1]).sum() / (e ** 2).sum()\nresult = pd.DataFrame({'dw': [dw], 'rho': [rho]}).round(3)`,
    `e <- unname(resid(lm(sales ~ ad, data = reg_series)))\nn <- length(e)\ndw <- sum((e[-1] - e[-n])^2) / sum(e^2)\nrho <- sum(e[-1] * e[-n]) / sum(e^2)\nresult <- round(data.frame(dw, rho), 3)`,
    '<p><code>e[1:]</code> 은 두 번째부터, <code>e[:-1]</code> 은 마지막 빼고.</p>', '<p><code>e[-1]</code> 은 첫 값 빼고, <code>e[-n]</code> 은 마지막 값 빼고.</p>'),
  q(7, 4, 'reg_series', '자기상관 바로잡기 (코크란-오컷 한 번)', `<p>앞 문제의 <code>rho</code>(반올림하지 않은 값)로 자료를 바꿔 다시 회귀해요. 기울기 <code>slope</code> 와 새 잔차의 <code>dw</code> 를 한 행으로 담으세요. DW 가 2 쪽으로 갔나요?</p><pre class="out">y*_t = y_t − rho·y_{t−1},   x*_t = x_t − rho·x_{t−1}   (t = 2부터)\ny* ~ x* 의 기울기</pre>${R3}`,
    `e = smf.ols('sales ~ ad', data=reg_series).fit().resid.values\nrho = (e[1:] * e[:-1]).sum() / (e ** 2).sum()\ny, x = reg_series['sales'].values, reg_series['ad'].values\nd = pd.DataFrame({'ys': y[1:] - rho * y[:-1], 'xs': x[1:] - rho * x[:-1]})\nm = smf.ols('ys ~ xs', data=d).fit()\ne2 = m.resid.values\nresult = pd.DataFrame({'slope': [m.params['xs']], 'dw': [((e2[1:] - e2[:-1]) ** 2).sum() / (e2 ** 2).sum()]}).round(3)`,
    `e <- unname(resid(lm(sales ~ ad, data = reg_series)))\nn <- length(e)\nrho <- sum(e[-1] * e[-n]) / sum(e^2)\ny <- reg_series$sales; x <- reg_series$ad\nys <- y[-1] - rho * y[-n]\nxs <- x[-1] - rho * x[-n]\nm <- lm(ys ~ xs)\ne2 <- unname(resid(m)); k <- length(e2)\nresult <- round(data.frame(slope = unname(coef(m)[2]), dw = sum((e2[-1] - e2[-k])^2) / sum(e2^2)), 3)`,
    '<p>한 칸 밀린 값끼리 빼면 돼요.</p>', '<p>한 칸 밀린 값끼리 빼면 돼요.</p>'),

  // ================= ⑧ 공선성·선택 =================
  q(8, 2, 'reg_house', '서로 닮은 변수 찾기', `<p><code>area, rooms, floor, age, dist</code> 끼리의 상관계수 중 <b>절댓값이 가장 큰 쌍</b>을 찾아 <code>var1</code>, <code>var2</code>(위 순서대로), <code>cor</code> 를 한 행으로 담으세요.</p>${R3}`,
    `cols = ['area', 'rooms', 'floor', 'age', 'dist']\nc = reg_house[cols].corr()\nrows = [{'var1': a, 'var2': b, 'cor': round(c.loc[a, b], 3)} for i, a in enumerate(cols) for b in cols[i + 1:]]\nresult = pd.DataFrame(rows).sort_values('cor', key=abs, ascending=False).head(1)`,
    `cols <- c("area", "rooms", "floor", "age", "dist")\nm <- cor(reg_house[, cols])\nm[lower.tri(m, diag = TRUE)] <- 0\ni <- which(abs(m) == max(abs(m)), arr.ind = TRUE)[1, ]\nresult <- data.frame(var1 = cols[i[1]], var2 = cols[i[2]], cor = round(m[i[1], i[2]], 3))`,
    '<p>같은 쌍이 두 번 나오지 않게 뒤쪽 변수만 짝지어요.</p>', '<p><code>lower.tri</code> 로 아래쪽 절반을 지워 중복을 없애요.</p>', ''),
  q(8, 3, 'reg_house', '분산팽창지수 VIF', `<p><code>area, rooms, floor, age, dist</code> 각각의 VIF 를 구해 <code>variable</code>, <code>vif</code> 를 위 순서대로 담으세요.</p><pre class="out">VIF_j = 1 / (1 − R²_j)     R²_j: 변수 j 를 나머지 변수로 회귀했을 때의 R²</pre>${ROUND('둘')}`,
    `cols = ['area', 'rooms', 'floor', 'age', 'dist']\nvif = []\nfor c in cols:\n    others = ' + '.join(x for x in cols if x != c)\n    r2 = smf.ols(f'{c} ~ {others}', data=reg_house).fit().rsquared\n    vif.append(round(1 / (1 - r2), 2))\nresult = pd.DataFrame({'variable': cols, 'vif': vif})`,
    `cols <- c("area", "rooms", "floor", "age", "dist")\nvif <- sapply(cols, function(v) {\n  f <- reformulate(setdiff(cols, v), response = v)\n  1 / (1 - summary(lm(f, data = reg_house))$r.squared)\n})\nresult <- data.frame(variable = cols, vif = round(unname(vif), 2))`,
    '<p>식을 글자로 만들어요: <code>" + ".join(...)</code>. 5 안팎이면 주의, 10을 넘으면 심하다고 봐요.</p>', '<p><code>reformulate(원인들, response = 결과)</code> 로 식을 만들어요. 5 안팎이면 주의, 10을 넘으면 심하다고 봐요.</p>'),
  q(8, 3, 'reg_house', '공선성이 계수를 흔드는 모습', `<p>면적 계수의 표준오차가 <code>rooms</code> 를 넣으면 얼마나 커지는지 봐요. 모형 <code>price ~ area</code> 와 <code>price ~ area + rooms</code> 의 <code>area</code> 계수 <code>coef</code> 와 표준오차 <code>se</code> 를 <code>model</code>(<code>area, area+rooms</code>) 순으로 담으세요.</p>${R3}`,
    `a = smf.ols('price ~ area', data=reg_house).fit()\nb = smf.ols('price ~ area + rooms', data=reg_house).fit()\nresult = pd.DataFrame({'model': ['area', 'area+rooms'], 'coef': [a.params['area'], b.params['area']], 'se': [a.bse['area'], b.bse['area']]}).round(3)`,
    `a <- summary(lm(price ~ area, data = reg_house))$coefficients\nb <- summary(lm(price ~ area + rooms, data = reg_house))$coefficients\nresult <- data.frame(model = c("area", "area+rooms"), coef = round(c(a["area", 1], b["area", 1]), 3), se = round(c(a["area", 2], b["area", 2]), 3))`,
    '<p>표준오차는 <code>m.bse</code></p>', '<p>계수표의 2열이 표준오차</p>'),
  q(8, 4, 'reg_house', '능형회귀 (ridge) 직접 풀기', `<p>표준화한 자료로 능형회귀를 풀어요. <code>area, rooms</code> 두 변수에 대해 k = 0, 0.1, 0.5 일 때의 표준화 계수를 <code>k</code>, <code>area</code>, <code>rooms</code> 로 담으세요. k 가 커질수록 두 계수가 서로 비슷해지고 안정돼요.</p><pre class="out">계수 = (R + k·I)⁻¹ r\nR: 설명변수끼리의 상관행렬,  r: 각 설명변수와 price 의 상관</pre>${R3}`,
    `R = reg_house[['area', 'rooms']].corr().values\nr = reg_house[['area', 'rooms']].corrwith(reg_house['price']).values\nrows = []\nfor k in [0, 0.1, 0.5]:\n    b = np.linalg.solve(R + k * np.eye(2), r)\n    rows.append({'k': k, 'area': round(b[0], 3), 'rooms': round(b[1], 3)})\nresult = pd.DataFrame(rows)`,
    `X <- reg_house[, c("area", "rooms")]\nR <- cor(X); r <- cor(X, reg_house$price)\nresult <- do.call(rbind, lapply(c(0, 0.1, 0.5), function(k) {\n  b <- solve(R + k * diag(2), r)\n  data.frame(k = k, area = round(b[1], 3), rooms = round(b[2], 3))\n}))`,
    '<p><code>np.linalg.solve(A, b)</code>, 단위행렬은 <code>np.eye(2)</code></p>', '<p><code>solve(A, b)</code>, 단위행렬은 <code>diag(2)</code></p>', ''),
  q(8, 3, 'attitude', 'AIC 로 후보 모형 고르기', `<p>세 후보의 AIC 를 <b>공식으로</b> 구해 <code>model</code>(변수를 <code>+</code> 로 이은 글자), <code>aic</code>(소수 둘째 자리)를 작은 순으로 담으세요: <code>complaints</code>, <code>complaints+learning</code>, <code>complaints+learning+advance</code></p><pre class="out">AIC = n·log(SSE / n) + 2p     p: 절편을 포함한 계수 수</pre>`,
    `rows = []\nfor name in ['complaints', 'complaints+learning', 'complaints+learning+advance']:\n    m = smf.ols('rating ~ ' + name, data=attitude).fit()\n    n = len(attitude)\n    rows.append({'model': name, 'aic': round(n * np.log((m.resid ** 2).sum() / n) + 2 * len(m.params), 2)})\nresult = pd.DataFrame(rows).sort_values('aic')`,
    `ms <- c("complaints", "complaints+learning", "complaints+learning+advance")\naic <- sapply(ms, function(s) extractAIC(lm(as.formula(paste("rating ~", s)), data = attitude))[2])\nresult <- data.frame(model = ms, aic = round(unname(aic), 2))\nresult <- result[order(result$aic), ]`,
    '<p><code>m.aic</code> 는 상수가 더해진 다른 공식이라 숫자가 달라요. 순위는 같아요.</p>', '<p><code>extractAIC(m)[2]</code> 가 이 공식이에요. <code>AIC(m)</code> 은 상수가 더해져 숫자가 달라요.</p>'),
  q(8, 4, 'reg_house', '후진 제거법', `<p><code>price</code> 를 <code>area, rooms, floor, age, dist, parking</code> 전부로 시작해, <b>AIC(위 공식)가 더 작아지지 않을 때까지</b> 변수를 하나씩 빼요. 매번 뺐을 때 AIC 가 가장 작아지는 변수를 빼세요. 남은 변수를 <code>kept</code> 열에 가나다(알파벳) 순으로 담으세요.</p>`,
    `def aic(vs):\n    m = smf.ols('price ~ ' + ' + '.join(vs), data=reg_house).fit()\n    n = len(reg_house)\n    return n * np.log((m.resid ** 2).sum() / n) + 2 * len(m.params)\n\nkeep = ['area', 'rooms', 'floor', 'age', 'dist', 'parking']\nwhile len(keep) > 1:\n    trials = {v: aic([x for x in keep if x != v]) for v in keep}\n    v = min(trials, key=trials.get)\n    if trials[v] >= aic(keep):\n        break\n    keep.remove(v)\nresult = pd.DataFrame({'kept': sorted(keep)})`,
    `full <- lm(price ~ area + rooms + floor + age + dist + parking, data = reg_house)\nbest <- step(full, direction = "backward", trace = 0)\nresult <- data.frame(kept = sort(attr(terms(best), "term.labels")))`,
    '<p>"하나씩 빼 본 AIC" 사전을 만들고 <code>min(사전, key=사전.get)</code> 으로 뺄 변수를 골라요.</p>', '<p><code>step(모형, direction = "backward", trace = 0)</code>. 자동 선택은 후보일 뿐, 해석이 되는지 사람이 확인해야 해요.</p>'),

  // ================= ⑨ 로지스틱 =================
  q(9, 2, 'churn_customers', '0/1 결과에는 로지스틱', `<p>이탈(<code>churned</code>)을 <code>tenure_months + app_visits</code> 로 설명하는 로지스틱 회귀의 계수를 <code>term</code>(<code>절편, tenure_months, app_visits</code>), <code>coef</code> 로 담으세요.</p>${R3}`,
    `m = smf.logit('churned ~ tenure_months + app_visits', data=churn_customers).fit(disp=0)\nresult = pd.DataFrame({'term': ['절편', 'tenure_months', 'app_visits'], 'coef': m.params.round(3).values})`,
    `m <- glm(churned ~ tenure_months + app_visits, data = churn_customers, family = binomial)\nresult <- data.frame(term = c("절편", "tenure_months", "app_visits"), coef = round(unname(coef(m)), 3))`,
    '<p><code>smf.logit(식, data=).fit(disp=0)</code></p>', '<p><code>glm(식, data = , family = binomial)</code></p>'),
  q(9, 2, 'churn_customers', '오즈비로 해석하기', `<p>같은 모형에서 절편을 뺀 두 변수의 오즈비 <code>or</code>(e^계수)와, 변수가 1 커질 때 오즈가 몇 % 변하는지 <code>pct</code>(소수 첫째 자리)를 <code>term</code> 과 함께 담으세요. <code>or</code> 는 소수 셋째 자리.</p>`,
    `m = smf.logit('churned ~ tenure_months + app_visits', data=churn_customers).fit(disp=0)\no = np.exp(m.params.iloc[1:])\nresult = pd.DataFrame({'term': ['tenure_months', 'app_visits'], 'or': o.round(3).values, 'pct': ((o - 1) * 100).round(1).values})`,
    `m <- glm(churned ~ tenure_months + app_visits, data = churn_customers, family = binomial)\no <- unname(exp(coef(m)[-1]))\nresult <- data.frame(term = c("tenure_months", "app_visits"), or = round(o, 3), pct = round((o - 1) * 100, 1))`,
    '<p>오즈 = 일어날 확률 ÷ 안 일어날 확률. 오즈비 0.9 → 오즈가 10% 감소.</p>', '<p>오즈 = 일어날 확률 ÷ 안 일어날 확률. 오즈비 0.9 → 오즈가 10% 감소.</p>'),
  q(9, 3, 'churn_customers', '확률로 예측하기', `<p>월 방문 12회인 고객이 이용 <b>1, 12, 36개월</b>째일 때 이탈 확률 <code>prob</code> 를 <code>tenure_months</code> 와 함께 담으세요.</p><pre class="out">확률 = 1 / (1 + e^−(b0 + b1·x1 + b2·x2))</pre>${R3}`,
    `m = smf.logit('churned ~ tenure_months + app_visits', data=churn_customers).fit(disp=0)\nnew = pd.DataFrame({'tenure_months': [1, 12, 36], 'app_visits': 12})\nresult = pd.DataFrame({'tenure_months': new['tenure_months'], 'prob': m.predict(new).round(3)})`,
    `m <- glm(churned ~ tenure_months + app_visits, data = churn_customers, family = binomial)\nnew <- data.frame(tenure_months = c(1, 12, 36), app_visits = 12)\nresult <- data.frame(tenure_months = new$tenure_months, prob = round(unname(predict(m, new, type = "response")), 3))`,
    '<p><code>m.predict(새표)</code> 는 확률을 줘요.</p>', '<p><code>type = "response"</code> 를 빼면 확률이 아니라 로그 오즈가 나와요.</p>'),
  q(9, 4, 'churn_customers', '모형이 나아졌나: 가능도비 검정', `<p><code>tenure_months</code> 만 있는 모형에 <code>app_visits</code> 를 더한 것이 의미 있는지 검정해요. <code>G</code>(소수 셋째 자리)와 <code>p</code>(소수 다섯째 자리)를 한 행으로 담으세요.</p><pre class="out">G = 2 × (큰 모형 로그가능도 − 작은 모형 로그가능도),  자유도 1인 카이제곱</pre>`,
    `a = smf.logit('churned ~ tenure_months', data=churn_customers).fit(disp=0)\nb = smf.logit('churned ~ tenure_months + app_visits', data=churn_customers).fit(disp=0)\nG = 2 * (b.llf - a.llf)\nresult = pd.DataFrame({'G': [round(G, 3)], 'p': [round(stats.chi2.sf(G, 1), 5)]})`,
    `a <- glm(churned ~ tenure_months, data = churn_customers, family = binomial)\nb <- glm(churned ~ tenure_months + app_visits, data = churn_customers, family = binomial)\nG <- as.numeric(2 * (logLik(b) - logLik(a)))\nresult <- data.frame(G = round(G, 3), p = round(pchisq(G, 1, lower.tail = FALSE), 5))`,
    '<p>로그가능도는 <code>m.llf</code>, 확률은 <code>stats.chi2.sf(G, 1)</code></p>', '<p><code>logLik(m)</code>, <code>pchisq(G, 1, lower.tail = FALSE)</code>. <code>anova(a, b, test = "Chisq")</code> 와 같아요.</p>', SMF + STATS),

  // ================= ⑩ 프로젝트 =================
  q(10, 2, 'reg_house', '① 처음 모형', `<p><b>과제:</b> 집값을 설명하는 모형을 만들어 보고하세요. 먼저 모든 변수(<code>area, rooms, floor, age, dist, parking</code>)를 넣은 모형의 <code>term</code>(절편 제외, 이 순서), <code>coef</code>, <code>p</code> 를 담으세요.</p>${R3}`,
    `m = smf.ols('price ~ area + rooms + floor + age + dist + parking', data=reg_house).fit()\nresult = pd.DataFrame({'term': m.params.index[1:], 'coef': m.params.iloc[1:].round(3).values, 'p': m.pvalues.iloc[1:].round(3).values})`,
    `s <- summary(lm(price ~ area + rooms + floor + age + dist + parking, data = reg_house))$coefficients[-1, ]\nresult <- data.frame(term = rownames(s), coef = round(unname(s[, 1]), 3), p = round(unname(s[, 4]), 3))`,
    '<p>p값이 큰 변수가 무엇인지, 면적과 방 수가 어떻게 나오는지 봐 두세요.</p>', '<p>p값이 큰 변수가 무엇인지, 면적과 방 수가 어떻게 나오는지 봐 두세요.</p>'),
  q(10, 3, 'reg_house', '② 줄여도 되는지 검정', `<p><code>rooms</code>(면적과 겹침)와 <code>parking</code> 을 뺀 모형으로 줄여도 되는지 부분 F-검정을 하고 <code>F</code>(셋째 자리), <code>p</code>(셋째 자리), 두 모형의 수정 R² <code>adj_full</code>, <code>adj_small</code>(넷째 자리)을 한 행으로 담으세요.</p>`,
    `full = smf.ols('price ~ area + rooms + floor + age + dist + parking', data=reg_house).fit()\nsmall = smf.ols('price ~ area + floor + age + dist', data=reg_house).fit()\nF, p, _ = full.compare_f_test(small)\nresult = pd.DataFrame({'F': [round(F, 3)], 'p': [round(p, 3)], 'adj_full': [round(full.rsquared_adj, 4)], 'adj_small': [round(small.rsquared_adj, 4)]})`,
    `full <- lm(price ~ area + rooms + floor + age + dist + parking, data = reg_house)\nsmall <- lm(price ~ area + floor + age + dist, data = reg_house)\na <- anova(small, full)\nresult <- data.frame(F = round(a$F[2], 3), p = round(a$\`Pr(>F)\`[2], 3), adj_full = round(summary(full)$adj.r.squared, 4), adj_small = round(summary(small)$adj.r.squared, 4))`,
    '<p>p 가 0.05 이상이면 줄인 모형으로 충분해요.</p>', '<p>p 가 0.05 이상이면 줄인 모형으로 충분해요.</p>'),
  g(10, 3, 'reg_house', '③ 잔차 점검', '<p>줄인 모형 <code>price ~ area + floor + age + dist</code> 의 예측값 대 잔차 산점도를 그리세요. 휘거나 벌어지는 무늬가 있나요?</p><p>제목 <code>집값 모형 잔차</code>, x축 <code>예측값</code>, y축 <code>잔차</code>.</p>',
    `m = smf.ols('price ~ area + floor + age + dist', data=reg_house).fit()\nplt.scatter(m.fittedvalues, m.resid)\nplt.title('집값 모형 잔차')\nplt.xlabel('예측값')\nplt.ylabel('잔차')`,
    `m <- lm(price ~ area + floor + age + dist, data = reg_house)\nd <- data.frame(f = fitted(m), e = resid(m))\np <- ggplot(d, aes(f, e)) + geom_point() + labs(title = "집값 모형 잔차", x = "예측값", y = "잔차")`,
    '<p>④단원의 잔차 그림과 같은 방법이에요.</p>', '<p>④단원의 잔차 그림과 같은 방법이에요.</p>', { imp: SMF, check: LAB }),
  q(10, 4, 'reg_house', '④ 새 집 가격 예측 보고', `<p>줄인 모형으로 <b>면적 84, 10층, 5년 된, 역까지 1km</b> 인 집의 예측 가격 <code>fit</code> 과 95% <b>예측구간</b> <code>low, high</code> 를 한 행으로 담으세요. (백만원, 정수로 반올림) "얼마쯤이고, 어디까지 벌어질 수 있다"가 보고의 결론이에요.</p>`,
    `m = smf.ols('price ~ area + floor + age + dist', data=reg_house).fit()\nnew = pd.DataFrame({'area': [84], 'floor': [10], 'age': [5], 'dist': [1]})\nf = m.get_prediction(new).summary_frame(alpha=0.05)\nresult = pd.DataFrame({'fit': f['mean'], 'low': f['obs_ci_lower'], 'high': f['obs_ci_upper']}).round(0)`,
    `m <- lm(price ~ area + floor + age + dist, data = reg_house)\nnew <- data.frame(area = 84, floor = 10, age = 5, dist = 1)\nv <- predict(m, new, interval = "prediction")\nresult <- round(data.frame(fit = v[1], low = v[2], high = v[3]))`,
    '<p>집 한 채를 예측하니 <code>obs_ci_</code> 를 써요.</p>', '<p>집 한 채를 예측하니 <code>interval = "prediction"</code>.</p>'),
];

export const mregDs = L.map(x => x.ds);
export const mregR = L.map(x => x.r);
