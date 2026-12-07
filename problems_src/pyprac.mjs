// 연습문제 11~14강 (클래스 Part 1·2, 파일·예외 처리, 모듈과 NumPy)
// 수업 연습문제의 유형(출력 따라 만들기, 상속·MRO, 파일 읽고 쓰기+예외, 인덱싱·브로드캐스팅)을 소재와 값만 바꿔 다시 만든 문제들이다.
import { o } from './_stdout.mjs';

const C11 = '연습문제 11강 클래스 Part 1';
const C12 = '연습문제 12강 클래스 Part 2';
const C13 = '연습문제 13강 파일·예외 처리';
const C14 = '연습문제 14강 모듈과 NumPy';

const t = (call, expected, visible = false) => ({ call, expected, visible });
const V = (...xs) => xs.map((x, i) => ({ ...x, visible: i < 2 }));
const w = (category, level, title, desc, starter, solution, hint, tests, extra = {}) => ({
  track: 'python', category, level, title, desc, starter, solution, hint, tests: V(...tests), ...extra,
});
const INP = (...vals) => `_vals = iter(${JSON.stringify(vals.map(String))})\n\n\ndef input(prompt=""):\n    v = next(_vals)\n    print(prompt + v)\n    return v\n`;
const FILE_SETUP = `import os


def write_text(path, text):
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


def read_text(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def rm(path):
    if os.path.exists(path):
        os.remove(path)
`;
// 파일 문제 테스트: 입력 파일을 만들고(출력 파일은 지우고) 식을 실행한 결과를 돌려받는다
const ft = (id, content, expr, expected, visible = false) => t(`(write_text("f_${id}_in.txt", ${JSON.stringify(content)}), rm("f_${id}_out.txt"), ${expr.replaceAll('IN', `"f_${id}_in.txt"`).replaceAll('OUT', `"f_${id}_out.txt"`)})[-1]`, expected, visible);
const NP = 'import numpy as np\n\n\n';
const wn = (category, level, title, desc, sig, solution, hint, tests) =>
  w(category, level, title, desc, `${NP}def ${sig}:\n    pass\n`, `${NP}${solution}`, hint, tests, { packages: ['numpy'] });
const np = x => ({ ...x, packages: ['numpy'] });

