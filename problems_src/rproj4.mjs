// R 프로젝트 ④ — 기초통계학 과제2 「회사가 많은 곳일수록 성매매 업소(유흥·안마 업소)도 많을까?」 따라 하기
// 데이터는 서울 25개 자치구를 본떠 만든 연습용 모의 데이터(gu_*)예요. 실제 통계가 아니라서 결과 값은 실제와 달라요.
// gu_panel: gu, year(2015~2024), worker(총종사자수), corp(회사법인 종사자수), bar(유흥업소 수), massage(안마업소 수), crime(경찰서 신고 건수)
import VAL from './rproj_values.mjs';

const t = (call, expected) => ({ call, expected: expected !== undefined ? expected : VAL[call], visible: false });
const V = (...xs) => xs.map((x, i) => ({ ...x, visible: i < 2 }));
const CAT = 'R 프로젝트 ④ 업소 분석 (과제2 따라 하기)';
const P = '<p class="muted">데이터 <code>gu_panel</code>(열: <code>gu, year, worker, corp, bar, massage, crime</code>; 25개 구 × 2015~2024년 = 250행)이 이미 불러와져 있어요. 과제를 본떠 만든 <b>연습용 모의 데이터</b>예요.</p>';
const p = (level, title, sig, desc, solution, hint, tests) => {
  const m = sig.match(/^(\w+)\((.*)\)$/);
  return { track: 'r', category: CAT, level, title, desc, solution, hint, tests: V(...tests), starter: `${m[1]} <- function(${m[2]}) {\n  \n}\n`, datasets: ['gu_panel'] };
};

