export default {
 "sum(police_clean(gu_police)$X2024)": 477,
 "count_active(gu_bar, 2015)": 1294,
 "count_active(gu_bar, 2024)": 1690,
 "count_active(gu_bar, 2000)": 454,
 "sum(corp_long(gu_company)$corp)": 35252186,
 "sum(corp_long(gu_company)$year)": 504875,
 "corp_long(gu_company)$corp[1]": 190909,
 "n_closed(gu_bar)": 1038,
 "n_closed(gu_massage)": 161,
 "nrow(add_gu(gu_bar, gu_code))": 2728,
 "sum(add_gu(gu_bar, gu_code)$gu == \"강남구\")": 332,
 "sum(bar_count(gu_bar, gu_code, 2015:2024)$bar)": 15324,
 "sum(bar_count(gu_bar, gu_code, 2015)$bar)": 1294,
 "bar_count(gu_bar, gu_code, 2015)$bar[1:3]": [
  53,
  139,
  24
 ],
 "sum(merge_panel(gu_company_long, gu_police_gu)$crime)": 4086,
 "year_totals(gu_panel, \"bar\")": [
  1294,
  1354,
  1402,
  1461,
  1517,
  1568,
  1628,
  1682,
  1728,
  1690
 ],
 "year_totals(gu_panel, \"worker\")": [
  5042636,
  5075848,
  5115160,
  5145072,
  5149581,
  5787646,
  5789170,
  5859151,
  5827212,
  5815052
 ],
 "top_gu(gu_panel, 2024, \"bar\", 3)": [
  "강남구",
  "중구",
  "영등포구"
 ],
 "top_gu(gu_panel, 2015, \"worker\", 3)": [
  "강남구",
  "중구",
  "영등포구"
 ],
 "cor_round(gu_panel$worker, gu_panel$bar)": 0.935,
 "panel_overview(gu_panel)$n_na": 0,
 "year_mean(gu_panel, 2024, \"bar\")": 67.6,
 "year_mean(gu_panel, 2015, \"worker\")": 201705.4,
 "year_mean(gu_panel, 2020, \"crime\")": 8.9,
 "corr_year(gu_panel, 2024, \"worker\", \"bar\")": 0.945,
 "corr_year(gu_panel, 2024, \"corp\", \"massage\")": 0.852,
 "corr_year(gu_panel, 2018, \"worker\", \"crime\")": 0.901,
 "corr_by_year(gu_panel, \"worker\", \"bar\")": [
  0.939,
  0.944,
  0.941,
  0.936,
  0.929,
  0.932,
  0.928,
  0.939,
  0.941,
  0.945
 ],
 "corr_by_year(gu_panel, \"corp\", \"massage\")": [
  0.857,
  0.867,
  0.851,
  0.885,
  0.882,
  0.883,
  0.875,
  0.871,
  0.88,
  0.852
 ],
 "round(add_rate(gu_panel)$bar_rate[1], 4)": 0.1888,
 "round(sum(add_rate(gu_panel)$bar_rate), 3)": 70.461,
 "slope_year(gu_panel, 2024, \"bar\", \"worker\")": 0.0003,
 "slope_year(gu_panel, 2024, \"massage\", \"corp\")": 0.0001,
 "cor_pvalue(gu_panel, 2024, \"worker\", \"bar\")": 0,
 "cor_pvalue(gu_panel, 2024, \"corp\", \"massage\")": 0,
 "cor_pvalue(gu_panel, 2015, \"worker\", \"crime\")": 0,
 "cor_pvalue(gu_panel, 2020, \"corp\", \"bar\")": 0,
 "n_significant(gu_panel, \"worker\", \"bar\")": 10,
 "n_significant(gu_panel, \"corp\", \"massage\")": 10,
 "n_significant(gu_panel, \"worker\", \"crime\")": 10,
 "n_significant(gu_panel, \"corp\", \"bar\")": 10,
 "extreme_gu(gu_panel, 2024, \"bar\")": [
  "강남구",
  "도봉구"
 ],
 "extreme_gu(gu_panel, 2024, \"worker\")": [
  "강남구",
  "강북구"
 ],
 "extreme_gu(gu_panel, 2015, \"massage\")": [
  "강남구",
  "도봉구"
 ],
 "before_after(gu_panel, \"bar\", 2020)": [
  56.2,
  66.4
 ],
 "before_after(gu_panel, \"crime\", 2020)": [
  18.2,
  14.5
 ],
 "before_after(gu_panel, \"worker\", 2020)": [
  204226.4,
  232625.8
 ],
 "analyze_year(gu_panel, 2024)$r_bar": 0.945,
 "analyze_year(gu_panel, 2024)$r_massage": 0.877,
 "analyze_year(gu_panel, 2024)$p_bar": 0,
 "analyze_year(gu_panel, 2024)$slope_bar": 0.00029,
 "analyze_year(gu_panel, 2017)$r_bar": 0.941,
 "conclude(gu_panel, 2024)": "2024년: 종사자가 많은 구일수록 유흥업소가 많다 (r=0.95)",
 "conclude(gu_panel, 2018)": "2018년: 종사자가 많은 구일수록 유흥업소가 많다 (r=0.94)",
 "conclude(gu_panel, 2015)": "2015년: 종사자가 많은 구일수록 유흥업소가 많다 (r=0.94)",
 "conclude(gu_panel, 2021)": "2021년: 종사자가 많은 구일수록 유흥업소가 많다 (r=0.93)"
};