export default [
  // ================= 11강 클래스 Part 1 =================
  o({ category: C11, level: 2, title: '영화 클래스: 클래스 속성과 인스턴스 속성',
    desc: `<p><code>Movie</code> 클래스를 만드세요.</p><ul><li>클래스 속성 <code>genre = "영화"</code></li><li><code>__init__(self, title, rating)</code>에서 <code>title</code>, <code>rating</code>을 인스턴스 속성으로 저장</li></ul><p>변수 <code>title1, rating1, title2, rating2</code>가 미리 주어져요. 객체 <code>m1</code>, <code>m2</code>를 만들고 각 영화의 <b>제목, 장르, 평점</b>을 한 줄씩 출력하세요. (공백으로 구분)</p><pre class="out">Dune 영화 9\nCars 영화 7</pre>`,
    solution: `class Movie:\n    genre = "영화"\n\n    def __init__(self, title, rating):\n        self.title = title\n        self.rating = rating\n\n\nm1 = Movie(title1, rating1)\nm2 = Movie(title2, rating2)\nprint(m1.title, Movie.genre, m1.rating)\nprint(m2.title, Movie.genre, m2.rating)\n`,
    hint: '<p>클래스 속성은 <code>def</code> 밖(클래스 바로 아래)에 쓰고, 인스턴스 속성은 <code>__init__</code> 안에서 <code>self.이름 = 값</code>으로 만들어요. 클래스 속성은 <code>Movie.genre</code>로 읽을 수 있어요.</p>',
    cases: ['title1 = "Dune"\nrating1 = 9\ntitle2 = "Cars"\nrating2 = 7', 'title1 = "Up"\nrating1 = 8\ntitle2 = "Her"\nrating2 = 10', 'title1 = "A"\nrating1 = 1\ntitle2 = "B"\nrating2 = 2'],
    needs: [['class\\s+Movie', 'Movie 클래스를 정의하세요'], ['genre\\s*=', '클래스 속성 genre 가 필요해요']] }),
  o({ category: C11, level: 3, title: '플레이어 수 세기: 클래스 변수 공유',
    desc: `<p><code>Player</code> 클래스를 만드세요.</p><ul><li>클래스 속성 <code>total_players</code>: 지금까지 만든 플레이어 수 (처음 0, 객체를 만들 때마다 1씩 증가)</li><li>클래스 속성 <code>bonus_exp</code>: 모든 플레이어가 함께 쓰는 경험치 보너스 배율 (처음 1.5)</li><li>인스턴스 속성 <code>name</code>, <code>exp</code>(처음 0)</li><li>객체를 만들 때마다 <code>현재 전체 플레이어 수: ○ (참가자: 이름)</code>을 출력</li></ul><p>변수 <code>name1</code>, <code>name2</code>, <code>new_bonus</code>가 주어져요. 두 플레이어를 만든 뒤, 보너스를 <b>클래스를 통해</b> <code>new_bonus</code>로 바꾸기 전과 후를 각각 출력하세요.</p><pre class="out">현재 전체 플레이어 수: 1 (참가자: Ari)\n현재 전체 플레이어 수: 2 (참가자: Bo)\n[보너스 변경 전]\nAri의 보너스: 1.5\nBo의 보너스: 1.5\n[보너스 변경 후]\nAri의 보너스: 2.0\nBo의 보너스: 2.0</pre>`,
    solution: `class Player:\n    total_players = 0\n    bonus_exp = 1.5\n\n    def __init__(self, name):\n        self.name = name\n        self.exp = 0\n        Player.total_players += 1\n        print(f"현재 전체 플레이어 수: {Player.total_players} (참가자: {self.name})")\n\n\np1 = Player(name1)\np2 = Player(name2)\nprint("[보너스 변경 전]")\nprint(f"{p1.name}의 보너스: {p1.bonus_exp}")\nprint(f"{p2.name}의 보너스: {p2.bonus_exp}")\nPlayer.bonus_exp = new_bonus\nprint("[보너스 변경 후]")\nprint(f"{p1.name}의 보너스: {p1.bonus_exp}")\nprint(f"{p2.name}의 보너스: {p2.bonus_exp}")\n`,
    hint: '<p>객체가 만들어질 때마다 <code>Player.total_players += 1</code> 처럼 <b>클래스 이름으로</b> 클래스 변수를 올려요. (<code>self.total_players += 1</code>은 인스턴스에 새 속성을 만들어 버려요.) 값 변경도 <code>Player.bonus_exp = ...</code>로 하면 모든 객체에 반영돼요.</p>',
    cases: ['name1 = "Ari"\nname2 = "Bo"\nnew_bonus = 2.0', 'name1 = "Kai"\nname2 = "Lu"\nnew_bonus = 3', 'name1 = "X"\nname2 = "Y"\nnew_bonus = 1.2'],
    needs: [['class\\s+Player', 'Player 클래스를 정의하세요'], ['Player\\.bonus_exp\\s*=', '보너스는 클래스를 통해 바꾸세요 (Player.bonus_exp = ...)']] }),
  o({ category: C11, level: 4, title: '지갑: 비공개 속성과 이름 맹글링',
    desc: `<p><code>Wallet</code> 클래스를 만드세요.</p><ul><li>클래스 속성 <code>currency = "원"</code> (모든 지갑 공통)</li><li><code>__init__</code>에서 <b>비공개</b> 속성 <code>__coins</code>를 0으로 시작</li><li><code>add(n)</code>은 입금, <code>spend(n)</code>은 <b>잔액이 충분할 때만</b> 출금</li></ul><p>변수 <code>add_amount</code>, <code>spend_amount</code>가 주어져요. 객체 <code>w</code>로 아래 순서대로 출력하세요.</p><ol><li><code>w.currency = "Dollar"</code>로 바꾼 뒤 <code>w.currency = Dollar, Wallet.currency = 원</code> (인스턴스에만 새 속성이 생겨요)</li><li><code>w.__coins</code>를 출력하려다 생기는 오류 이름 <code>AttributeError</code> (<code>try-except</code>로 잡아서 이름만 출력)</li><li>내부 이름 <code>w._Wallet__coins</code>로 <code>peek: 0</code>, 입금 후 <code>after add: …</code>, 출금 후 <code>after spend: …</code></li></ol><pre class="out">w.currency = Dollar, Wallet.currency = 원\nAttributeError\npeek: 0\nafter add: 30000\nafter spend: 25000</pre>`,
    solution: `class Wallet:\n    currency = "원"\n\n    def __init__(self):\n        self.__coins = 0\n\n    def add(self, n):\n        self.__coins += n\n\n    def spend(self, n):\n        if n <= self.__coins:\n            self.__coins -= n\n\n\nw = Wallet()\nw.currency = "Dollar"\nprint(f"w.currency = {w.currency}, Wallet.currency = {Wallet.currency}")\ntry:\n    print(w.__coins)\nexcept AttributeError:\n    print("AttributeError")\nprint("peek:", w._Wallet__coins)\nw.add(add_amount)\nprint("after add:", w._Wallet__coins)\nw.spend(spend_amount)\nprint("after spend:", w._Wallet__coins)\n`,
    hint: '<p><code>__coins</code>처럼 밑줄 두 개로 시작하면 파이썬이 이름을 <code>_클래스이름__coins</code>로 바꿔 숨겨요. 클래스 밖에서 <code>w.__coins</code>는 <code>AttributeError</code>, <code>w._Wallet__coins</code>로는 읽을 수 있어요. 잔액이 모자라면 <code>spend</code>가 아무 일도 하지 않게 <code>if n &lt;= self.__coins:</code>로 막아요.</p>',
    cases: ['add_amount = 30000\nspend_amount = 5000', 'add_amount = 100\nspend_amount = 500', 'add_amount = 50\nspend_amount = 50'],
    needs: [['class\\s+Wallet', 'Wallet 클래스를 정의하세요'], ['__coins', '비공개 속성 __coins 를 쓰세요'], ['_Wallet__coins', '내부 이름 _Wallet__coins 로 확인하세요']] }),
  w(C11, 3, '상품 클래스: 세금 포함 가격', '<p><code>Product</code> 클래스를 완성하세요.</p><ul><li>클래스 속성 <code>tax_rate = 0.1</code></li><li><code>__init__(self, name, price)</code>에서 <code>name</code>, <code>price</code> 저장</li><li><code>price_with_tax()</code>는 <b>세금을 더한 가격</b>(<code>price × (1 + tax_rate)</code>)을 소수 둘째 자리까지 반올림해 돌려줘요</li></ul>',
    'class Product:\n    pass\n', 'class Product:\n    tax_rate = 0.1\n\n    def __init__(self, name, price):\n        self.name = name\n        self.price = price\n\n    def price_with_tax(self):\n        return round(self.price * (1 + Product.tax_rate), 2)\n',
    '<p>메서드 안에서 클래스 속성은 <code>Product.tax_rate</code> 또는 <code>self.tax_rate</code>로 읽어요. 반올림은 <code>round(값, 2)</code>.</p>',
    [t('Product("pen", 1000).price_with_tax()', 1100.0), t('Product("book", 500).price_with_tax()', 550.0), t('Product("gum", 99).price_with_tax()', 108.9), t('Product("tv", 2000).name', 'tv'), t('Product.tax_rate', 0.1)]),

  // ================= 12강 클래스 Part 2 =================
  o({ category: C12, level: 2, title: '공부 기록 클래스',
    desc: `<p>과목별 공부 시간을 기록하려고 해요. <code>StudyLog</code> 클래스를 만드세요.</p><ul><li><code>__init__(self, subject)</code>: 과목 이름 <code>subject</code>, 누적 시간 <code>minutes</code>(처음 0)</li><li><code>add(mins)</code>: 분 단위 시간을 누적</li><li><code>total_hours()</code>: 누적 시간을 <b>시간 단위 실수</b>로 돌려줌 (분 ÷ 60)</li></ul><p>변수 <code>subject</code>, 리스트 <code>sessions</code>(공부한 분들)가 주어져요. 모든 세션을 기록한 뒤 아래처럼 출력하세요.</p><pre class="out">과목: 통계\n누적 분: 120\n누적 시간: 2.0</pre>`,
    solution: `class StudyLog:\n    def __init__(self, subject):\n        self.subject = subject\n        self.minutes = 0\n\n    def add(self, mins):\n        self.minutes += mins\n\n    def total_hours(self):\n        return self.minutes / 60\n\n\nlog = StudyLog(subject)\nfor m in sessions:\n    log.add(m)\nprint("과목:", log.subject)\nprint("누적 분:", log.minutes)\nprint("누적 시간:", log.total_hours())\n`,
    hint: '<p>메서드는 <code>self</code>를 첫 매개변수로 받고, 값을 바꿀 때는 <code>self.minutes += mins</code>처럼 써요. <code>/</code>는 항상 실수를 돌려줘요.</p>',
    cases: ['subject = "통계"\nsessions = [50, 40, 30]', 'subject = "영어"\nsessions = [30, 45]', 'subject = "수학"\nsessions = [90]'],
    needs: [['class\\s+StudyLog', 'StudyLog 클래스를 정의하세요']] }),
  o({ category: C12, level: 3, title: '상속: 직원과 매니저',
    desc: `<p>기본 직원 <code>Worker</code>와, 급여에 <b>20% 수당</b>이 더 붙는 <code>Manager</code>가 있어요.</p><ul><li><code>Worker</code>: <code>__init__(self, name)</code>에서 <code>name</code>, 시급 <code>hour_rate = 10000</code>, 근무 시간 <code>hours = 0</code> 저장. <code>add_hours(h)</code>로 시간 누적, <code>total_pay()</code>는 <code>hours × hour_rate</code></li><li><code>Manager</code>는 <code>Worker</code>를 <b>상속</b>하고, <code>total_pay()</code>만 <b>오버라이드</b>해서 <code>hours × hour_rate × 1.2</code>를 소수 첫째 자리까지 반올림해 돌려줘요</li></ul><p>변수 <code>name</code>, 리스트 <code>shifts</code>(근무 시간들)가 주어져요. 매니저를 만들어 모든 근무를 기록한 뒤 총 급여, 그리고 <code>isinstance(m, Worker)</code>와 <code>issubclass(Manager, Worker)</code>의 결과를 출력하세요.</p><pre class="out">Mina의 총 급여: 66000.0\nisinstance: True, issubclass: True</pre>`,
    solution: `class Worker:\n    def __init__(self, name):\n        self.name = name\n        self.hour_rate = 10000\n        self.hours = 0\n\n    def add_hours(self, h):\n        self.hours += h\n\n    def total_pay(self):\n        return self.hours * self.hour_rate\n\n\nclass Manager(Worker):\n    def total_pay(self):\n        return round(self.hours * self.hour_rate * 1.2, 1)\n\n\nm = Manager(name)\nfor h in shifts:\n    m.add_hours(h)\nprint(f"{m.name}의 총 급여:", m.total_pay())\nprint("isinstance:", isinstance(m, Worker), end=", ")\nprint("issubclass:", issubclass(Manager, Worker))\n`,
    hint: '<p><code>class Manager(Worker):</code>로 상속하면 <code>__init__</code>, <code>add_hours</code>를 그대로 쓸 수 있어요. 같은 이름의 메서드를 다시 정의하면 자식 쪽이 우선해요(오버라이드). 두 번째 출력은 <code>print(..., end=", ")</code>로 줄을 바꾸지 않고 이어요.</p>',
    cases: ['name = "Mina"\nshifts = [3, 2.5]', 'name = "Jo"\nshifts = [8]', 'name = "Kim"\nshifts = [1, 1, 1.5, 2]'],
    needs: [['class\\s+Manager\\s*\\(\\s*Worker\\s*\\)', 'Manager 는 Worker 를 상속해야 해요']] }),
  o({ category: C12, level: 4, title: '다중 상속과 MRO',
    desc: `<p>인사 메서드 <code>greet()</code>를 가진 클래스 <code>A</code>, <code>B</code>가 있어요. <code>A</code>는 변수 <code>a_msg</code>를, <code>B</code>는 <code>b_msg</code>를 <b>출력</b>해요. (두 클래스는 서로 상속하지 않아요)</p><ul><li><code>C</code>는 <code>B</code>, <code>A</code> <b>순서로</b> 상속 (본문은 <code>pass</code>)</li><li><code>D</code>는 <code>A</code>, <code>B</code> 순서로 상속 (본문은 <code>pass</code>)</li><li><code>E</code>는 <code>C</code>를 상속하고 <code>greet()</code>를 오버라이드해서 <code>e_msg</code>를 출력</li></ul><p><code>C().greet()</code>, <code>D().greet()</code>, <code>E().greet()</code>를 차례로 실행한 뒤, <code>D</code>의 메서드 탐색 순서(<code>__mro__</code>)를 <b>클래스 이름 리스트</b>로 출력하세요.</p><pre class="out">Howdy\nHello\nHi\n['D', 'A', 'B', 'object']</pre>`,
    solution: `class A:\n    def greet(self):\n        print(a_msg)\n\n\nclass B:\n    def greet(self):\n        print(b_msg)\n\n\nclass C(B, A):\n    pass\n\n\nclass D(A, B):\n    pass\n\n\nclass E(C):\n    def greet(self):\n        print(e_msg)\n\n\nC().greet()\nD().greet()\nE().greet()\nprint([k.__name__ for k in D.__mro__])\n`,
    hint: '<p>같은 이름의 메서드가 여러 부모에 있으면 <b>괄호 안에서 먼저 적은 부모</b>가 우선해요. 탐색 순서는 <code>D.__mro__</code>에 들어 있고, 각 클래스의 이름은 <code>.__name__</code>이에요.</p>',
    cases: ['a_msg = "Hello"\nb_msg = "Howdy"\ne_msg = "Hi"', 'a_msg = "안녕"\nb_msg = "반가워"\ne_msg = "여어"', 'a_msg = "A!"\nb_msg = "B!"\ne_msg = "E!"'],
    needs: [['class\\s+C\\s*\\(\\s*B\\s*,\\s*A\\s*\\)', 'C 는 B, A 순서로 상속하세요'], ['class\\s+D\\s*\\(\\s*A\\s*,\\s*B\\s*\\)', 'D 는 A, B 순서로 상속하세요']] }),
  o({ category: C12, level: 3, title: 'super() 로 부모 초기화하기',
    desc: `<p><code>Vehicle</code>(탈것)과 그것을 상속한 <code>Truck</code>(트럭)을 만드세요.</p><ul><li><code>Vehicle.__init__(self, name, wheels)</code>: 이름과 바퀴 수 저장. <code>describe()</code>는 문자열 <code>"이름: 바퀴 ○개"</code>를 돌려줌</li><li><code>Truck.__init__(self, name, wheels, load)</code>: <b><code>super().__init__</code></b>으로 부모 속성을 저장하고 적재량 <code>load</code>를 추가로 저장. <code>describe()</code>는 <b>부모의 describe 결과 뒤에</b> <code>", 적재량 ○톤"</code>을 이어 붙여 돌려줌</li></ul><p>변수 <code>name</code>, <code>wheels</code>, <code>load</code>로 트럭 <code>t</code>를 만들어 <code>t.describe()</code>와 <code>isinstance(t, Vehicle)</code>를 출력하세요.</p><pre class="out">트럭: 바퀴 6개, 적재량 5톤\nTrue</pre>`,
    solution: `class Vehicle:\n    def __init__(self, name, wheels):\n        self.name = name\n        self.wheels = wheels\n\n    def describe(self):\n        return f"{self.name}: 바퀴 {self.wheels}개"\n\n\nclass Truck(Vehicle):\n    def __init__(self, name, wheels, load):\n        super().__init__(name, wheels)\n        self.load = load\n\n    def describe(self):\n        return super().describe() + f", 적재량 {self.load}톤"\n\n\nt = Truck(name, wheels, load)\nprint(t.describe())\nprint(isinstance(t, Vehicle))\n`,
    hint: '<p>자식의 <code>__init__</code> 첫 줄에서 <code>super().__init__(name, wheels)</code>로 부모의 초기화를 부르고, 자식만의 속성을 이어서 만들어요. 오버라이드한 메서드에서도 <code>super().describe()</code>로 부모 결과를 가져올 수 있어요.</p>',
    cases: ['name = "트럭"\nwheels = 6\nload = 5', 'name = "덤프"\nwheels = 10\nload = 20', 'name = "미니"\nwheels = 4\nload = 1'],
    needs: [['super\\(\\)', 'super() 를 써 보세요']] }),

  // ================= 13강 파일·예외 처리 =================
  w(C13, 2, '파일의 숫자를 제곱해서 저장하기', '<p><code>square_file(in_path, out_path)</code>를 만드세요. <code>in_path</code> 파일에는 한 줄에 정수가 하나씩 있어요. 각 수를 정수로 바꿔 <b>제곱</b>한 값을 <code>out_path</code> 파일에 <b>한 줄에 하나씩</b> 저장하세요 (각 줄 끝에 줄바꿈). 돌려주는 값은 없어도 돼요.</p><p class="muted">예: <code>7 3 11</code>이 줄마다 들어 있으면 → <code>49 9 121</code>이 줄마다 저장돼요. 채점은 출력 파일의 내용을 읽어서 확인해요.</p>',
    'def square_file(in_path, out_path):\n    pass\n', 'def square_file(in_path, out_path):\n    with open(in_path, "r") as f:\n        lines = f.readlines()\n    with open(out_path, "w") as f:\n        for line in lines:\n            n = int(line)\n            f.write(str(n * n) + "\\n")\n',
    '<p><code>with open(경로, "r") as f:</code>로 읽고 <code>f.readlines()</code> 또는 <code>for line in f:</code>로 한 줄씩 가져와요. 쓸 때는 <code>"w"</code> 모드로 열고 <code>f.write(문자열 + "\\n")</code>. <code>int(" 7\\n")</code>처럼 줄바꿈이 붙어 있어도 정수로 바뀌어요.</p>',
    [ft('sq1', '7\n3\n11\n', '(square_file(IN, OUT), read_text(OUT))[-1]', '49\n9\n121\n', true), ft('sq2', '5\n', '(square_file(IN, OUT), read_text(OUT))[-1]', '25\n', true), ft('sq3', '-2\n4\n', '(square_file(IN, OUT), read_text(OUT))[-1]', '4\n16\n'), ft('sq4', '10\n0\n1\n2\n', '(square_file(IN, OUT), read_text(OUT))[-1]', '100\n0\n1\n4\n')],
    { setup: FILE_SETUP }),
  o({ category: C13, level: 3, title: '나누기 예외 처리: try-except-finally',
    desc: `<p>사용자에게 숫자를 입력받아(<code>Enter a number: </code>) <b>100을 그 숫자로 나눈 값</b>을 출력하려고 해요. 아래 조건으로 <code>try-except-finally</code>를 쓰세요.</p><ul><li>정상이면 결과를 출력 (<code>float()</code>로 변환)</li><li>0이면 <code>Cannot divide by zero.</code> 출력</li><li>숫자가 아닌 글자면 <code>Invalid number.</code> 출력</li><li>어떤 경우든 마지막에 <code>Done</code> 출력 (<code>finally</code>)</li></ul><pre class="out">Enter a number: 20\n5.0\nDone</pre>`,
    solution: `try:\n    num = float(input("Enter a number: "))\n    print(100 / num)\nexcept ZeroDivisionError:\n    print("Cannot divide by zero.")\nexcept ValueError:\n    print("Invalid number.")\nfinally:\n    print("Done")\n`,
    hint: '<p><code>float("abc")</code>는 <code>ValueError</code>, <code>100 / 0.0</code>은 <code>ZeroDivisionError</code>예요. <code>except</code>를 두 개 쓰고, <code>finally</code>에 <code>print("Done")</code>.</p>',
    cases: [INP(20), INP(0), INP('abc'), INP(8)], needs: [['finally', 'finally 를 써 보세요'], ['except', 'except 를 써 보세요']] }),
  w(C13, 3, '온도 기록 평균 내기 (잘못된 줄 건너뛰기)', '<p><code>average_temp(path)</code>를 만드세요. 파일에는 한 줄에 온도 하나가 적혀 있어요. 아래 규칙으로 읽어서 <code>[평균, 무시한 줄 목록]</code>을 돌려주세요.</p><ul><li>줄을 <code>float()</code>로 바꿀 수 없으면 <code>ValueError</code>를 처리하고 그 줄을 <b>무시</b></li><li>온도가 <b>-100 미만이거나 100 초과</b>이면 <code>ValueError</code>를 직접 <code>raise</code>해서 같은 방식으로 무시 (-100, 100은 정상)</li><li>무시한 줄은 <b>줄 내용(공백 제거)</b>을 읽은 순서대로 리스트에 모아요</li><li>평균은 정상인 온도들의 평균을 소수 둘째 자리까지 반올림. 정상인 온도가 하나도 없으면 <code>None</code></li></ul><p class="muted">예: <code>23.5, invalid, 26.5, 132.3</code> → <code>[25.0, ["invalid", "132.3"]]</code></p>',
    'def average_temp(path):\n    pass\n', 'def average_temp(path):\n    temps = []\n    bad = []\n    with open(path) as f:\n        for line in f:\n            line = line.strip()\n            try:\n                t = float(line)\n                if t < -100 or t > 100:\n                    raise ValueError("범위 밖")\n                temps.append(t)\n            except ValueError:\n                bad.append(line)\n    avg = round(sum(temps) / len(temps), 2) if temps else None\n    return [avg, bad]\n',
    '<p>줄마다 <code>try:</code> 안에서 <code>float(line)</code>로 바꾸고 범위를 검사해 벗어나면 <code>raise ValueError</code>. <code>except ValueError:</code>에서 <code>bad.append(line)</code>. 파일은 <code>with open(...)</code>으로 열면 자동으로 닫혀요.</p>',
    [ft('tp1', '23.5\ninvalid\n26.5\n132.3\n', 'average_temp(IN)', [25.0, ['invalid', '132.3']], true), ft('tp2', '10\n20\n30\n', 'average_temp(IN)', [20.0, []], true), ft('tp3', 'abc\nxyz\n', 'average_temp(IN)', [null, ['abc', 'xyz']]), ft('tp4', '-100\n100\n-101\n', 'average_temp(IN)', [0.0, ['-101']]), ft('tp5', '36.6\n37.2\n40\n', 'average_temp(IN)', [37.93, []])],
    { setup: FILE_SETUP }),
  w(C13, 3, '파일이 없어도 멈추지 않는 숫자 읽기', '<p><code>read_numbers(path)</code>를 만드세요. 파일에서 <b>정수로 바꿀 수 있는 줄</b>만 읽어 <b>정수 리스트</b>로 돌려줘요.</p><ul><li>정수가 아닌 줄(<code>"x"</code>, <code>"3.5"</code> 등)은 건너뛰어요 (<code>ValueError</code>)</li><li>파일이 <b>없으면</b> 오류로 멈추지 않고 빈 리스트 <code>[]</code>를 돌려줘요 (<code>FileNotFoundError</code>)</li></ul>',
    'def read_numbers(path):\n    pass\n', 'def read_numbers(path):\n    nums = []\n    try:\n        with open(path) as f:\n            for line in f:\n                try:\n                    nums.append(int(line))\n                except ValueError:\n                    pass\n    except FileNotFoundError:\n        return []\n    return nums\n',
    '<p>바깥 <code>try</code>는 파일 열기(<code>FileNotFoundError</code>), 안쪽 <code>try</code>는 줄 하나의 변환(<code>ValueError</code>)을 맡게 <b>중첩</b>해 보세요.</p>',
    [ft('rn1', '1\n2\nx\n3\n', 'read_numbers(IN)', [1, 2, 3], true), t('read_numbers("no_such_file_rn.txt")', [], true), ft('rn2', '', 'read_numbers(IN)', []), ft('rn3', '10\n-5\n', 'read_numbers(IN)', [10, -5]), ft('rn4', '3.5\n4\n', 'read_numbers(IN)', [4])],
    { setup: FILE_SETUP }),
  w(C13, 3, '로그 레벨별로 세기', '<p>로그 파일은 한 줄이 <code>레벨 메시지</code> 모양이에요 (예: <code>INFO 서버 시작</code>). <code>count_levels(path)</code>를 만들어 <b>레벨별 개수</b>를 <code>[레벨, 개수]</code> 쌍의 리스트로, <b>레벨 이름의 알파벳 순서</b>로 돌려주세요. 빈 줄은 무시해요.</p><p class="muted">예: <code>INFO, ERROR, INFO, WARN</code> → <code>[["ERROR", 1], ["INFO", 2], ["WARN", 1]]</code></p>',
    'def count_levels(path):\n    pass\n', 'def count_levels(path):\n    counts = {}\n    with open(path) as f:\n        for line in f:\n            line = line.strip()\n            if not line:\n                continue\n            level = line.split()[0]\n            counts[level] = counts.get(level, 0) + 1\n    return [[k, counts[k]] for k in sorted(counts)]\n',
    '<p>줄의 첫 단어 <code>line.split()[0]</code>가 레벨이에요. 딕셔너리로 세고(<code>counts.get(k, 0) + 1</code>) 마지막에 <code>sorted(counts)</code> 순서로 쌍을 만들어요.</p>',
    [ft('lv1', 'INFO a\nERROR b\nINFO c\nWARN d\n', 'count_levels(IN)', [['ERROR', 1], ['INFO', 2], ['WARN', 1]], true), ft('lv2', 'INFO x\nINFO y\n', 'count_levels(IN)', [['INFO', 2]], true), ft('lv3', 'WARN a\n\nERROR b\n\nWARN c\n', 'count_levels(IN)', [['ERROR', 1], ['WARN', 2]]), ft('lv4', '', 'count_levels(IN)', [])],
    { setup: FILE_SETUP }),
  w(C13, 4, '성적 파일에서 최고 득점자 찾기', '<p>성적 파일의 한 줄은 <code>이름,점수</code> 모양이에요. <code>top_scorer(path)</code>를 만들어 <b>점수가 가장 높은 사람</b>의 <code>[이름, 점수(정수)]</code>를 돌려주세요.</p><ul><li>점수가 정수가 아니거나, 쉼표로 나눈 결과가 두 조각이 아닌 줄은 <b>무시</b>해요 (<code>ValueError</code>)</li><li>동점이면 <b>먼저 나온</b> 사람</li><li>유효한 줄이 하나도 없으면 <code>None</code></li></ul>',
    'def top_scorer(path):\n    pass\n', 'def top_scorer(path):\n    best = None\n    with open(path) as f:\n        for line in f:\n            try:\n                name, score = line.strip().split(",")\n                score = int(score)\n            except ValueError:\n                continue\n            if best is None or score > best[1]:\n                best = [name, score]\n    return best\n',
    '<p><code>name, score = line.split(",")</code>는 조각이 두 개가 아니면 <code>ValueError</code>를 내요. 변환 실패와 같은 <code>except ValueError:</code>로 한 번에 처리할 수 있어요. 새 점수가 <b>더 클 때만</b>(<code>&gt;</code>) 바꾸면 동점은 먼저 나온 사람이 남아요.</p>',
    [ft('ts1', 'kim,80\nlee,95\npark,70\n', 'top_scorer(IN)', ['lee', 95], true), ft('ts2', 'a,x\nb,5\n', 'top_scorer(IN)', ['b', 5], true), ft('ts3', 'oops\nc,7\nd,7\n', 'top_scorer(IN)', ['c', 7]), ft('ts4', '', 'top_scorer(IN)', null), ft('ts5', 'e,-3\n', 'top_scorer(IN)', ['e', -3])],
    { setup: FILE_SETUP }),

  // ================= 14강 모듈과 NumPy =================
  np(o({ category: C14, level: 3, title: '조건 인덱싱과 정수 인덱싱으로 뽑기',
    desc: `<p>2차원 배열 <code>x</code>가 미리 주어져요. 반복문 없이 다음 두 배열을 만들어 출력하세요.</p><ol><li><b>boolean indexing</b>: <code>x</code>에서 <b>짝수</b>인 값만 모은 1차원 배열 <code>a</code></li><li><b>integer indexing</b>: 네 모서리 값을 <b>왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래</b> 순서로 모은 배열 <code>b</code> (인덱스에 음수를 쓰면 어떤 크기의 배열에서도 통해요)</li></ol><pre class="out">a: [ 2  4  6  8 10 12]\nb: [ 1  4  9 12]</pre><p class="muted">(<code>x = np.arange(1, 13).reshape(3, 4)</code> 일 때의 출력이에요)</p>`,
    solution: `a = x[x % 2 == 0]\nb = x[[0, 0, -1, -1], [0, -1, 0, -1]]\nprint("a:", a)\nprint("b:", b)\n`,
    hint: '<p><code>x[x % 2 == 0]</code> — 조건 배열(마스크)로 거르기. 정수 인덱싱은 행 번호 리스트와 열 번호 리스트를 <b>짝지어</b> 써요: <code>x[[행들], [열들]]</code> → 첫 번째 행·열, 두 번째 행·열, …</p>',
    cases: ['import numpy as np\nx = np.arange(1, 13).reshape(3, 4)', 'import numpy as np\nx = np.array([[5, 2, 9], [4, 8, 1], [7, 3, 6]])', 'import numpy as np\nx = np.array([[10, 11], [12, 13], [14, 15], [16, 17]])'],
    forbids: [['\\bfor\\b', '반복문 없이 해 보세요']] })),
  np(o({ category: C14, level: 3, title: '브로드캐스팅으로 합 표 만들기',
    desc: `<p>모양이 <code>(n,)</code>인 배열 <code>a</code>와 모양이 <code>(m, 1)</code>인 배열 <code>b</code>가 미리 주어져요. 두 가지 방법으로 <b>같은 (m, n) 배열</b>을 출력하세요.</p><ol><li><code>Broadcasting:</code> 한 줄을 출력한 뒤, <code>a + b</code>를 출력</li><li><code>또 다른 방법:</code> 한 줄을 출력한 뒤, <code>np.tile</code>로 <code>a</code>를 <code>m</code>행으로, <code>b</code>를 <code>n</code>열로 <b>직접 복사해서</b> 더한 결과를 출력 (<code>np.tile(배열, (세로 반복 수, 가로 반복 수))</code>)</li></ol><pre class="out">Broadcasting:\n[[11 21 31]\n [12 22 32]\n [13 23 33]]\n또 다른 방법:\n[[11 21 31]\n [12 22 32]\n [13 23 33]]</pre>`,
    solution: `print("Broadcasting:")\nprint(a + b)\nm, n = b.shape[0], a.shape[0]\nc = np.tile(a, (m, 1)) + np.tile(b, (1, n))\nprint("또 다른 방법:")\nprint(c)\n`,
    hint: '<p>브로드캐스팅은 알아서 늘려 주지만, <code>np.tile</code>은 우리가 직접 늘려 줘요: <code>np.tile(a, (m, 1))</code>은 a를 세로로 m번, <code>np.tile(b, (1, n))</code>은 b를 가로로 n번 반복해서 둘 다 (m, n) 모양으로 만들어요. 행 수 m은 <code>len(b)</code>, 열 수 n은 <code>len(a)</code>.</p>',
    cases: ['import numpy as np\na = np.array([10, 20, 30])\nb = np.array([[1], [2], [3]])', 'import numpy as np\na = np.array([1, 2, 3, 4])\nb = np.array([[100], [200]])', 'import numpy as np\na = np.array([5])\nb = np.array([[1], [2], [3]])'],
    needs: [['tile', 'np.tile 을 써 보세요']] })),
  wn(C14, 4, '쿠폰 자동 선택기', '<p>장바구니 가격 리스트 <code>prices</code>, 쿠폰 할인율 리스트 <code>rates</code>(예: 0.05는 5% 할인), 예산 <code>budget</code>이 있어요. <code>pick_coupon(prices, rates, budget)</code>를 만드세요.</p><ol><li>쿠폰마다 모든 상품에 할인을 적용한 <b>총 결제 금액</b>을 구해요. <b>broadcasting</b>으로 <code>(쿠폰 수, 상품 수)</code> 배열을 만든 뒤 행별로 합해요</li><li>총 결제 금액이 <b>예산 이하</b>인 쿠폰만 <b>boolean mask</b>로 골라요</li><li>그중 <b>총 결제 금액이 가장 큰</b> 쿠폰(= 할인율이 가장 작은 쿠폰)을 골라 <code>[할인율, 총 결제 금액(반올림한 정수)]</code>을 돌려줘요</li><li>예산 이하로 만들 수 있는 쿠폰이 없으면 <code>[0.0, 원래 총합]</code></li></ol>',
    'pick_coupon(prices, rates, budget)', 'def pick_coupon(prices, rates, budget):\n    prices = np.array(prices)\n    rates = np.array(rates)\n    discounted = prices * (1 - rates.reshape(-1, 1))\n    totals = discounted.sum(axis=1)\n    valid = totals <= budget\n    if not valid.any():\n        return [0.0, int(prices.sum())]\n    cand_rates = rates[valid]\n    cand_totals = totals[valid]\n    i = cand_totals.argmax()\n    return [float(cand_rates[i]), int(round(cand_totals[i]))]\n',
    '<p><code>rates.reshape(-1, 1)</code>로 세로로 세우면 <code>prices * (1 - rates...)</code>가 (쿠폰 수, 상품 수)가 돼요. <code>totals = discounted.sum(axis=1)</code>, <code>valid = totals &lt;= budget</code>, 골라낸 뒤 <code>argmax()</code>로 가장 큰 총액의 위치를 찾아요. <code>valid.any()</code>가 False면 쿠폰을 쓸 수 없어요.</p>',
    [t('pick_coupon([12000, 8000, 15000, 6000], [0.05, 0.1, 0.15, 0.2], 35000)', [0.15, 34850]), t('pick_coupon([12000, 8000, 15000, 6000], [0.05, 0.1, 0.15, 0.2], 40000)', [0.05, 38950]), t('pick_coupon([12000, 8000, 15000, 6000], [0.05, 0.1, 0.15, 0.2], 30000)', [0.0, 41000]), t('pick_coupon([10000, 20000], [0.1, 0.3, 0.5], 25000)', [0.3, 21000]), t('pick_coupon([5000], [0.2], 5000)', [0.2, 4000])]),
  wn(C14, 3, '행마다 합이 1이 되게 (비율 표)', '<p>2차원 리스트 <code>m</code>의 <b>각 행을 그 행의 합으로 나눈</b> 배열(비율 표)을 <b>소수 둘째 자리까지 반올림</b>해 돌려주는 <code>row_ratio(m)</code>를 만드세요. (모든 행의 합은 0이 아니에요)</p><p class="muted">예: <code>[[1, 1], [1, 3]]</code> → <code>[[0.5, 0.5], [0.25, 0.75]]</code></p>',
    'row_ratio(m)', 'def row_ratio(m):\n    a = np.array(m, dtype=float)\n    return (a / a.sum(axis=1)[:, np.newaxis]).round(2)\n', '<p><code>a.sum(axis=1)</code>은 행마다 하나씩 (m,) 모양이에요. <code>[:, np.newaxis]</code>로 (m, 1)로 세워야 행마다 자기 합으로 나뉘어요.</p>',
    [t('row_ratio([[1, 1], [1, 3]]).tolist()', [[0.5, 0.5], [0.25, 0.75]]), t('row_ratio([[2, 3, 5]]).tolist()', [[0.2, 0.3, 0.5]]), t('row_ratio([[1, 2], [3, 6], [5, 5]]).tolist()', [[0.33, 0.67], [0.33, 0.67], [0.5, 0.5]]), t('row_ratio([[4]]).tolist()', [[1.0]])]),
  wn(C14, 4, '정사각 행렬의 두 대각선 (정수 인덱싱)', '<p>정사각 2차원 리스트 <code>m</code>에서 <b>왼쪽 위→오른쪽 아래 대각선</b>과 <b>오른쪽 위→왼쪽 아래 대각선</b>의 값을 각각 모은 리스트를 <code>[대각선1, 대각선2]</code>로 돌려주는 <code>diagonals(m)</code>를 만드세요. 반복문 없이 <b>정수 인덱싱</b>(<code>x[행 번호 배열, 열 번호 배열]</code>)을 쓰세요.</p><p class="muted">예: <code>[[1,2,3],[4,5,6],[7,8,9]]</code> → <code>[[1, 5, 9], [3, 5, 7]]</code></p>',
    'diagonals(m)', 'def diagonals(m):\n    a = np.array(m)\n    n = a.shape[0]\n    i = np.arange(n)\n    return [a[i, i], a[i, n - 1 - i]]\n', '<p>행 번호 <code>i = np.arange(n)</code>에 대해 열 번호가 <code>i</code>이면 주대각선, <code>n - 1 - i</code>이면 반대 대각선이에요.</p>',
    [t('[d.tolist() for d in diagonals([[1, 2], [3, 4]])]', [[1, 4], [2, 3]]), t('[d.tolist() for d in diagonals([[1, 2, 3], [4, 5, 6], [7, 8, 9]])]', [[1, 5, 9], [3, 5, 7]]), t('[d.tolist() for d in diagonals([[5]])]', [[5], [5]]), t('[d.tolist() for d in diagonals(np.arange(16).reshape(4, 4))]', [[0, 5, 10, 15], [3, 6, 9, 12]])]),
];
