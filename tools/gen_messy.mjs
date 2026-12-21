// 연습용 "지저분한" 데이터: 고객 명단(messy_customers), 상품 후기(messy_reviews). 손으로 쓴 값이라 항상 같은 결과가 나온다.
import fs from 'node:fs';
const q = v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
const w = (name, head, rows) => fs.writeFileSync(`site/datasets/${name}.csv`, [head, ...rows].map(r => r.map(q).join(',')).join('\n') + '\n');
// cust_id, name, email, phone, city, joined, amount, grade
const C = [
  [1, '  김민준', 'MINJUN.kim@Example.com', '010-1234-5678', '서울', '2023-01-05', '12,000원', 'A'],
  [2, '이서연 ', 'seoyeon@example.com', '01022223333', '서울시', '2023/01/17', '8,500원', 'b'],
  [3, 'park jiho', 'jiho.park@example.com', '010 4444 5555', 'Seoul', '20230203', '15000원', 'A'],
  [4, '최수아', ' sua.choi@example.com', '010-6666-7777', '부산', '2023-02-14', '', 'C'],
  [5, '정우진', 'woojin@example.com', '010-8888-9999', ' 부산 ', '2023-03-01', '22,000원', ' B'],
  [6, '김민준', 'minjun.kim@example.com', '010-1234-5678', '서울', '2023-01-05', '12,000원', 'A'],
  [7, '한지민', 'jimin.han@example.com', '', '대구', '2023/03/22', '9,900원', 'a'],
  [8, 'KANG DAEHO', 'daeho.kang@example.com', '01011112222', '인천', '2023-04-02', '31,000원', 'B'],
  [9, '윤하은', 'haeun@example.com', '010-3333-4444', '서울', '2023-04-19', '7,000원', 'C'],
  [10, '임도현', 'dohyun@example.com', '010-5555-6666', '서울시', '20230505', '', 'B'],
  [11, '오세린', 'serin.oh@example.com', '010 7777 8888', 'Busan', '2023-05-20', '18,500원', 'A'],
  [12, '신재원', 'jaewon@example.com', '010-9999-0000', '대구', '2023/06/03', '5,000원', 'b'],
  [13, '이서연', 'seoyeon@example.com', '010-2222-3333', '서울', '2023-01-17', '8,500원', 'B'],
  [14, '배수현', 'soohyun@example.com', '01012121212', '인천', '2023-06-30', '27,500원', 'A'],
  [15, '홍길동', 'gildong@example.com', '010-3434-5656', '  서울', '2023-07-11', '3,000원', 'C'],
];
w('messy_customers', ['cust_id', 'name', 'email', 'phone', 'city', 'joined', 'amount', 'grade'], C.map(r => r.map(String)));
// review_id, product, text, rating, written_at
const R = [
  [1, 'earbuds', '음질 최고!!! #가성비 #추천 배송도 빨라요', 5, '2024-03-02 09:15'],
  [2, 'earbuds', '  배터리가 너무 빨리 닳아요... #아쉬움  ', 2, '2024-03-02 21:40'],
  [3, 'mouse', 'Great mouse, 클릭감 좋아요 https://shop.example.com/m1', 5, '2024-03-03 13:05'],
  [4, 'mouse', '보통이에요. 가격 대비 아쉬움이 있어요', 3, '2024-03-04 08:30'],
  [5, 'keyboard', '타건감 최고 #키보드 #추천 #가성비', 5, '2024-03-04 22:10'],
  [6, 'keyboard', '소리가 너무 커요!! 사무실에선 못 써요', 2, '2024-03-05 10:00'],
  [7, 'earbuds', 'GOOD   quality   sound', 4, '2024-03-06 15:45'],
  [8, 'mouse', '두 번째 구매입니다 ★★★★★ 강추', 5, '2024-03-07 11:20'],
  [9, 'keyboard', '배송 3일 걸렸어요 https://shop.example.com/k2 참고하세요', 3, '2024-03-08 19:55'],
  [10, 'earbuds', '', 1, '2024-03-09 07:05'],
  [11, 'mouse', '버튼이 고장났어요 #환불 #불량', 1, '2024-03-10 23:59'],
  [12, 'keyboard', '가볍고 조용해요, 만족합니다', 4, '2024-03-11 12:12'],
];
w('messy_reviews', ['review_id', 'product', 'text', 'rating', 'written_at'], R.map(r => r.map(String)));