export default [
  p(1, '① 자료 훑어보기', 'panel_overview(df)',
    `${P}<p>분석의 첫걸음은 자료의 모양을 아는 거예요. <code>panel_overview(df)</code>는 <code>list(n_row = 행 수, n_gu = 서로 다른 구의 수, years = 연도의 최솟값과 최댓값, n_na = 전체 결측치 개수)</code>를 돌려줘요.</p>`,
    `panel_overview <- function(df) {\n  list(n_row = nrow(df), n_gu = length(unique(df$gu)), years = range(df$year), n_na = sum(is.na(df)))\n}\n`, '<p><code>unique</code>, <code>range</code>, <code>is.na</code>를 조합해요.</p>',
    [t('panel_overview(gu_panel)$n_row', 250), t('panel_overview(gu_panel)$n_gu', 25), t('panel_overview(gu_panel)$years', [2015, 2024]), t('panel_overview(gu_panel)$n_na'), t('panel_overview(data.frame(gu = c("a", "b"), year = c(1, 3), x = c(NA, 1)))$n_na', 1)]),
  p(1, '② 한 해만 골라서 평균 보기', 'year_mean(df, yr, col)',
    `${P}<p><code>yr</code>년 행만 골라 열 <code>col</code>의 <b>평균</b>을 소수 첫째 자리까지 반올림해 돌려주는 <code>year_mean(df, yr, col)</code>를 만드세요. 모든 구를 한 번에 요약하는 첫 숫자예요.</p>`,
    `year_mean <- function(df, yr, col) {\n  round(mean(df[df$year == yr, col]), 1)\n}\n`, '<p><code>df[df$year == yr, col]</code>은 yr년 행의 col 열이에요.</p>',
    [t('year_mean(gu_panel, 2024, "bar")'), t('year_mean(gu_panel, 2015, "worker")'), t('year_mean(data.frame(year = c(1, 1, 2), x = c(2, 4, 100)), 1, "x")', 3), t('year_mean(gu_panel, 2020, "crime")')]),
  p(2, '③ 같은 해, 두 변수의 상관계수', 'corr_year(df, yr, a, b)',
    `${P}<p>과제의 핵심 질문 "회사가 많은 곳일수록 업소도 많을까?"를 숫자로 답해 볼게요. <code>yr</code>년 행에서 열 <code>a</code>와 열 <code>b</code>의 <b>피어슨 상관계수</b>를 소수 셋째 자리까지 반올림해 돌려주는 <code>corr_year(df, yr, a, b)</code>를 만드세요.</p>`,
    `corr_year <- function(df, yr, a, b) {\n  d <- df[df$year == yr, ]\n  round(cor(d[[a]], d[[b]]), 3)\n}\n`, '<p>한 해의 25개 구만 남긴 뒤 <code>cor(d[[a]], d[[b]])</code>.</p>',
    [t('corr_year(gu_panel, 2024, "worker", "bar")'), t('corr_year(gu_panel, 2024, "corp", "massage")'), t('corr_year(data.frame(year = c(1, 1, 1, 1), x = 1:4, y = c(1, 3, 2, 4)), 1, "x", "y")', 0.8), t('corr_year(gu_panel, 2018, "worker", "crime")')]),
  p(2, '④ 모든 연도의 상관계수', 'corr_by_year(df, a, b)',
    `${P}<p>연도마다 <code>a</code>와 <code>b</code>의 상관계수(소수 셋째 자리 반올림)를 구해 <b>연도 오름차순 벡터</b>로 돌려주는 <code>corr_by_year(df, a, b)</code>를 만드세요. 결과가 해마다 비슷하게 나오면 관계가 안정적이라고 볼 수 있어요. (<code>sapply</code>)</p>`,
    `corr_by_year <- function(df, a, b) {\n  years <- sort(unique(df$year))\n  sapply(years, function(y) {\n    d <- df[df$year == y, ]\n    round(cor(d[[a]], d[[b]]), 3)\n  })\n}\n`, '<p>연도 벡터를 <code>sapply</code>에 넣고, 안에서 연도 한 개의 상관계수를 구해요.</p>',
    [t('corr_by_year(gu_panel, "worker", "bar")'), t('corr_by_year(gu_panel, "corp", "massage")'), t('corr_by_year(data.frame(year = c(1, 1, 1, 2, 2, 2), x = c(1, 2, 3, 1, 2, 3), y = c(1, 2, 3, 3, 2, 1)), "x", "y")', [1, -1]), t('length(corr_by_year(gu_panel, "worker", "crime"))', 10)]),
  p(2, '⑤ 비율로 바꿔 비교하기', 'add_rate(df)',
    `${P}<p>종사자가 많은 구는 업소도 많기 마련이라 개수를 그대로 비교하면 불공평해요. <code>df</code>에 새 열 <code>bar_rate</code>(<b>종사자 1000명당 유흥업소 수</b>)를 붙여 돌려주는 <code>add_rate(df)</code>를 만드세요. 값은 반올림하지 않아도 돼요.</p>`,
    `add_rate <- function(df) {\n  df$bar_rate <- df$bar / df$worker * 1000\n  df\n}\n`, '<p><code>df$새열 &lt;- 계산식</code></p>',
    [t('round(add_rate(gu_panel)$bar_rate[1], 4)'), t('ncol(add_rate(gu_panel))', 8), t('round(sum(add_rate(gu_panel)$bar_rate), 3)'), t('add_rate(data.frame(bar = c(5, 10), worker = c(1000, 5000)))$bar_rate', [5, 2])]),
  p(3, '⑥ 단순회귀 기울기', 'slope_year(df, yr, y, x)',
    `${P}<p><code>yr</code>년 행에서 열 <code>y</code>를 열 <code>x</code>로 설명하는 <b>단순회귀</b> <code>lm(y ~ x)</code>의 <b>기울기</b>를 소수 넷째 자리까지 반올림해 돌려주는 <code>slope_year(df, yr, y, x)</code>를 만드세요. 기울기는 "x가 1 늘 때 y가 평균 몇 늘어나는가"예요.</p>`,
    `slope_year <- function(df, yr, y, x) {\n  d <- df[df$year == yr, ]\n  fit <- lm(d[[y]] ~ d[[x]])\n  round(unname(coef(fit)[2]), 4)\n}\n`, '<p><code>coef(fit)</code>은 절편과 기울기 두 값을 줘요. 두 번째가 기울기.</p>',
    [t('slope_year(data.frame(year = c(1, 1, 1, 1), x = 1:4, y = c(2, 4, 6, 8)), 1, "y", "x")', 2), t('slope_year(gu_panel, 2024, "bar", "worker")'), t('slope_year(gu_panel, 2024, "massage", "corp")'), t('slope_year(data.frame(year = c(1, 1, 1), x = c(1, 2, 3), y = c(5, 3, 1)), 1, "y", "x")', -2)]),
  p(3, '⑦ 상관의 유의성 (p-value)', 'cor_pvalue(df, yr, a, b)',
    `${P}<p><code>yr</code>년 행에서 열 <code>a</code>와 <code>b</code>의 상관이 <b>우연이라고 보기 어려운지</b> 확인해 봐요. 상관 검정 <code>cor.test()</code>의 <b>p-value</b>를 소수 넷째 자리까지 반올림해 돌려주는 <code>cor_pvalue(df, yr, a, b)</code>를 만드세요.</p>${'<p class="muted">p-value가 0.05보다 작으면 "상관이 없다"는 가설을 기각해요(통계적으로 유의).</p>'}`,
    `cor_pvalue <- function(df, yr, a, b) {\n  d <- df[df$year == yr, ]\n  round(cor.test(d[[a]], d[[b]])$p.value, 4)\n}\n`, '<p><code>cor.test(x, y)$p.value</code></p>',
    [t('cor_pvalue(gu_panel, 2024, "worker", "bar")'), t('cor_pvalue(gu_panel, 2024, "corp", "massage")'), t('cor_pvalue(gu_panel, 2015, "worker", "crime")'), t('cor_pvalue(gu_panel, 2020, "corp", "bar")')]),
  p(3, '⑧ 상관이 유의한 연도 세기', 'n_significant(df, a, b)',
    `${P}<p>연도별로 열 <code>a</code>, <code>b</code>의 상관 검정 p-value가 <b>0.05 미만</b>인 해가 몇 해인지 돌려주는 <code>n_significant(df, a, b)</code>를 만드세요.</p>`,
    `n_significant <- function(df, a, b) {\n  years <- sort(unique(df$year))\n  pv <- sapply(years, function(y) {\n    d <- df[df$year == y, ]\n    cor.test(d[[a]], d[[b]])$p.value\n  })\n  sum(pv < 0.05)\n}\n`, '<p>연도별 p-value 벡터를 만든 뒤 <code>sum(pv &lt; 0.05)</code>.</p>',
    [t('n_significant(gu_panel, "worker", "bar")'), t('n_significant(gu_panel, "corp", "massage")'), t('n_significant(gu_panel, "worker", "crime")'), t('n_significant(gu_panel, "corp", "bar")')]),
  p(3, '⑨ 가장 많은 구와 가장 적은 구', 'extreme_gu(df, yr, col)',
    `${P}<p><code>yr</code>년에 열 <code>col</code> 값이 <b>가장 큰 구와 가장 작은 구의 이름</b>을 <code>c(최대 구, 최소 구)</code>로 돌려주는 <code>extreme_gu(df, yr, col)</code>를 만드세요. (동점은 먼저 나온 구)</p>`,
    `extreme_gu <- function(df, yr, col) {\n  d <- df[df$year == yr, ]\n  c(d$gu[which.max(d[[col]])], d$gu[which.min(d[[col]])])\n}\n`, '<p><code>which.max</code>/<code>which.min</code>은 위치를 줘요. 그 위치로 구 이름을 꺼내요.</p>',
    [t('extreme_gu(gu_panel, 2024, "bar")'), t('extreme_gu(gu_panel, 2024, "worker")'), t('extreme_gu(data.frame(gu = c("a", "b", "c"), year = 1, x = c(3, 9, 1)), 1, "x")', ['b', 'c']), t('extreme_gu(gu_panel, 2015, "massage")')]),
  p(3, '⑩ 코로나 전후 비교', 'before_after(df, col, cut)',
    `${P}<p>해 <code>cut</code>(예: 2020) <b>이전(cut 미만)</b>과 <b>이후(cut 이상)</b> 두 시기에 열 <code>col</code>의 전체 평균을 구해 <code>c(이전 평균, 이후 평균)</code>을 소수 첫째 자리까지 반올림해 돌려주는 <code>before_after(df, col, cut)</code>를 만드세요.</p>`,
    `before_after <- function(df, col, cut) {\n  c(round(mean(df[[col]][df$year < cut]), 1), round(mean(df[[col]][df$year >= cut]), 1))\n}\n`, '<p>논리 인덱스로 시기를 나눠요: <code>df[[col]][df$year &lt; cut]</code></p>',
    [t('before_after(gu_panel, "bar", 2020)'), t('before_after(gu_panel, "crime", 2020)'), t('before_after(data.frame(year = c(1, 2, 3, 4), x = c(10, 20, 40, 60)), "x", 3)', [15, 50]), t('before_after(gu_panel, "worker", 2020)')]),
  p(4, '⑪ 결과를 한눈에: 요약 리스트', 'analyze_year(df, yr)',
    `${P}<p><code>yr</code>년을 분석한 결과를 <b>이름 있는 리스트</b>로 돌려주는 <code>analyze_year(df, yr)</code>를 만드세요.</p><ul><li><code>n</code>: 그 해의 구 수</li><li><code>r_bar</code>: <code>worker</code>와 <code>bar</code>의 상관계수 (소수 셋째 자리 반올림)</li><li><code>r_massage</code>: <code>worker</code>와 <code>massage</code>의 상관계수 (소수 셋째 자리 반올림)</li><li><code>p_bar</code>: <code>worker</code>–<code>bar</code> 상관 검정 p-value (소수 넷째 자리 반올림)</li><li><code>slope_bar</code>: <code>bar ~ worker</code> 회귀 기울기 (소수 여섯째 자리 반올림)</li></ul>`,
    `analyze_year <- function(df, yr) {\n  d <- df[df$year == yr, ]\n  list(\n    n = nrow(d),\n    r_bar = round(cor(d$worker, d$bar), 3),\n    r_massage = round(cor(d$worker, d$massage), 3),\n    p_bar = round(cor.test(d$worker, d$bar)$p.value, 4),\n    slope_bar = round(unname(coef(lm(d$bar ~ d$worker))[2]), 6)\n  )\n}\n`, '<p>한 해의 표 <code>d</code>를 먼저 만들고 앞의 단계들을 하나씩 모아 <code>list(...)</code>로 묶어요.</p>',
    [t('analyze_year(gu_panel, 2024)$n', 25), t('analyze_year(gu_panel, 2024)$r_bar'), t('analyze_year(gu_panel, 2024)$r_massage'), t('analyze_year(gu_panel, 2024)$p_bar'), t('analyze_year(gu_panel, 2024)$slope_bar'), t('analyze_year(gu_panel, 2017)$r_bar')]),
  p(5, '⑫ 최종 결론 문장 만들기', 'conclude(df, yr)',
    `${P}<p>마지막으로 결과를 <b>문장으로</b> 정리해요. <code>yr</code>년 <code>worker</code>와 <code>bar</code>의 상관 검정 결과로 다음 문자열 하나를 돌려주는 <code>conclude(df, yr)</code>를 만드세요.</p><ul><li>p-value가 0.05 미만이고 상관계수가 <b>양수</b>: <code>"yr년: 종사자가 많은 구일수록 유흥업소가 많다 (r=상관계수)"</code></li><li>p-value가 0.05 미만이고 상관계수가 <b>음수</b>: <code>"yr년: 종사자가 많은 구일수록 유흥업소가 적다 (r=상관계수)"</code></li><li>그 밖: <code>"yr년: 뚜렷한 관계를 찾기 어렵다 (r=상관계수)"</code></li></ul><p>상관계수는 소수 둘째 자리까지 반올림해 넣어요. 예: <code>"2024년: 종사자가 많은 구일수록 유흥업소가 많다 (r=0.55)"</code></p>`,
    `conclude <- function(df, yr) {\n  d <- df[df$year == yr, ]\n  r <- round(cor(d$worker, d$bar), 2)\n  p <- cor.test(d$worker, d$bar)$p.value\n  tail <- paste0(" (r=", r, ")")\n  if (p < 0.05 && r > 0) {\n    paste0(yr, "년: 종사자가 많은 구일수록 유흥업소가 많다", tail)\n  } else if (p < 0.05 && r < 0) {\n    paste0(yr, "년: 종사자가 많은 구일수록 유흥업소가 적다", tail)\n  } else {\n    paste0(yr, "년: 뚜렷한 관계를 찾기 어렵다", tail)\n  }\n}\n`, '<p><code>paste0()</code>으로 글을 이어 붙이고, <code>if / else if / else</code>로 세 경우를 나눠요. 상관 방향은 부호로 판단해요.</p>',
    [t('conclude(gu_panel, 2024)'), t('conclude(gu_panel, 2018)'), t('conclude(gu_panel, 2015)'), t('conclude(gu_panel, 2021)')]),
];
