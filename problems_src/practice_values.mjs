export default {
 "limit_range([0, 3, 7], 1, 5).tolist()": [
  1,
  3,
  5
 ],
 "limit_range([[-1, 2], [9, 4]], 0, 5).tolist()": [
  [
   0,
   2
  ],
  [
   5,
   4
  ]
 ],
 "limit_range([5, 5], 1, 5).tolist()": [
  5,
  5
 ],
 "limit_range([-9, 0, 9], -1, 1).tolist()": [
  -1,
  0,
  1
 ],
 "nan_report([1, np.nan, 3])": [
  1,
  2
 ],
 "nan_report([np.nan, np.nan, 4, 5])": [
  2,
  4.5
 ],
 "nan_report([1, 2])": [
  0,
  1.5
 ],
 "nan_report([0, np.nan, 0, 1])": [
  1,
  0.33
 ],
 "safe_ctr([5, 0, 3], [100, 0, 50]).tolist()": [
  0.05,
  0,
  0.06
 ],
 "safe_ctr([1, 1], [3, 0]).tolist()": [
  0.333,
  0
 ],
 "safe_ctr([0], [0]).tolist()": [
  0
 ],
 "safe_ctr([2, 0, 7], [3, 5, 0]).tolist()": [
  0.667,
  0,
  0
 ],
 "sort_desc([3, 1, 2]).tolist()": [
  3,
  2,
  1
 ],
 "sort_desc([5, 5, 9]).tolist()": [
  9,
  5,
  5
 ],
 "sort_desc([-1, 0]).tolist()": [
  0,
  -1
 ],
 "sort_desc([2.5, -3, 10, 0]).tolist()": [
  10,
  2.5,
  0,
  -3
 ],
 "weighted_mean([90, 80], [3, 1])": 87.5,
 "weighted_mean([4.5, 3.0, 4.0], [3, 3, 2])": 3.81,
 "weighted_mean([1, 2], [1, 1])": 1.5,
 "weighted_mean([100, 0, 50], [1, 2, 3])": 41.67,
 "[x.tolist() for x in count_values([3, 1, 3, 3, 2])]": [
  [
   1,
   2,
   3
  ],
  [
   1,
   1,
   3
  ]
 ],
 "[x.tolist() for x in count_values([\"앱\", \"웹\", \"앱\"])]": [
  [
   "앱",
   "웹"
  ],
  [
   2,
   1
  ]
 ],
 "[x.tolist() for x in count_values([5])]": [
  [
   5
  ],
  [
   1
  ]
 ],
 "[x.tolist() for x in count_values([0, -1, 0, 7, 7, 7])]": [
  [
   -1,
   0,
   7
  ],
  [
   1,
   2,
   3
  ]
 ],
 "sum_by_store([0, 1, 0, 2], [10, 20, 30, 40]).tolist()": [
  40,
  20,
  40
 ],
 "sum_by_store([1, 1], [5, 6]).tolist()": [
  0,
  11
 ],
 "sum_by_store([0], [9]).tolist()": [
  9
 ],
 "sum_by_store([3, 0, 3], [1, 2, 3]).tolist()": [
  2,
  0,
  0,
  4
 ],
 "cum_share([10, 50, 40]).tolist()": [
  50,
  90,
  100
 ],
 "cum_share([1, 1, 2]).tolist()": [
  50,
  75,
  100
 ],
 "cum_share([5]).tolist()": [
  100
 ],
 "cum_share([3, 9, 1, 7]).tolist()": [
  45,
  80,
  95,
  100
 ],
 "make_normal(0, 100, 15, 3).round(3).tolist()": [
  101.886,
  98.018,
  109.606
 ],
 "len(make_normal(1, 0, 1, 50))": 50,
 "abs(make_normal(2, 50, 5, 10000).mean() - 50) < 0.5": true,
 "make_normal(5, 0, 1, 4).round(3).tolist()": [
  -0.802,
  -1.324,
  -0.248,
  0.42
 ],
 "boot_ci([10, 12, 9, 15, 11, 14], 1000, 0).tolist()": [
  10.33,
  13.5
 ],
 "boot_ci([5, 5, 5], 100, 1).tolist()": [
  5,
  5
 ],
 "boot_ci([1, 2, 3, 4, 100], 1000, 2)[0] < 22 < boot_ci([1, 2, 3, 4, 100], 1000, 2)[1]": true,
 "boot_ci([1, 2, 3, 4, 5, 6, 7, 8], 500, 3).tolist()": [
  2.93,
  6
 ],
 "below_goal([[10, 25], [30, 40]], [20, 40]).tolist()": [
  [
   1,
   0
  ],
  [
   1,
   0
  ]
 ],
 "below_goal([[1, 2, 3]], [2]).tolist()": [
  [
   1,
   0,
   0
  ]
 ],
 "below_goal([[5], [5]], [5, 6]).tolist()": [
  [
   0
  ],
  [
   1
  ]
 ],
 "below_goal([[3, 9, 1], [8, 2, 4]], [5, 4]).tolist()": [
  [
   1,
   0,
   1
  ],
  [
   0,
   1,
   0
  ]
 ],
 "cosine_matrix([[1, 0], [1, 1]]).tolist()": [
  [
   1,
   0.707
  ],
  [
   0.707,
   1
  ]
 ],
 "cosine_matrix([[2, 0], [5, 0], [0, 3]]).tolist()": [
  [
   1,
   1,
   0
  ],
  [
   1,
   1,
   0
  ],
  [
   0,
   0,
   1
  ]
 ],
 "cosine_matrix([[1, 2, 3]]).tolist()": [
  [
   1
  ]
 ],
 "cosine_matrix([[3, 4], [4, 3], [0, 1]]).tolist()": [
  [
   1,
   0.96,
   0.8
  ],
  [
   0.96,
   1,
   0.6
  ],
  [
   0.8,
   0.6,
   1
  ]
 ],
 "pass_label([80, 55, 60], 60).tolist()": [
  "합격",
  "불합격",
  "합격"
 ],
 "pass_label([10, 90], 50).tolist()": [
  "불합격",
  "합격"
 ],
 "pass_label([70, 69], 70).tolist()": [
  "합격",
  "불합격"
 ],
 "pass_label([0, 100, 59, 60, 61], 60).tolist()": [
  "불합격",
  "합격",
  "불합격",
  "합격",
  "합격"
 ],
 "grade3([95, 85, 70]).tolist()": [
  "A",
  "B",
  "C"
 ],
 "grade3([90, 80, 79]).tolist()": [
  "A",
  "B",
  "C"
 ],
 "grade3([100]).tolist()": [
  "A"
 ],
 "grade3([89, 90, 0, 80]).tolist()": [
  "B",
  "A",
  "C",
  "B"
 ],
 "keep_codes([3, 1, 4, 1, 5], [1, 5]).tolist()": [
  1,
  1,
  5
 ],
 "keep_codes([\"a\", \"b\", \"c\"], [\"c\"]).tolist()": [
  "c"
 ],
 "keep_codes([7, 8, 7], [7]).tolist()": [
  7,
  7
 ],
 "keep_codes([1, 2, 3, 2], [2, 9]).tolist()": [
  2,
  2
 ],
 "rows_at_least([[1, 50], [2, 80], [3, 95]], 1, 80).tolist()": [
  [
   2,
   80
  ],
  [
   3,
   95
  ]
 ],
 "rows_at_least([[5, 1], [0, 9], [7, 2]], 0, 5).tolist()": [
  [
   5,
   1
  ],
  [
   7,
   2
  ]
 ],
 "rows_at_least([[1, 1]], 0, 1).tolist()": [
  [
   1,
   1
  ]
 ],
 "rows_at_least([[1, 2, 3], [4, 5, 6], [7, 8, 9]], 2, 6).tolist()": [
  [
   4,
   5,
   6
  ],
  [
   7,
   8,
   9
  ]
 ],
 "running_total([10, 20, 30]).tolist()": [
  10,
  30,
  60
 ],
 "running_total([5, -2, 1]).tolist()": [
  5,
  3,
  4
 ],
 "running_total([7]).tolist()": [
  7
 ],
 "running_total([0, 0, 4, 1]).tolist()": [
  0,
  0,
  4,
  5
 ],
 "names_by_score([\"김\", \"이\", \"박\"], [70, 95, 80]).tolist()": [
  "이",
  "박",
  "김"
 ],
 "names_by_score([\"a\", \"b\"], [2, 1]).tolist()": [
  "a",
  "b"
 ],
 "names_by_score([\"x\", \"y\", \"z\"], [1, 2, 3]).tolist()": [
  "z",
  "y",
  "x"
 ],
 "names_by_score([\"p\", \"q\", \"r\", \"s\"], [5, 1, 9, 7]).tolist()": [
  "r",
  "s",
  "p",
  "q"
 ],
 "median_p90([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).tolist()": [
  6,
  10
 ],
 "median_p90([10, 20, 30]).tolist()": [
  20,
  28
 ],
 "median_p90([5]).tolist()": [
  5,
  5
 ],
 "median_p90([9, 1, 100, 4, 6]).tolist()": [
  6,
  63.60000000000001
 ],
 "most_common([1, 3, 3, 2])": 3,
 "most_common([\"b\", \"a\", \"b\"])": "b",
 "most_common([2, 1, 2, 1])": 1,
 "most_common([9, 9, 1, 1, 5])": 1,
 "drawdown([100, 120, 90, 130]).tolist()": [
  0,
  0,
  -25,
  0
 ],
 "drawdown([50, 40, 20]).tolist()": [
  0,
  -20,
  -60
 ],
 "drawdown([1, 2, 3]).tolist()": [
  0,
  0,
  0
 ],
 "drawdown([10, 5, 20, 15, 10, 25]).tolist()": [
  0,
  -50,
  0,
  -25,
  -50,
  0
 ],
 "where_over([5, 12, 7, 20], 10).tolist()": [
  1,
  3
 ],
 "where_over([1, 2, 3], 2).tolist()": [
  2
 ],
 "where_over([9, 1, 9], 8).tolist()": [
  0,
  2
 ],
 "where_over([1, 2], 9).tolist()": [],
 "member_tier([1200000, 600000, 150000, 3000]).tolist()": [
  "VIP",
  "골드",
  "실버",
  "일반"
 ],
 "member_tier([1000000, 500000, 100000, 99999]).tolist()": [
  "VIP",
  "골드",
  "실버",
  "일반"
 ],
 "member_tier([0]).tolist()": [
  "일반"
 ],
 "member_tier([499999, 100000, 7000000]).tolist()": [
  "실버",
  "실버",
  "VIP"
 ],
 "risk_flag([40, 40, 10], [5, 1, 9]).tolist()": [
  1,
  0,
  0
 ],
 "risk_flag([31, 30], [3, 3]).tolist()": [
  1,
  0
 ],
 "risk_flag([100], [3]).tolist()": [
  1
 ],
 "risk_flag([31, 90, 0, 45], [2, 3, 3, 10]).tolist()": [
  0,
  1,
  0,
  1
 ],
 "with_shipping([10000, 30000, 45000]).tolist()": [
  13000,
  30000,
  45000
 ],
 "with_shipping([29999, 5000]).tolist()": [
  32999,
  8000
 ],
 "with_shipping([100000]).tolist()": [
  100000
 ],
 "with_shipping([0, 30001, 27000, 30000]).tolist()": [
  3000,
  30001,
  30000,
  30000
 ],
 "fill_mean([1, np.nan, 3]).tolist()": [
  1,
  2,
  3
 ],
 "fill_mean([10, 20, np.nan, np.nan]).tolist()": [
  10,
  20,
  15,
  15
 ],
 "fill_mean([1, 2]).tolist()": [
  1,
  2
 ],
 "fill_mean([np.nan, 0, 6, 0]).tolist()": [
  2,
  0,
  6,
  0
 ],
 "fill_col_mean([[1, 10], [np.nan, 20], [3, np.nan]]).tolist()": [
  [
   1,
   10
  ],
  [
   2,
   20
  ],
  [
   3,
   15
  ]
 ],
 "fill_col_mean([[np.nan, 2], [4, 6]]).tolist()": [
  [
   4,
   2
  ],
  [
   4,
   6
  ]
 ],
 "fill_col_mean([[1, 2]]).tolist()": [
  [
   1,
   2
  ]
 ],
 "fill_col_mean([[1, np.nan], [2, 8], [np.nan, 4], [6, 0]]).tolist()": [
  [
   1,
   4
  ],
  [
   2,
   8
  ],
  [
   3,
   4
  ],
  [
   6,
   0
  ]
 ],
 "[x.tolist() for x in split_index(5, 0.4, 0)]": [
  [
   3,
   0,
   1
  ],
  [
   2,
   4
  ]
 ],
 "[len(x) for x in split_index(10, 0.25, 1)]": [
  8,
  2
 ],
 "sorted(np.concatenate(split_index(6, 0.5, 2)).tolist())": [
  0,
  1,
  2,
  3,
  4,
  5
 ],
 "[x.tolist() for x in split_index(8, 0.25, 4)]": [
  [
   0,
   7,
   4,
   5,
   3,
   6
  ],
  [
   1,
   2
  ]
 ],
 "cap_outliers([1, 2, 3, 4, 100]).tolist()": [
  1,
  2,
  3,
  4,
  7
 ],
 "cap_outliers([10, 11, 12, 13]).tolist()": [
  10,
  11,
  12,
  13
 ],
 "cap_outliers([-50, 5, 6, 7, 8]).tolist()": [
  2,
  5,
  6,
  7,
  8
 ],
 "cap_outliers([0, 10, 10, 11, 12, 13, 50]).tolist()": [
  6.25,
  10,
  10,
  11,
  12,
  13,
  16.25
 ],
 "day_change([100, 120, 90]).tolist()": [
  20,
  -30
 ],
 "day_change([1, 4, 9, 16]).tolist()": [
  3,
  5,
  7
 ],
 "day_change([3, 3]).tolist()": [
  0
 ],
 "day_change([10, 0, -5, 5]).tolist()": [
  -10,
  -5,
  10
 ],
 "sort_rows_by([[3, 1], [1, 2], [2, 0]], 0).tolist()": [
  [
   1,
   2
  ],
  [
   2,
   0
  ],
  [
   3,
   1
  ]
 ],
 "sort_rows_by([[3, 1], [1, 2], [2, 0]], 1).tolist()": [
  [
   2,
   0
  ],
  [
   3,
   1
  ],
  [
   1,
   2
  ]
 ],
 "sort_rows_by([[1, 5]], 1).tolist()": [
  [
   1,
   5
  ]
 ],
 "sort_rows_by([[1, 9, 2], [2, 8, 1], [3, 7, 3]], 2).tolist()": [
  [
   2,
   8,
   1
  ],
  [
   1,
   9,
   2
  ],
  [
   3,
   7,
   3
  ]
 ],
 "age_bin([15, 20, 35, 40]).tolist()": [
  0,
  1,
  2,
  3
 ],
 "age_bin([29, 30]).tolist()": [
  1,
  2
 ],
 "age_bin([99]).tolist()": [
  3
 ],
 "age_bin([0, 19, 20, 39, 41]).tolist()": [
  0,
  0,
  1,
  2,
  3
 ],
 "to_codes([\"부산\", \"서울\", \"부산\", \"대구\"]).tolist()": [
  1,
  2,
  1,
  0
 ],
 "to_codes([\"b\", \"a\"]).tolist()": [
  1,
  0
 ],
 "to_codes([\"x\", \"x\"]).tolist()": [
  0,
  0
 ],
 "to_codes([\"다\", \"가\", \"나\", \"가\"]).tolist()": [
  2,
  0,
  1,
  0
 ],
 "roll(0, 5).tolist()": [
  6,
  4,
  4,
  2,
  2
 ],
 "roll(42, 3).tolist()": [
  1,
  5,
  4
 ],
 "(roll(1, 100) == roll(1, 100)).all()": true,
 "len(roll(7, 12))": 12,
 "vip_share(10, 0)": 0.2,
 "0.08 < vip_share(10000, 1) < 0.12": true,
 "vip_share(20, 5)": 0.1,
 "vip_share(200, 9)": 0.11,
 "[x.tolist() for x in store_total_share([[10, 20], [30, 40]])]": [
  [
   30,
   70
  ],
  [
   30,
   70
  ]
 ],
 "[x.tolist() for x in store_total_share([[1, 1, 1], [2, 2, 2], [3, 3, 3]])]": [
  [
   3,
   6,
   9
  ],
  [
   16.7,
   33.3,
   50
  ]
 ],
 "[x.tolist() for x in store_total_share([[5, 5]])]": [
  [
   10
  ],
  [
   100
  ]
 ],
 "[x.tolist() for x in store_total_share([[7, 0], [1, 2], [0, 10]])]": [
  [
   7,
   3,
   10
  ],
  [
   35,
   15,
   50
  ]
 ],
 "nearest_store([[0, 0], [9, 9]], [[1, 1], [10, 10]]).tolist()": [
  0,
  1
 ],
 "nearest_store([[5, 0]], [[0, 0], [4, 0], [9, 9]]).tolist()": [
  1
 ],
 "nearest_store([[1, 2], [3, 4], [8, 8]], [[8, 9], [2, 2]]).tolist()": [
  1,
  1,
  0
 ],
 "nearest_store([[0, 10], [10, 0]], [[9, 0], [0, 0], [0, 9]]).tolist()": [
  2,
  0
 ],
 "distinct([3, 1, 3, 2]).tolist()": [
  1,
  2,
  3
 ],
 "distinct([\"b\", \"a\", \"b\"]).tolist()": [
  "a",
  "b"
 ],
 "distinct([1, 1]).tolist()": [
  1
 ],
 "distinct([9, -1, 9, 0, -1]).tolist()": [
  -1,
  0,
  9
 ],
 "top_positions([30, 50, 10, 40], 2).tolist()": [
  1,
  3
 ],
 "top_positions([1, 9, 5], 1).tolist()": [
  1
 ],
 "top_positions([7, 8], 2).tolist()": [
  1,
  0
 ],
 "top_positions([4, 1, 9, 7, 3], 3).tolist()": [
  2,
  3,
  0
 ],
 "growth_rate([100, 120, 90]).tolist()": [
  20,
  -25
 ],
 "growth_rate([50, 50]).tolist()": [
  0
 ],
 "growth_rate([200, 100, 300]).tolist()": [
  -50,
  200
 ],
 "growth_rate([3, 4, 5, 6]).tolist()": [
  33.3,
  25,
  20
 ],
 "moving_mean([1, 2, 3, 4, 5], 3).tolist()": [
  2,
  3,
  4
 ],
 "moving_mean([10, 20, 60], 2).tolist()": [
  15,
  40
 ],
 "moving_mean([4, 8], 1).tolist()": [
  4,
  8
 ],
 "moving_mean([3, 0, 9, 6, 1, 2], 4).tolist()": [
  4.5,
  4,
  4.5
 ],
 "pareto_count([50, 30, 10, 5, 5])": 2,
 "pareto_count([1, 1, 1, 1, 1])": 4,
 "pareto_count([100, 1])": 1,
 "pareto_count([5, 40, 5, 40, 10])": 2,
 "perm_test([1, 2, 3, 4], [11, 12, 13, 14], 1000, 0) < 0.06": true,
 "perm_test([1, 2, 3], [1, 2, 3], 200, 1)": 1,
 "perm_test([5, 6, 7, 8, 9], [5, 6, 7, 8, 10], 500, 2) > 0.5": true,
 "perm_test([1, 5, 9], [9, 5, 1], 300, 4)": 1,
 "best_month([[1, 9, 3], [7, 2, 5]], [\"1월\", \"2월\", \"3월\"]).tolist()": [
  "2월",
  "1월"
 ],
 "best_month([[1, 2]], [\"1월\", \"2월\"]).tolist()": [
  "2월"
 ],
 "best_month([[3, 3]], [\"a\", \"b\"]).tolist()": [
  "a"
 ],
 "best_month([[2, 5, 1], [9, 1, 1], [0, 0, 4]], [\"4월\", \"5월\", \"6월\"]).tolist()": [
  "5월",
  "4월",
  "6월"
 ],
 "sample_ids([101, 102, 103, 104, 105], 2, 0).tolist()": [
  104,
  105
 ],
 "sample_ids([1, 2, 3], 3, 7).tolist()": [
  1,
  2,
  3
 ],
 "len(set(sample_ids(list(range(100)), 60, 3).tolist()))": 60,
 "sample_ids([7, 8, 9, 10], 3, 1).tolist()": [
  7,
  8,
  10
 ],
 "stockout_prob(20, 25, 10000, 0)": 0.112,
 "stockout_prob(10, 100, 1000, 1)": 0,
 "stockout_prob(5, 5, 10000, 3)": 0.386,
 "stockout_prob(30, 10, 1000, 2)": 0.999,
 "growth_table([[100, 110, 99], [50, 100, 100]]).tolist()": [
  [
   10,
   -10
  ],
  [
   100,
   0
  ]
 ],
 "growth_table([[200, 100]]).tolist()": [
  [
   -50
  ]
 ],
 "growth_table([[10, 20], [20, 10]]).tolist()": [
  [
   100
  ],
  [
   -50
  ]
 ],
 "growth_table([[3, 4, 6], [8, 6, 3]]).tolist()": [
  [
   33.3,
   50
  ],
  [
   -25,
   -50
  ]
 ],
 "event_effect([10, 12, 11, 15, 18], 3)": [
  11,
  16.5,
  50,
  2
 ],
 "event_effect([5, 5, 5, 5], 2)": [
  5,
  5,
  0,
  0
 ],
 "event_effect([100, 80, 90, 95, 120, 130], 2)": [
  90,
  108.8,
  20.8,
  2
 ],
 "event_effect([10, 20, 30, 60, 60], 3)": [
  20,
  60,
  200,
  2
 ],
 "as_column([1, 2, 3]).tolist()": [
  [
   1
  ],
  [
   2
  ],
  [
   3
  ]
 ],
 "as_column([5]).tolist()": [
  [
   5
  ]
 ],
 "list(as_column([1, 2, 3, 4]).shape)": [
  4,
  1
 ],
 "as_column([0, -7]).tolist()": [
  [
   0
  ],
  [
   -7
  ]
 ],
 "mse_grads([1.0, 2.0], [2.0, 4.0], 0, 0)": [
  -10,
  -6
 ],
 "mse_grads([1.0, 2.0], [2.0, 4.0], 2, 0)": [
  0,
  0
 ],
 "mse_grads([0.0, 1.0, 2.0], [1.0, 1.0, 1.0], 1, 1)": [
  3.3333334922790527,
  2
 ],
 "mse_grads([1.0, 3.0], [0.0, 1.0], -1, 2)": [
  -5,
  -1
 ],
 "sum(p.numel() for p in make_mlp(4).parameters())": 225,
 "list(make_mlp(4)(torch.zeros(5, 4)).shape)": [
  5,
  1
 ],
 "[type(m).__name__ for m in make_mlp(2)]": [
  "Linear",
  "ReLU",
  "Linear",
  "ReLU",
  "Linear"
 ],
 "[list(p.shape) for p in make_mlp(6).parameters()]": [
  [
   16,
   6
  ],
  [
   16
  ],
  [
   8,
   16
  ],
  [
   8
  ],
  [
   1,
   8
  ],
  [
   1
  ]
 ],
 "one_step([[0.0], [1.0], [2.0], [3.0]], [[1.0], [3.0], [5.0], [7.0]], 0.1)": [
  1.7,
  0.8
 ],
 "one_step([[1.0]], [[2.0]], 0.5)": [
  2,
  2
 ],
 "one_step([[0.0], [1.0], [2.0], [3.0]], [[1.0], [3.0], [5.0], [7.0]], 0.01)": [
  0.17,
  0.08
 ],
 "one_step([[2.0], [4.0]], [[1.0], [0.0]], 0.05)": [
  0.1,
  0.05
 ],
 "dropout_modes()": [
  true,
  true
 ],
 "[type(v).__name__ for v in dropout_modes()]": [
  "bool",
  "bool"
 ],
 "len(dropout_modes())": 2,
 "dropout_modes() == dropout_modes()": true,
 "embed_shape([0, 2, 1], [[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]], 3)": [
  3,
  6
 ],
 "embed_shape([5], [[1.0]], 10)": [
  1,
  5
 ],
 "embed_shape([1, 1, 1, 0], [[0.0, 0.0, 0.0]] * 4, 2)": [
  4,
  7
 ],
 "embed_shape([3, 2], [[1.0], [2.0]], 4)": [
  2,
  5
 ],
 "add_mixed([1, 2], [0.5, 0.5]).numpy().tolist()": [
  1.5,
  2.5
 ],
 "add_mixed([10], [2.5]).numpy().tolist()": [
  12.5
 ],
 "add_mixed([0, -1, 5], [1.0, 1.0, 0.25]).numpy().tolist()": [
  1,
  0,
  5.25
 ],
 "add_mixed([1], [1.0]).dtype.name": "float32",
 "int_mean([1, 2, 3, 4])": 2.5,
 "int_mean([[10, 20], [30, 40]])": 25,
 "int_mean([5])": 5,
 "int_mean([1, 2])": 1.5,
 "slope_at(2)": 7,
 "slope_at(-1)": 1,
 "slope_at(0)": 3,
 "slope_at(1.5)": 6,
 "linear_info(3, 2)": [
  [
   2,
   3
  ],
  [
   2
  ],
  8
 ],
 "linear_info(10, 1)": [
  [
   1,
   10
  ],
  [
   1
  ],
  11
 ],
 "linear_info(1, 1)": [
  [
   1,
   1
  ],
  [
   1
  ],
  2
 ],
 "linear_info(5, 7)": [
  [
   7,
   5
  ],
  [
   7
  ],
  42
 ],
 "binary_loss([0.0, 2.0], [0, 1])": [
  0.41,
  [
   0.5,
   0.881
  ]
 ],
 "binary_loss([-3.0], [0])": [
  0.0486,
  [
   0.047
  ]
 ],
 "binary_loss([5.0, -5.0], [0, 1])": [
  5.0067,
  [
   0.993,
   0.007
  ]
 ],
 "binary_loss([1.0, -1.0, 0.5], [1, 0, 0])": [
  0.5335,
  [
   0.731,
   0.269,
   0.622
  ]
 ],
 "tape_fit([0.0, 1.0, 2.0], [1.0, 3.0, 5.0], 0.1, 1)": [
  0.867,
  0.6
 ],
 "tape_fit([0.0, 1.0, 2.0], [1.0, 3.0, 5.0], 0.1, 500)": [
  2,
  1
 ],
 "tape_fit([1.0, 2.0], [4.0, 4.0], 0.1, 2)": [
  1.56,
  1.08
 ],
 "tape_fit([-1.0, 0.0, 1.0], [2.0, 0.0, -2.0], 0.1, 300)": [
  -2,
  0
 ],
 "tensor_summary([[1, 2, 3], [4, 5, 6]])": [
  [
   2,
   3
  ],
  "torch.int64"
 ],
 "tensor_summary([1.5, 2.0])": [
  [
   2
  ],
  "torch.float32"
 ],
 "tensor_summary([[[1.0]]])": [
  [
   1,
   1,
   1
  ],
  "torch.float32"
 ],
 "tensor_summary([[0], [1], [2]])": [
  [
   3,
   1
  ],
  "torch.int64"
 ],
 "accuracy_from_logits([[0.1, 2.0], [3.0, 1.0]], [1, 0])": 1,
 "accuracy_from_logits([[1.0, 2.0], [1.0, 2.0], [5.0, 0.0], [0.0, 1.0]], [1, 0, 0, 0])": 0.5,
 "accuracy_from_logits([[1.0, 0.0, 9.0]], [2])": 1,
 "accuracy_from_logits([[1.0, 5.0, 2.0], [3.0, 1.0, 2.0], [0.0, 0.0, 1.0], [2.0, 1.0, 0.0]], [1, 0, 2, 2])": 0.75,
 "fit_slope([1.0, 2.0, 3.0], [2.0, 4.0, 6.0], 0.05, 1)": 0.9333,
 "fit_slope([1.0, 2.0, 3.0], [2.0, 4.0, 6.0], 0.05, 100)": 2,
 "fit_slope([1.0], [5.0], 0.1, 3)": 2.44,
 "fit_slope([1.0, 2.0], [-3.0, -6.0], 0.1, 50)": -3,
 "two_losses([1.0, 2.0], [1.0, 4.0], [[2.0, 0.0]], [0])": [
  2,
  0.1269
 ],
 "two_losses([0.0], [0.0], [[1.0, 1.0], [1.0, 1.0]], [0, 1])": [
  0,
  0.6931
 ],
 "two_losses([3.0], [0.0], [[0.0, 5.0, 0.0]], [2])": [
  9,
  5.0134
 ],
 "two_losses([1.0, 2.0, 6.0], [2.0, 2.0, 2.0], [[1.0, 2.0, 3.0], [3.0, 1.0, 0.0]], [2, 1])": [
  5.6667,
  1.2887
 ],
 "batch_sums([[1.0], [2.0], [3.0], [4.0], [5.0]], [1, 2, 3, 4, 5], 2)": [
  3,
  7,
  5
 ],
 "batch_sums([[0.0], [0.0]], [7, 8], 10)": [
  15
 ],
 "batch_sums([[0.0], [0.0], [0.0]], [1, 1, 1], 1)": [
  1,
  1,
  1
 ],
 "batch_sums([[0.0]] * 7, [1, 2, 3, 4, 5, 6, 7], 3)": [
  6,
  15,
  7
 ],
 "save_and_load(\"/tmp/net.pt\")": true,
 "save_and_load(\"/tmp/model_a.pt\")": true,
 "(save_and_load(\"/tmp/model_b.pt\"), sorted(torch.load(\"/tmp/model_b.pt\").keys()))[1]": [
  "0.bias",
  "0.weight",
  "2.bias",
  "2.weight"
 ],
 "(save_and_load(\"/tmp/model_c.pt\"), list(torch.load(\"/tmp/model_c.pt\")[\"0.weight\"].shape))[1]": [
  4,
  3
 ],
 "center_cols([[1, 2], [3, 6]]).tolist()": [
  [
   -1,
   -2
  ],
  [
   1,
   2
  ]
 ],
 "center_cols([[1, 1], [1, 1]]).tolist()": [
  [
   0,
   0
  ],
  [
   0,
   0
  ]
 ],
 "center_cols([[0, 9], [6, 3]]).tolist()": [
  [
   -3,
   3
  ],
  [
   3,
   -3
  ]
 ],
 "center_cols([[1, 2, 3], [4, 5, 6], [7, 8, 12]]).tolist()": [
  [
   -3,
   -3,
   -4
  ],
  [
   0,
   0,
   -1
  ],
  [
   3,
   3,
   5
  ]
 ],
 "keras_line([[0.0], [1.0], [2.0], [3.0]], [[1.0], [3.0], [5.0], [7.0]], 1)": [
  1.7,
  0.8
 ],
 "keras_line([[0.0], [1.0], [2.0], [3.0]], [[1.0], [3.0], [5.0], [7.0]], 200)": [
  2,
  1
 ],
 "keras_line([[1.0], [2.0]], [[2.0], [3.0]], 1)": [
  0.8,
  0.5
 ],
 "keras_line([[-1.0], [0.0], [1.0]], [[-1.0], [2.0], [5.0]], 150)": [
  3,
  2
 ],
 "grad_piles_up(1)": [
  6,
  3
 ],
 "grad_piles_up(5)": [
  6,
  3
 ],
 "grad_piles_up(-2)": [
  6,
  3
 ],
 "grad_piles_up(0)": [
  6,
  3
 ],
 "normalize_layer([[1, 100], [3, 300]]).tolist()": [
  [
   -1,
   -1
  ],
  [
   1,
   1
  ]
 ],
 "normalize_layer([[0], [2], [4]]).tolist()": [
  [
   -1.2200000286102295
  ],
  [
   0
  ],
  [
   1.2200000286102295
  ]
 ],
 "normalize_layer([[1, 5, 0], [2, 5, 9], [3, 8, 3]]).shape": [
  3,
  3
 ],
 "normalize_layer([[1, 0], [1, 4], [4, 8]]).tolist()": [
  [
   -0.7099999785423279,
   -1.2200000286102295
  ],
  [
   -0.7099999785423279,
   0
  ],
  [
   1.409999966621399,
   1.2200000286102295
  ]
 ],
 "[n for n, p in build_net(3, 2).named_parameters()]": [
  "fc1.weight",
  "fc1.bias",
  "fc2.weight",
  "fc2.bias"
 ],
 "list(build_net(3, 2)(torch.ones(4, 3)).shape)": [
  4,
  2
 ],
 "isinstance(build_net(1, 1), nn.Module)": true,
 "sum(p.numel() for p in build_net(5, 3).parameters())": 75,
 "train_classifier([[i % 5 / 5 + 3 * (i % 2) - 2, i % 7 / 7 + 3 * (i % 2) - 2] for i in range(80)], [i % 2 for i in range(80)]) >= 0.95": true,
 "train_classifier([[i % 5 / 5 - 4 * (i % 2) + 2, i % 7 / 7] for i in range(60)], [i % 2 for i in range(60)]) >= 0.95": true,
 "train_classifier([[i % 7 / 7, i % 5 / 5 + 3 * (i % 2) - 2] for i in range(70)], [i % 2 for i in range(70)]) >= 0.95": true,
 "train_classifier([[2 - 4 * (i % 2), i % 3 - 1] for i in range(48)], [i % 2 for i in range(48)]) >= 0.95": true,
 "len(make_dataset([{\"age\": 30, \"visits\": 5, \"churned\": 0}, {\"age\": 41, \"visits\": 1, \"churned\": 1}]))": 2,
 "make_dataset([{\"age\": 30, \"visits\": 5, \"churned\": 0}, {\"age\": 41, \"visits\": 1, \"churned\": 1}])[1][0].tolist()": [
  41,
  1
 ],
 "[list(x.shape) for x in next(iter(torch.utils.data.DataLoader(make_dataset([{\"age\": 1, \"visits\": 2, \"churned\": 0}] * 3), batch_size=3)))]": [
  [
   3,
   2
  ],
  [
   3
  ]
 ],
 "[str(v.dtype) for v in make_dataset([{\"age\": 30, \"visits\": 5, \"churned\": 1}])[0]]": [
  "torch.float32",
  "torch.float32"
 ],
 "tf_summary([[1, 2], [3, 4], [5, 6]])": [
  [
   3,
   2
  ],
  "int32"
 ],
 "tf_summary([1.0, 2.0])": [
  [
   2
  ],
  "float32"
 ],
 "tf_summary([[0.5]])": [
  [
   1,
   1
  ],
  "float32"
 ],
 "tf_summary([[1, 2, 3, 4]])": [
  [
   1,
   4
  ],
  "int32"
 ],
 "cube_slope(2)": 12,
 "cube_slope(-1)": 3,
 "cube_slope(0)": 0,
 "cube_slope(0.5)": 0.75,
 "dense_with([1.0, 2.0], 0.5, [[1.0, 1.0], [2.0, 0.0]]).tolist()": [
  3.5,
  2.5
 ],
 "dense_with([0.0, 0.0], 3.0, [[9.0, 9.0]]).tolist()": [
  3
 ],
 "dense_with([-1.0, 1.0], 0.0, [[1.0, 3.0], [2.0, 2.0], [5.0, 0.0]]).tolist()": [
  2,
  0,
  -5
 ],
 "dense_with([1.0, 1.0], 1.0, [[0.0, 0.0], [1.0, 1.0]]).shape == (2,)": true,
 "train_line([[0.0], [1.0], [2.0], [3.0]], [[1.0], [3.0], [5.0], [7.0]], 500)": [
  2,
  1
 ],
 "train_line([[0.0], [1.0], [2.0]], [[4.0], [3.0], [2.0]], 500)": [
  -1,
  4
 ],
 "train_line([[-1.0], [0.0], [1.0]], [[-3.0], [0.0], [3.0]], 300)": [
  3,
  0
 ],
 "train_line([[1.0], [2.0]], [[5.0], [5.0]], 1500)": [
  0,
  5
 ],
 "[[[round(v, 3) for v in r] for r in x.tolist()] for x in scale_both([[1, 10], [3, 30]], [[2, 50]])]": [
  [
   [
    -0.707,
    -0.707
   ],
   [
    0.707,
    0.707
   ]
  ],
  [
   [
    0,
    2.121
   ]
  ]
 ],
 "[[[round(v, 3) for v in r] for r in x.tolist()] for x in scale_both([[0], [2], [4]], [[6], [2]])]": [
  [
   [
    -1
   ],
   [
    0
   ],
   [
    1
   ]
  ],
  [
   [
    2
   ],
   [
    0
   ]
  ]
 ],
 "[list(x.shape) for x in scale_both([[1, 2], [3, 5], [4, 4]], [[0, 0]])]": [
  [
   3,
   2
  ],
  [
   1,
   2
  ]
 ],
 "[[[round(v, 3) for v in r] for r in x.tolist()] for x in scale_both([[1, 0], [2, 4], [6, 5]], [[3, 3], [0, 9]])]": [
  [
   [
    -0.756,
    -1.134
   ],
   [
    -0.378,
    0.378
   ],
   [
    1.134,
    0.756
   ]
  ],
  [
   [
    0,
    0
   ],
   [
    -1.134,
    2.268
   ]
  ]
 ],
 "early_stop([0.9, 0.7, 0.8, 0.75, 0.72, 0.6], 3)": [
  4,
  1
 ],
 "early_stop([0.9, 0.8, 0.7], 2)": [
  2,
  2
 ],
 "early_stop([0.5, 0.6, 0.4, 0.5, 0.5], 2)": [
  4,
  2
 ],
 "early_stop([0.3, 0.4, 0.5, 0.1], 1)": [
  1,
  0
 ],
 "[x.numpy().tolist() for x in row_mean_col_sum([[1.0, 3.0], [5.0, 7.0]])]": [
  [
   2,
   6
  ],
  [
   6,
   10
  ]
 ],
 "[x.numpy().tolist() for x in row_mean_col_sum([[2.0, 4.0, 6.0]])]": [
  [
   4
  ],
  [
   2,
   4,
   6
  ]
 ],
 "[x.numpy().tolist() for x in row_mean_col_sum([[1.0], [2.0], [9.0]])]": [
  [
   1,
   2,
   9
  ],
  [
   12
  ]
 ],
 "[x.numpy().tolist() for x in row_mean_col_sum([[0.0, 1.0], [1.0, 1.0], [4.0, 0.0]])]": [
  [
   0.5,
   1,
   2
  ],
  [
   5,
   2
  ]
 ],
 "squared_batches([1, 2, 3, 4, 5], 2)": [
  [
   1,
   4
  ],
  [
   9,
   16
  ],
  [
   25
  ]
 ],
 "squared_batches([3], 4)": [
  [
   9
  ]
 ],
 "squared_batches([0, -1, -2, -3], 2)": [
  [
   0,
   1
  ],
  [
   4,
   9
  ]
 ],
 "squared_batches([5, 6, 7], 1)": [
  [
   25
  ],
  [
   36
  ],
  [
   49
  ]
 ],
 "loss_curve([[0.0], [1.0], [2.0], [3.0]], [[1.0], [3.0], [5.0], [7.0]], 4)": [
  21,
  7.06,
  2.37,
  0.8
 ],
 "loss_curve([[1.0]], [[2.0]], 3)": [
  4,
  2.56,
  1.64
 ],
 "loss_curve([[1.0], [2.0]], [[1.0], [2.0]], 3)": [
  2.5,
  1.09,
  0.48
 ],
 "len(loss_curve([[0.0], [1.0]], [[1.0], [0.0]], 7))": 7,
 "stops_early([[i * 37 % 100 / 100] for i in range(60)], [(i * 53 % 10) / 10 for i in range(60)])": true,
 "stops_early([[i * 13 % 50 / 50, i % 2] for i in range(50)], [(i * 31 % 10) / 10 for i in range(50)])": true,
 "stops_early([[i * 29 % 80 / 80] for i in range(80)], [(i * 47 % 9) / 9 for i in range(80)])": true,
 "type(stops_early([[i * 7 % 40 / 40] for i in range(40)], [(i * 11 % 10) / 10 for i in range(40)])).__name__": "bool",
 "keras_three([[4 * (i % 3) + i % 5 / 5, 4 * (i % 3 == 1) + i % 4 / 4] for i in range(90)], [i % 3 for i in range(90)], [[0.4, 0.4], [4.4, 4.4], [8.4, 0.4]])": [
  0,
  1,
  2
 ],
 "keras_three([[4 * (i % 3) + i % 5 / 5, 4 * (i % 3 == 1) + i % 4 / 4] for i in range(90)], [i % 3 for i in range(90)], [[8.4, 0.4]])": [
  2
 ],
 "keras_three([[5 * (i % 3 == 0), 5 * (i % 3 == 1), i % 4 / 4] for i in range(90)], [i % 3 for i in range(90)], [[0, 0, 0.5], [5, 0, 0.5], [0, 5, 0.5]])": [
  2,
  0,
  1
 ],
 "len(keras_three([[5 * (i % 3 == 0), 5 * (i % 3 == 1)] for i in range(30)], [i % 3 for i in range(30)], [[0, 0]] * 4))": 4,
 "train_churn([[i * 37 % 60 + 1, i * 53 % 30] for i in range(400)], [int((i * 37 % 60) + 2 * (i * 53 % 30) < 55) for i in range(400)]) >= 0.85": true,
 "train_churn([[i * 29 % 50, i * 31 % 40, i % 3] for i in range(300)], [int((i * 29 % 50) > (i * 31 % 40)) for i in range(300)]) >= 0.85": true,
 "train_churn([[i * 17 % 100, i * 23 % 90] for i in range(320)], [int(i * 17 % 100 > 50) for i in range(320)]) >= 0.85": true,
 "0 <= train_churn([[i * 7 % 10, i % 4] for i in range(60)], [int(i * 7 % 10 > 4) for i in range(60)]) <= 1": true,
 "linear_predict([[1.0, 2.0], [3.0, 4.0]], [10.0, 1.0], 0.5).numpy().tolist()": [
  12.5,
  34.5
 ],
 "linear_predict([[2.0]], [3.0], 1.0).numpy().tolist()": [
  7
 ],
 "linear_predict([[1.0, 0.0, 2.0], [0.0, 1.0, 1.0]], [1.0, 2.0, 3.0], -1.0).numpy().tolist()": [
  6,
  4
 ],
 "len(linear_predict([[1.0], [2.0], [3.0]], [1.0], 0.0).shape)": 1,
 "keras_mlp(4).count_params()": 225,
 "len(keras_mlp(3).layers)": 3,
 "keras_mlp(2).predict(np.zeros((5, 2)), verbose=0).shape[0]": 5,
 "[l.units for l in keras_mlp(5).layers]": [
  16,
  8,
  1
 ],
 "keras_binary([[i % 5 / 5 + 3 * (i % 2) - 2, i % 7 / 7 + 3 * (i % 2) - 2] for i in range(80)], [i % 2 for i in range(80)]) >= 0.95": true,
 "keras_binary([[i % 5 / 5 - 4 * (i % 2) + 2, i % 7 / 7] for i in range(60)], [i % 2 for i in range(60)]) >= 0.95": true,
 "keras_binary([[i % 7 / 7, 0.0, 4 * (i % 2) - 2] for i in range(70)], [i % 2 for i in range(70)]) >= 0.95": true,
 "keras_binary([[2 - 4 * (i % 2), i % 3 - 1] for i in range(64)], [i % 2 for i in range(64)]) >= 0.95": true,
 "keras_churn([[i * 37 % 60 + 1, i * 53 % 30] for i in range(400)], [int((i * 37 % 60) + 2 * (i * 53 % 30) < 55) for i in range(400)]) >= 0.85": true,
 "keras_churn([[i * 29 % 50, i * 31 % 40, i % 3] for i in range(400)], [int((i * 29 % 50) > (i * 31 % 40)) for i in range(400)]) >= 0.85": true,
 "keras_churn([[i * 17 % 100, i * 23 % 90] for i in range(320)], [int(i * 17 % 100 > 50) for i in range(320)]) >= 0.85": true,
 "0 <= keras_churn([[i * 7 % 10, i % 4] for i in range(60)], [int(i * 7 % 10 > 4) for i in range(60)]) <= 1": true
};
