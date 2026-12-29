// 기초 노트: 문제를 풀다가 막힐 때 펼쳐 보는 코드 정리. 문제 화면에서 단원(카테고리)에 맞는 노트로 연결된다.
import { WHEN } from './notes_when.js';
const n = (id, track, title, html) => ({ id, track, title, html });

const BASE_NOTES = [
  // ================= 파이썬 =================
  n('py-basics', 'python', '변수·자료형·입출력', `
<h3>변수와 자료형</h3>
<pre class="out">x = 10            # int (정수)
pi = 3.14         # float (실수)
name = "Kim"      # str (문자열)
ok = True         # bool (참/거짓)
print(type(x))    # &lt;class 'int'&gt;</pre>
<h3>연산자</h3>
<pre class="out">7 + 2, 7 - 2, 7 * 2     # 9 5 14
7 / 2                   # 3.5  (나눗셈은 항상 실수)
7 // 2, 7 % 2           # 3 1  (몫, 나머지)
2 ** 10                 # 1024 (거듭제곱)
a == b, a != b, a &lt; b    # 비교 → True/False
a and b, a or b, not a  # 논리 연산</pre>
<h3>출력과 입력</h3>
<pre class="out">print("a", "b", sep="-")      # a-b
print("끝", end="")           # 줄바꿈 없이
n = int(input())              # 입력은 문자열 → int()로 변환
print(f"{name}님은 {x}살")    # f-string: {} 안에 변수/식</pre>
<p class="muted">변수 이름으로 <code>sum</code>, <code>max</code>, <code>list</code> 같은 내장 함수 이름을 쓰면 내장 함수가 가려져요.</p>

<h3>숫자 관련 내장 함수</h3>
<pre class="out">abs(-3)            # 3        절댓값
round(3.14159, 2)  # 3.14     반올림 (round(2.5) 는 2 — 짝수 쪽으로 반올림!)
divmod(17, 5)      # (3, 2)   (몫, 나머지)
pow(2, 10)         # 1024     2 ** 10 과 같음. pow(2, 10, 7) 은 2**10 % 7
sum([1, 2, 3]); min(3, 1, 2); max([4, 9, 2])
bin(5); hex(255); oct(8)   # '0b101' '0xff' '0o10'
int("101", 2)      # 5        2진 문자열 → 정수</pre>

<h3>문자 ↔ 숫자, 변환·형식</h3>
<pre class="out">ord("A")           # 65       문자 → 코드 번호
chr(97)            # 'a'      코드 번호 → 문자
format(3.14159, ".2f")   # '3.14'
format(1234567, ",")     # '1,234,567'
f"{7:03d} {0.256:.1%} {'x':&gt;5}"   # '007 25.6%     x'</pre>
`),
  n('py-str', 'python', '문자열 다루기', `
<h3>기본 형태</h3><pre class="out">s = "Hello, World"
len(s)              # 12
s[0], s[-1]         # 'H' 'd'   (인덱스는 0부터, 음수는 뒤에서)
s[0:5]              # 'Hello'   (슬라이싱: 시작 이상 끝 미만)
s[::-1]             # 'dlroW ,olleH' (뒤집기)
s.upper(), s.lower(), s.title()
s.strip()           # 양쪽 공백 제거
s.split(", ")       # ['Hello', 'World']
"-".join(["a","b"]) # 'a-b'
s.replace("l", "L") # 'HeLLo, WorLd'
s.find("o")         # 4 (없으면 -1)
"lo" in s           # True
s.startswith("He"), s.endswith("d")
"abc".isalpha(), "123".isdigit(), "a1".isalnum()
f"{3.14159:.2f}"    # '3.14'  (소수 둘째 자리)
f"{7:03d}"          # '007'   (3자리, 0으로 채움)</pre>
<p class="muted">문자열은 <b>바꿀 수 없어요(불변)</b>. 메서드는 새 문자열을 돌려줘요.</p>

<h3>문자열 메서드 더 보기</h3>
<pre class="out">"hello".capitalize()   # 'Hello'
"Hello".swapcase()     # 'hELLO'
"  hi  ".lstrip() / .rstrip()   # 왼쪽 / 오른쪽 공백만 제거
"a-b-c".rsplit("-", 1) # ['a-b', 'c']  오른쪽에서부터 나눔
"banana".rfind("a")    # 5            오른쪽에서 처음 찾은 위치
"AB".isupper(); "ab".islower(); "  ".isspace()
"7".zfill(3)           # '007'
"hi".center(6, "*")    # '**hi**'
"hi".ljust(4, ".") ; "hi".rjust(4, ".")   # 'hi..' '..hi'
"a\\nb\\nc".splitlines()  # ['a','b','c']
"a=b".partition("=")   # ('a', '=', 'b')
"한".encode("utf-8")   # b'\\xed\\x95\\x9c'  문자열 → 바이트 (b.decode("utf-8") 로 되돌림)</pre>
`),
  n('py-containers', 'python', '리스트·튜플·집합·딕셔너리', `
<h3>리스트 list — 순서 O, 변경 O</h3>
<pre class="out">a = [3, 1, 2]
a.append(4); a.insert(0, 9); a.extend([7, 8])
a.pop()            # 마지막 꺼내기, a.pop(0)은 첫 번째
a.remove(1)        # 값으로 지우기
a.sort(); a.reverse()   # 제자리 정렬 (None을 돌려줌!)
sorted(a)          # 새 리스트로 정렬
a[1:3], a[::-1], len(a), sum(a), min(a), max(a)
a.count(2), a.index(2)</pre>
<h3>튜플 tuple — 변경 X</h3>
<pre class="out">t = (1, 2)
x, y = t           # 언패킹
x, y = y, x        # 두 값 바꾸기</pre>
<h3>집합 set — 중복 X, 순서 X</h3>
<pre class="out">s = {1, 2, 3}; s.add(4); s.discard(9)
{1,2} | {2,3}   # 합집합 {1,2,3}
{1,2} &amp; {2,3}   # 교집합 {2}
{1,2} - {2,3}   # 차집합 {1}</pre>
<h3>딕셔너리 dict — 키: 값</h3>
<pre class="out">d = {"a": 1, "b": 2}
d["c"] = 3                  # 추가/수정
d.get("z", 0)               # 없으면 기본값 0 (KeyError 안 남)
"a" in d                    # 키 존재 확인
d.keys(), d.values(), d.items()
for k, v in d.items(): ...
d.setdefault("k", []).append(1)   # 키가 없으면 빈 리스트부터
del d["a"]</pre>

<h3>리스트·딕셔너리·집합 메서드 더 보기</h3>
<pre class="out">a = [3, 1, 2]
b = a.copy()          # 얕은 복사 (a[:] 와 같음)
a.clear()             # 전부 비우기

d = {"x": 1}
d.update({"y": 2, "x": 9})      # {'x': 9, 'y': 2}  (겹치면 덮어씀)
dict.fromkeys(["a", "b"], 0)    # {'a': 0, 'b': 0}
d.popitem()                     # 마지막에 넣은 (키, 값)을 꺼내 삭제
d.setdefault("z", []).append(1) # 없으면 만들고 꺼냄

A, B = {1, 2, 3}, {2, 3, 4}
A | B  # == A.union(B)               {1,2,3,4}
A &amp; B  # == A.intersection(B)        {2,3}
A - B  # == A.difference(B)          {1}
A ^ B  # == A.symmetric_difference(B) {1,4}
{2, 3}.issubset(A)    # True   (부분집합인가)
A.update({9}); A.discard(100)   # 추가 / 없어도 오류 없는 삭제</pre>
`),
  n('py-flow', 'python', '조건문·반복문', `
<pre class="out">if x &gt; 0:
    ...
elif x == 0:
    ...
else:
    ...

for i in range(5):          # 0,1,2,3,4
    ...
for i in range(2, 10, 3):   # 2,5,8 (시작, 끝 미만, 간격)
    ...
for ch in "abc": ...
for i, v in enumerate(["a","b"], start=1): ...   # 번호와 값
for a, b in zip([1,2], ["x","y"]): ...           # 짝지어 순회

while n &gt; 0:
    n -= 1
    if n == 3: continue     # 이번 차례 건너뛰기
    if n == 1: break        # 반복 끝내기
else:
    ...                     # break 없이 끝나면 실행

x = "큼" if n &gt; 5 else "작음"   # 조건 표현식</pre>
<p class="muted">0, 빈 문자열, 빈 리스트, <code>None</code>은 거짓(False)으로 취급돼요.</p>`),
  n('py-func', 'python', '함수 만들기', `
<h3>기본 형태</h3><pre class="out">def add(a, b=0):          # b는 기본값 인수
    return a + b          # 값을 돌려줌 (print와 다름!)

add(1, 2); add(1); add(b=5, a=1)   # 위치/키워드 인수

def total(*nums):         # 여러 개를 튜플로
    return sum(nums)
def show(**opts):         # 키워드를 딕셔너리로
    return opts

def min_max(xs):
    return min(xs), max(xs)        # 튜플로 여러 값
lo, hi = min_max([3, 1, 2])

x = 10
def f():
    global x              # 바깥 변수를 바꾸려면 global
    x += 1</pre>
<ul><li><code>return</code>이 없으면 <code>None</code>을 돌려줘요.</li><li>리스트 같은 가변 객체를 함수에 넘기면 함수 안 수정이 밖에도 반영돼요.</li><li>기본값에 <code>[]</code>를 쓰지 말고 <code>None</code>으로 받은 뒤 함수 안에서 새로 만드세요.</li></ul>
<h3>재귀</h3>
<pre class="out">def fact(n):
    if n &lt;= 1:      # 기저 조건(멈추는 조건) 꼭 필요
        return 1
    return n * fact(n - 1)</pre>

<h3>그 밖의 문법 (assert · global · nonlocal · del · yield from)</h3>
<pre class="out">assert n &gt; 0, "n은 양수여야 해요"   # 조건이 거짓이면 AssertionError (메시지 포함)
global total      # 함수 안에서 바깥(전역) 변수를 바꾸려고 할 때
nonlocal count    # 바로 바깥 함수의 변수를 바꾸려고 할 때 (클로저)
del lst[0]        # 요소/변수 삭제
yield from other  # 다른 반복 가능한 것의 값을 그대로 내보냄</pre>
`),
  n('py-comp', 'python', '컴프리헨션·정렬·내장 함수', `
<h3>기본 형태</h3><pre class="out">[x * x for x in range(5)]               # [0,1,4,9,16]
[x for x in nums if x % 2 == 0]         # 조건으로 거르기
[[0] * 3 for _ in range(2)]             # 2×3 격자 (행마다 새 리스트)
{w: len(w) for w in words}              # 딕셔너리 컴프리헨션
{x % 3 for x in nums}                   # 집합 컴프리헨션

sorted(xs, reverse=True)
sorted(words, key=len)                   # 길이순
sorted(people, key=lambda p: (-p[1], p[0]))   # 점수 큰 순, 이름 순
any(x &gt; 3 for x in xs), all(x &gt; 0 for x in xs)
sum(1 for x in xs if x &gt; 3)             # 조건에 맞는 개수
list(map(str, [1, 2])), list(filter(None, [0, 1, 2]))</pre>
<p class="muted">컴프리헨션은 "결과식 for 변수 in 반복대상 if 조건" 순서예요.</p>

<h3>순회·정렬·검사 내장 함수</h3>
<pre class="out">list(reversed([1, 2, 3]))        # [3, 2, 1]   (원본을 안 바꿈)
sorted([3, 1, 2], reverse=True)  # [3, 2, 1]
list(enumerate("ab", start=1))   # [(1,'a'), (2,'b')]
list(zip([1, 2], "ab"))          # [(1,'a'), (2,'b')]
any([0, 0, 1]); all([1, 1, 0])   # True False
isinstance(3, int); issubclass(bool, int)   # True True
callable(len)                    # True  (호출할 수 있는가)</pre>
`),
  n('py-lambda', 'python', '람다(lambda)', `
<pre class="out">square = lambda x: x ** 2          # def square(x): return x ** 2
add = lambda a, b=0: a + b          # 기본값도 가능
sign = lambda x: "양수" if x &gt; 0 else "아님"   # if문 대신 조건 표현식
(lambda x: x + 1)(5)                # 즉시 실행 → 6</pre>
<h3>자주 쓰는 자리</h3>
<pre class="out">list(map(lambda x: x * 2, [1, 2, 3]))        # [2,4,6]
list(filter(lambda x: x % 2 == 0, [1,2,3,4])) # [2,4]
sorted(words, key=lambda w: len(w))
max(items, key=lambda p: p["price"])
from functools import reduce
reduce(lambda a, b: a * b, [1, 2, 3, 4], 1)   # 24 (누적)</pre>
<h3>함수를 돌려주는 함수 (클로저)</h3>
<pre class="out">def make_adder(n):
    return lambda x: x + n
add3 = make_adder(3); add3(4)       # 7

# 반복문 안 람다는 현재 값을 기본값으로 붙잡아야 해요
fs = [lambda x, i=i: x * i for i in range(3)]</pre>
<p class="muted">람다에는 <code>return</code>, 대입문, 여러 줄이 올 수 없어요. 복잡하면 <code>def</code>를 쓰세요.</p>`),
  n('py-class', 'python', '클래스', `
<h3>기본 형태</h3><pre class="out">class PartTimer:
    hour_rate = 9500              # 클래스 속성 (모든 객체가 공유)

    def __init__(self, name):     # 객체를 만들 때 자동 실행
        self.nickname = name      # 인스턴스 속성 (객체마다 따로)
        self.whours = 0

    def work(self, hours):        # 메서드: 첫 번째 매개변수는 항상 self
        self.whours += hours

    def pay(self):
        return self.whours * self.hour_rate

kim = PartTimer("neo")            # 객체(인스턴스) 만들기
kim.work(3); kim.pay()            # 메서드 호출 (self는 자동으로 전달)</pre>

<h3>클래스 속성 vs 인스턴스 속성</h3>
<ul>
<li><code>PartTimer.hour_rate = 10000</code> → 클래스 속성을 바꿔요. 모든 객체에 반영(자기 값을 따로 가진 객체 제외)</li>
<li><code>kim.hour_rate = 7000</code> → kim만의 속성이 새로 생겨 클래스 값을 가려요</li>
<li><code>self.count += 1</code> 은 클래스 값을 읽어 +1 한 뒤 <b>객체 속성</b>으로 저장해요. 모두가 세려면 <code>클래스이름.count += 1</code></li>
<li>리스트 같은 가변 값은 클래스에 두지 말고 <code>__init__</code>에서 <code>self.items = []</code></li>
</ul>

<h3>캡슐화 (이름 숨기기)</h3>
<pre class="out">class Account:
    def __init__(self):
        self.__balance = 0        # 밖에서 acc.__balance 는 AttributeError
    def get(self):
        return self.__balance
# 실제 이름: acc._Account__balance (네임 맹글링)</pre>

<h3>staticmethod · classmethod · property</h3>
<pre class="out">class Circle:
    count = 0
    def __init__(self, r): self._r = r; Circle.count += 1

    @staticmethod
    def pi(): return 3.14159            # self 도 cls 도 안 받는 보통 함수

    @classmethod
    def unit(cls): return cls(1)        # cls = 클래스 자신 → 객체를 만드는 "대체 생성자"

    @property
    def area(self): return Circle.pi() * self._r ** 2   # 괄호 없이 c.area 로 읽음

    @property
    def r(self): return self._r
    @r.setter
    def r(self, v):
        if v &lt;= 0: raise ValueError("양수만")
        self._r = v                     # c.r = 5 로 대입할 때 검증</pre>

<h3>상속·특수 메서드</h3>
<pre class="out">class Dog(Animal):                 # Animal을 상속
    def speak(self):
        return super().speak() + " 멍멍"   # 부모 메서드 호출
    def __str__(self): return "Dog"        # str(obj)
    def __eq__(self, o): ...               # ==
    def __add__(self, o): ...              # +
    def __len__(self): ...                 # len(obj)
isinstance(d, Animal)</pre>

<h3>특수(매직) 메서드</h3>
<pre class="out">class Vec:
    def __init__(self, x, y): self.x, self.y = x, y
    def __repr__(self): return f"Vec({self.x}, {self.y})"   # 개발자용 표현 (print 와 리스트 출력에 쓰임)
    def __str__(self): return f"({self.x}, {self.y})"       # print(객체) 에 쓰임
    def __add__(self, o): return Vec(self.x + o.x, self.y + o.y)   # a + b
    def __eq__(self, o): return (self.x, self.y) == (o.x, o.y)    # a == b
    def __lt__(self, o): return self.x &lt; o.x                      # a &lt; b  (sorted 에서도 쓰임)
    def __len__(self): return 2                                    # len(a)
    def __getitem__(self, i): return (self.x, self.y)[i]           # a[0]
    def __iter__(self): return iter((self.x, self.y))              # for v in a
    def __call__(self, k): return Vec(self.x * k, self.y * k)      # a(3) 처럼 함수처럼 호출</pre>

<h3>연산자 특수 메서드 더 보기 (__sub__ · __mul__ · __radd__ …)</h3>
<pre class="out">class V:
    def __init__(self, x): self.x = x
    def __sub__(self, o): return V(self.x - o.x)      # a - b
    def __mul__(self, o): return V(self.x * (o.x if isinstance(o, V) else o))   # a * b  (b 가 숫자여도 되게)
    def __rmul__(self, o): return self * o            # 3 * a  ("오른쪽 피연산자" 버전: 왼쪽이 숫자라 int.__mul__ 이 실패했을 때 호출)
    def __radd__(self, o): return V(self.x + o)       # 3 + a  /  sum([a, b]) 가 0 + a 로 시작하므로 필요
    def __pow__(self, k): return V(self.x ** k)       # a ** 2
    def __neg__(self): return V(-self.x)              # -a
    def __contains__(self, v): return v == self.x     # v in a
# 이름 앞에 r 이 붙은 메서드(__radd__ 등)는 "오른쪽에 있는 객체"가 처리하는 버전
# 자동 미분(autograd) 같은 계산 그래프 클래스를 만들 때 이 연산자들을 한꺼번에 정의해요

class Cell:
    pass
Cell.__name__       # 'Cell'   클래스 이름 문자열. 오류에는 type(e).__name__ 으로 사용
# if __name__ == "__main__":  → "이 파일을 직접 실행했을 때만" 아래 코드 실행</pre>

<h3>반복자 규약과 with 규약</h3>
<pre class="out">class Count:                       # for 문에서 쓸 수 있는 반복자
    def __init__(self, n): self.i, self.n = 0, n
    def __iter__(self): return self
    def __next__(self):
        if self.i &gt;= self.n: raise StopIteration   # "끝" 신호
        self.i += 1; return self.i

class Timer:                       # with 문에서 쓸 수 있는 객체
    def __enter__(self): print("시작"); return self
    def __exit__(self, exc_type, exc, tb): print("끝"); return False   # True 를 돌려주면 오류를 삼킴</pre>

<h3>객체를 들여다보는 함수 (hasattr · getattr · vars · dir)</h3>
<pre class="out">hasattr(obj, "name")       # 속성이 있나?
getattr(obj, "name", None) # 속성 값 (없으면 기본값)
setattr(obj, "name", "x")  # 속성 설정
vars(obj)                  # 객체의 속성을 딕셔너리로
dir(obj)                   # 쓸 수 있는 이름 목록
id(x)                      # 객체의 고유 번호 (같은 객체인지 비교할 때)</pre>
`),
  n('py-err-lib', 'python', '예외·파일·표준 라이브러리', `
<h3>예외 처리 기본 문법</h3>
<pre class="out">try:
    x = int(s)
except ValueError as e:      # 특정 오류만
    x = 0
except (KeyError, IndexError):
    ...
except Exception as e:       # 그 밖의 모든 오류. e 에 오류 객체가 들어 있어요
    print(type(e).__name__, e)   # 오류 이름(예: ValueError)과 메시지
else:
    ...                      # 오류 없을 때
finally:
    ...                      # 항상 실행

raise ValueError("메시지")   # 직접 오류 일으키기
class MyError(Exception): pass   # 사용자 정의 예외</pre>

<h3>오류 객체 다루기: as e · type(e).__name__</h3>
<pre class="out">try:
    int("abc")
except ValueError as e:        # 잡은 오류를 변수 e 로 받음
    print(type(e).__name__)    # 'ValueError'      오류의 "이름(종류)"
    print(str(e))              # "invalid literal for int() with base 10: 'abc'"   오류 메시지
    print(e.args)              # ("invalid literal ...",)   raise 할 때 넣은 값들의 튜플
    print(repr(e))             # ValueError("invalid literal ...")  (이름까지 포함한 표현)

try:
    {}["k"]
except Exception as e:         # 모든 일반 오류의 부모 → 종류를 가리지 않고 잡음
    print(type(e).__name__, e) # KeyError 'k'</pre>

<h3>자주 만나는 오류와 원인</h3>
<pre class="out">ZeroDivisionError   1 / 0, 5 % 0
ValueError          int("abc"), float("x") — 타입은 맞는데 "값"이 이상함
TypeError           1 + "a", len(5), None + 1 — "타입"이 맞지 않음
IndexError          [1, 2][5] — 리스트 번호 범위 밖
KeyError            {}["k"] — 없는 딕셔너리 키
AttributeError      None.upper() — 그런 속성/메서드가 없음
NameError           정의하지 않은 변수 이름을 씀
UnboundLocalError   함수 안에서 바깥 변수를 바꾸려다 "지역 변수"로 취급됨 (→ global / nonlocal)
FileNotFoundError   없는 파일을 open
StopIteration       next() 로 더 줄 게 없을 때 (반복의 끝 신호)
RuntimeError        그 밖의 실행 중 문제 (직접 raise 할 때도 씀)
NotImplementedError "자식 클래스가 구현해야 해요"라는 표시로 직접 일으킴
RecursionError      재귀가 너무 깊음
AssertionError      assert 조건이 거짓
SyntaxError / IndentationError   문법·들여쓰기가 틀림 (실행 전에 나는 오류라 try 로 잡을 수 없어요)</pre>

<h3>오류의 가족 관계 (아래가 자식)</h3>
<pre class="out">BaseException
 └ Exception
    ├ ArithmeticError ─ ZeroDivisionError
    ├ LookupError ─ IndexError, KeyError
    ├ ValueError
    ├ TypeError
    ├ OSError ─ FileNotFoundError
    └ RuntimeError ─ NotImplementedError, RecursionError
# except 부모클래스 는 자식 오류도 함께 잡아요: except LookupError 는 IndexError 와 KeyError 모두</pre>

<h3>raise 의 여러 모양</h3>
<pre class="out">raise ValueError("메시지")        # 새로 일으키기
raise ValueError                  # 클래스만 써도 됨 (메시지 없음)
try: ...
except ValueError:
    print("로그 남기기")
    raise                         # 인수 없이 raise → 잡은 오류를 "그대로 다시" 던짐
try: int("x")
except ValueError as e:
    raise RuntimeError("설정 읽기 실패") from e   # 원인(e)을 이어 붙여 새 오류로 바꿈
def todo(): raise NotImplementedError("아직 안 만들었어요")</pre>

<h3>finally · else · 우선순위</h3>
<pre class="out">def f():
    try:
        return "try"
    finally:
        print("항상 실행")     # return 하기 직전에 실행됨
# except 는 위에서부터 처음 맞는 것 하나만 실행 → 구체적인 오류를 먼저, Exception 은 맨 뒤에
try: ...
except (KeyError, IndexError) as e: ...   # 튜플로 묶어 한 번에
except Exception as e: ...</pre>

<h3>with 와 오류 · 오류 위치 보기</h3>
<pre class="out">with open("a.txt") as f:     # 오류가 나도 파일이 자동으로 닫힘
    data = f.read()
import traceback
try: 1 / 0
except ZeroDivisionError:
    print(traceback.format_exc())   # "어느 줄에서 났는지"까지 문자열로
import warnings
warnings.warn("곧 사라질 기능이에요")   # 프로그램을 멈추지 않는 경고</pre>

<h3>파일</h3>
<pre class="out">with open("a.txt", "w", encoding="utf-8") as f:
    f.write("안녕\\n")
with open("a.txt", encoding="utf-8") as f:
    for line in f: print(line.strip())
text = open("a.txt").read()</pre>

<h3>자주 쓰는 라이브러리 (기본 예시)</h3>
<pre class="out">import math; math.sqrt(2), math.pi, math.ceil(2.1)
from collections import Counter, defaultdict, OrderedDict
Counter("aab").most_common(1)       # [('a', 2)]
import itertools; list(itertools.product([1,2],[3,4]))
import re; re.findall(r"\\d+", "a12b3")   # ['12','3']
import random; random.seed(0); random.randint(1, 6)
from dataclasses import dataclass
@dataclass
class P:
    x: int
    y: int = 0</pre>

<h3>collections (Counter · defaultdict · deque · namedtuple)</h3>
<pre class="out">from collections import Counter, defaultdict, deque, namedtuple
Counter("abca")                       # Counter({'a': 2, 'b': 1, 'c': 1})
dd = defaultdict(list); dd["k"].append(1)   # 없는 키는 빈 리스트로 시작
q = deque([1, 2, 3]); q.append(4); q.appendleft(0); q.popleft()   # 양쪽 끝에서 빠르게 넣고 뺌
Point = namedtuple("Point", "x y"); p = Point(1, 2); p.x   # 1</pre>

<h3>heapq (우선순위 큐)·bisect (정렬된 리스트 탐색)</h3>
<pre class="out">import heapq, bisect
h = []
heapq.heappush(h, 5); heapq.heappush(h, 1); heapq.heappush(h, 3)
heapq.heappop(h)                 # 1   (항상 가장 작은 값이 먼저)
heapq.nlargest(2, [4, 9, 1, 7])  # [9, 7]

s = [10, 20, 30, 40]
bisect.bisect_left(s, 25)        # 2   (25를 넣을 위치)
bisect.insort(s, 25)             # [10, 20, 25, 30, 40]</pre>

<h3>math · random</h3>
<pre class="out">import math, random
math.floor(2.7); math.ceil(2.1)        # 2 3
math.gcd(12, 18); math.factorial(5)    # 6 120
math.log(8, 2); math.log10(1000); math.pi
random.seed(0)                         # 같은 순서로 재현
random.choice(["a", "b"]); random.shuffle(lst)   # 하나 뽑기 / 제자리 섞기
random.sample(range(10), 3)            # 겹치지 않게 3개
random.randint(1, 6); random.random()  # 정수(양끝 포함) / 0~1 실수</pre>

<h3>datetime</h3>
<pre class="out">from datetime import date, datetime, timedelta
d = date.fromisoformat("2024-03-01")        # 문자열 → 날짜
d + timedelta(days=30)                      # date(2024, 3, 31)
(date(2024, 12, 25) - date(2024, 1, 1)).days   # 359
d.strftime("%Y/%m/%d %A")                   # '2024/03/01 Friday'  날짜 → 문자열
datetime.strptime("2024-03-01 09:30", "%Y-%m-%d %H:%M")   # 문자열 → datetime
d.weekday()                                 # 0=월요일 … 6=일요일</pre>

<h3>re (정규표현식)</h3>
<pre class="out">import re
re.findall(r"\\d+", "a12b3")          # ['12', '3']
re.sub(r"\\s+", " ", "a   b  c")      # 'a b c'   (바꾸기)
re.search(r"(\\d+)-(\\d+)", "tel 02-123").groups()   # ('02', '123')  (처음 찾은 것)
re.match(r"[a-z]+", "abc123")         # 문자열 "맨 앞"에서만 찾음
pat = re.compile(r"\\d{3}"); pat.findall("1234567")   # 미리 컴파일해 재사용</pre>

<h3>statistics · string · operator · enum · calendar</h3>
<pre class="out">import statistics, string, calendar
statistics.mean([1, 2, 4]); statistics.median([1, 3, 2]); statistics.stdev([1, 2, 3])   # 평균·중앙값·표본표준편차
statistics.mode([1, 2, 2, 3]); statistics.pstdev([1, 2, 3])                            # 최빈값·모표준편차
string.ascii_lowercase; string.ascii_uppercase; string.digits; string.punctuation   # 문자 모음 상수
calendar.isleap(2024); calendar.monthrange(2024, 2)   # True (3, 29): (1일의 요일 번호 0=월…, 그 달의 일수)

from operator import itemgetter, attrgetter
sorted([("a", 3), ("b", 1)], key=itemgetter(1))    # 두 번째 값으로 정렬 (lambda x: x[1] 과 같음)
sorted(people, key=attrgetter("age"))              # 객체의 속성으로 정렬

from enum import Enum
class Color(Enum):                  # 이름 붙은 상수 모음
    RED = 1
    BLUE = 2
Color.RED.name; Color.RED.value; Color(2)   # 'RED' 1 Color.BLUE</pre>

<h3>json · csv · sys · time</h3>
<pre class="out">import json, csv, sys, time
s = json.dumps({"a": [1, 2]}, ensure_ascii=False)   # 파이썬 → JSON 문자열
json.loads(s)                          # JSON 문자열 → 파이썬
with open("a.csv", newline="", encoding="utf-8") as f:
    for row in csv.reader(f): ...      # 한 줄씩 리스트로
    # csv.DictReader(f) 는 헤더를 키로 쓰는 딕셔너리로
sys.argv                               # 명령줄 인수 목록
time.sleep(0.5); time.time()           # 쉬기 / 현재 시각(초)</pre>

<h3>dataclass의 __post_init__</h3>
<pre class="out">from dataclasses import dataclass
@dataclass
class Rect:
    w: int
    h: int
    def __post_init__(self):          # __init__ 이 값을 채운 "직후" 자동으로 불림 → 검증·파생 값 계산
        if self.w &lt;= 0 or self.h &lt;= 0: raise ValueError("양수만")
        self.area = self.w * self.h</pre>

<h3>dataclass의 field · 상속 확인</h3>
<pre class="out">from dataclasses import dataclass, field
@dataclass
class Cart:
    owner: str
    items: list = field(default_factory=list)   # 리스트 같은 가변 기본값은 반드시 field 로!
issubclass(bool, int); isinstance(True, int)   # True True</pre>

<h3>dataclass 와 불변 객체의 오류 (FrozenInstanceError)</h3>
<pre class="out">from dataclasses import dataclass, FrozenInstanceError
@dataclass(frozen=True)          # 만든 뒤에는 값을 바꿀 수 없음
class P:
    x: int
p = P(1)
try: p.x = 2
except FrozenInstanceError: print("바꿀 수 없어요")</pre>
`),
  n('py-iter-deco', 'python', '이터레이터·제너레이터·데코레이터', `
<h3>제너레이터 (yield)</h3>
<pre class="out">def count_up(n):
    i = 1
    while i &lt;= n:
        yield i          # 값을 하나 내주고 멈췄다가 다음에 이어서
        i += 1
list(count_up(3))        # [1, 2, 3]
sum(x * x for x in range(10))   # 제너레이터 식 (괄호 안 for)
it = iter([1, 2]); next(it)     # 이터레이터 직접 다루기</pre>

<h3>itertools (순열·조합·누적…)</h3>
<pre class="out">import itertools as it
list(it.permutations([1, 2, 3], 2))   # 순서 있는 2개: (1,2),(1,3),(2,1)...
list(it.combinations([1, 2, 3], 2))   # 순서 없는 2개: (1,2),(1,3),(2,3)
list(it.product("ab", [1, 2]))        # 모든 짝: ('a',1),('a',2),('b',1),('b',2)
list(it.accumulate([1, 2, 3, 4]))     # [1, 3, 6, 10]  누적합
list(it.chain([1, 2], [3]))           # [1, 2, 3]
list(it.islice(it.count(5), 3))       # [5, 6, 7]  (앞에서 3개)
list(it.zip_longest([1, 2, 3], "a", fillvalue="-"))   # [(1,'a'),(2,'-'),(3,'-')]
[(k, list(g)) for k, g in it.groupby("aabbb")]   # [('a',['a','a']), ('b',['b','b','b'])]  (붙어 있는 것끼리만 묶음)</pre>

<h3>클로저</h3>
<pre class="out">def counter():
    c = 0
    def inc():
        nonlocal c        # 바깥 함수의 변수를 바꿀 때
        c += 1
        return c
    return inc</pre>

<h3>데코레이터</h3>
<pre class="out">def twice(f):
    def wrapper(*args, **kwargs):
        f(*args, **kwargs); return f(*args, **kwargs)
    return wrapper

@twice               # greet = twice(greet) 와 같아요
def greet(): print("hi")</pre>

<h3>functools (reduce · lru_cache · partial · wraps)</h3>
<pre class="out">from functools import reduce, lru_cache, partial, wraps
reduce(lambda a, b: a * b, [1, 2, 3, 4])   # 24
@lru_cache(maxsize=None)         # 결과를 기억해 두는 캐시 (메모이제이션)
def fib(n): return n if n &lt; 2 else fib(n - 1) + fib(n - 2)
square = partial(lambda b, e: b ** e, e=2); square(5)   # 25  (인수 하나를 미리 고정)
# wraps: 데코레이터가 원래 함수의 이름·설명을 잃지 않게 해 줌 → @wraps(func) 를 wrapper 위에</pre>
`),

  n('py-module-numpy', 'python', '모듈과 NumPy (14강)', `
<h3>모듈과 import</h3>
<pre class="out"># my_math.py  (함수·변수를 모아 둔 파일 = 모듈)
pi_val = 3.14
def sqrt(a): return a ** 0.5
def circle_area(r): return pi_val * r ** 2

import my_math                 # my_math.sqrt(10)  — 모듈 이름을 붙여서 사용
import my_math as mm           # mm.sqrt(10)       — 이름을 줄여서 (원래 이름 my_math 는 안 만들어져요)
from my_math import sqrt       # sqrt(10)          — 필요한 것만, 모듈 이름 없이
from my_math import *          # sqrt(10), pi_val  — 전부 (이름이 겹칠 수 있어 비추천)</pre>
<p class="muted">모듈 파일은 "모듈이름.py"이고, 불러오는 파일과 <b>같은 폴더</b>에 있어야 해요. <code>from math import sqrt</code> 뒤에는 <code>math.sqrt</code>가 아니라 <code>sqrt</code>만 이름이 생겨요.</p>

<h3>표준 모듈 (math·random·calendar)</h3>
<pre class="out">import math, random, calendar
math.sqrt(16)                 # 4.0   (항상 실수)
math.floor(3.7); math.ceil(3.2)   # 3  4
random.randint(1, 6)          # 1~6 정수 (양 끝 포함!)
random.choice(["red", "green", "blue"])   # 리스트에서 하나
calendar.isleap(2024)         # True
calendar.monthrange(2023, 2)  # (그 달 1일의 요일, 날짜 수) → [1] 이 28
calendar.weekday(2024, 1, 1)  # 0 (월요일=0)
print(calendar.month(2020, 11))   # 달력 모양 문자열</pre>
<p class="muted">표준 모듈은 파이썬을 설치하면 함께 와서 <code>import</code>만 하면 돼요. 그 밖에 <code>time</code>, <code>turtle</code> 등이 있어요.</p>

<h3>외부 모듈 설치 (pip)</h3>
<pre class="out">pip install numpy          # 터미널에서 설치 (아나콘다는 conda install numpy)
import numpy as np         # 설치한 뒤 코드에서 불러오기 (관례적으로 np)</pre>
<p class="muted">외부 모듈은 전 세계 개발자가 만들어 공유한 것(github, pypi.org)이고, 설치되면 파이썬 폴더의 <code>site-packages</code> 아래에 저장돼요. 이 사이트에서는 numpy 등이 이미 준비되어 있어요.</p>

<h3>NumPy 배열 만들기·속성 (14강)</h3>
<pre class="out">import numpy as np
np.array([1, 2, 3, 4, 5])                    # 리스트 → 배열
np.array([1, 2, 3, 4], dtype="float32")      # 자료형을 직접 정하기
np.array([1, 2.0, 3])                        # 섞이면 알아서: [1. 2. 3.] float64
np.array([[1, 2, 3], [4, 5, 6]])             # 중첩 리스트 → 2차원

np.zeros((2, 3)); np.ones(4); np.full((2, 2), 7)   # 0 / 1 / 특정 값으로 채우기
np.arange(0, 20, 2)           # 0 2 4 ... 18   (끝값 제외, 간격 기준)
np.linspace(0, 1, 5)          # 0 .25 .5 .75 1 (끝값 포함, 개수 기준)
np.eye(3)                     # 3×3 단위행렬
np.random.random((3, 3))      # 0~1 난수 / np.random.randint(0, 10, (2, 2)) 정수 난수

a = np.array([[1, 2, 3], [4, 5, 6]])
a.ndim, a.shape, a.size, a.dtype    # 2  (2, 3)  6  자료형</pre>
<p class="muted">NumPy 배열은 <b>같은 자료형만</b> 담아요(동질성) → 메모리 절약, 연산 속도 향상. 자료형 서열: bool &lt; int &lt; float &lt; complex.</p>

<h3>NumPy 인덱싱·슬라이싱·합치기 (14강)</h3>
<pre class="out">x = np.arange(10)
x[2], x[-2]                   # 2  8        (음수는 뒤에서부터)
x[:5], x[5:], x[::2]          # 앞 5개 / 5번부터 / 2칸씩
x[[3, 7, 2]]                  # Fancy indexing: 여러 위치를 한 번에 → [3 7 2]

X = np.arange(12).reshape(3, 4)
X[0, 1]                       # 0행 1열 (콤마로 구분)
X[:2, :3]                     # 2행 3열 잘라내기
X[:, 1]                       # 1열 전체
X[[0, 2], [1, 3]]             # (0,1), (2,3) 짝 → [ 1 11]
rows = np.array([0, 2]); cols = np.array([1, 3])
X[rows[:, np.newaxis], cols]  # 모든 행×열 조합 → [[1 3] [9 11]]

y = x[1:4]; y[0] = 99         # 슬라이스는 뷰(view): x 도 바뀌어요!
y = x[1:4].copy()             # 원본을 지키려면 복사

np.arange(1, 10).reshape(3, 3)       # 1차원 → 3×3 (값은 그대로, 모양만)
np.array([1, 2, 3])[:, np.newaxis]   # 열 벡터 (3, 1)
np.concatenate([a, b]); np.vstack([a, b]); np.hstack([a, b])   # 합치기</pre>
<p class="muted">리스트 슬라이스는 복사본인데 <b>NumPy 슬라이스는 원본을 보는 뷰</b>예요. 바꾸면 원본도 바뀌니 조심하세요.</p>

<h3>NumPy 연산·집계·브로드캐스팅 (14강)</h3>
<pre class="out">x = np.array([1, 2, 3, 4])
x + 10, x * 2, x ** 2, x % 3, x / 2      # 모두 원소별 (배열↔숫자, 배열↔배열)
# 연산자 ↔ 함수: + add, - subtract, * multiply, / divide, // floor_divide, ** power, % mod

m = np.array([[1, 2], [3, 4]])
np.sum(m), np.sum(m, axis=0)    # 전체 합 / 열별 합 (axis=0), 행별은 axis=1
m.min(axis=0)                   # 열별 최솟값
# 집계: sum prod mean std var min max argmin argmax median percentile any all
# 결측값(NaN)이 있으면: np.nansum, np.nanmean, np.nanmax ... (nan- 버전)

a = np.array([0, 1, 2]); M = np.ones((3, 3))
a + M                           # a 가 3행으로 늘어나 더해짐 (broadcasting)
np.ones((3, 1)) + np.arange(3)  # 3×3 : 세로 × 가로가 만나면 표가 됨
np.arange(1, 4)[:, np.newaxis] * np.arange(1, 4)   # 곱셈표</pre>
<p class="muted"><b>Broadcasting 규칙</b>: ① 차원 수가 다르면 작은 쪽 앞에 크기 1 차원을 붙인다 ② 크기가 1인 차원은 상대에 맞게 복사해 늘린다 ③ 오른쪽 끝부터 비교해 같지도 1도 아닌 차원이 있으면 <code>ValueError</code>.</p>

<h3>NumPy 불리언 배열 (14강)</h3>
<pre class="out">x = np.array([1, 2, 3, 4, 5])
x &lt; 3                          # [ True  True False False False]  (불리언 배열)
x[x &lt; 3]                       # [1 2]   마스크로 값 꺼내기
(x &lt; 3).sum(), (x &lt; 3).mean()  # 2  0.4   True 의 개수 / 비율
x[(x &gt; 1) &amp; (x &lt; 5)]          # [2 3 4]  and/or 대신 &amp; | ~  (각 조건은 괄호로!)
x[x &lt; 3] = 0                   # 마스크로 값 바꾸기
np.where(x &gt; 3, 3, x)          # 조건이 참이면 3, 아니면 원래 값 (상한 씌우기)
np.any(x &gt; 4), np.all(x &gt; 0)   # 하나라도 / 모두</pre>
<p class="muted">비교: <code>==</code> equal, <code>!=</code> not_equal, <code>&lt;</code> less, <code>&lt;=</code> less_equal, <code>&gt;</code> greater, <code>&gt;=</code> greater_equal / 논리: <code>&amp;</code> and, <code>|</code> or, <code>^</code> xor, <code>~</code> not</p>
`),

  // ================= 데이터사이언스 =================
  n('ds-numpy', 'ds', 'NumPy 기초', `
<h3>기본 형태</h3><pre class="out">import numpy as np
a = np.array([1, 2, 3]); m = np.array([[1, 2], [3, 4]])
a.shape, a.ndim, a.size, m.shape        # (3,) 1 3 (2, 2)
a * 2, a + a, a ** 2, a &gt; 1             # 원소별 연산 (브로드캐스팅)
m @ m, m.T                              # 행렬곱, 전치
np.zeros((2, 3)), np.ones(3), np.arange(5), np.linspace(0, 1, 5)
m.reshape(1, -1)                        # -1: 나머지는 알아서
m.sum(), m.mean(axis=0), m.mean(axis=1) # axis=0 열별, axis=1 행별
m.max(), m.argmax(), np.argmax(m, axis=1)
a[a &gt; 1]                                # 조건 인덱싱
np.round(x, 2).tolist()                 # 소수 반올림 → 파이썬 리스트
np.linalg.norm(a), np.linalg.lstsq(A, y, rcond=None)
rng = np.random.default_rng(0); rng.integers(0, 5, size=3)</pre>
<p class="muted">axis=0은 "행들을 가로질러 모은다 → 열별 결과", axis=1은 "행마다 하나씩"이에요.</p>

<h3>배열 만들기·모양 바꾸기</h3>
<pre class="out">import numpy as np
a = np.array([[1, 2, 3], [4, 5, 6]])
a.ravel(); a.flatten()      # 1차원으로 펴기  [1 2 3 4 5 6]  (ravel 은 가능하면 같은 메모리를 봄)
a.reshape(3, 2); a.reshape(-1, 2)   # -1 은 "나머지는 알아서"
a.T                         # 전치 (행↔열)
np.zeros((2, 2)); np.ones(3); np.eye(3); np.full((2, 2), 7)
np.arange(0, 10, 3)         # [0 3 6 9]
np.linspace(0, 1, 5)        # [0. .25 .5 .75 1.]  양 끝 포함 5개</pre>

<h3>합치기·쪼개기</h3>
<pre class="out">x, y = np.array([1, 2]), np.array([3, 4])
np.concatenate([x, y])      # [1 2 3 4]
np.vstack([x, y])           # [[1 2],[3 4]]   세로로 쌓기
np.hstack([x, y])           # [1 2 3 4]      가로로 붙이기
np.stack([x, y], axis=1)    # [[1 3],[2 4]]  새 축을 만들어 쌓기
np.split(np.arange(6), 3)   # [array([0,1]), array([2,3]), array([4,5])]</pre>

<h3>계산·누적·비교</h3>
<pre class="out">v = np.array([3, -1, 2])
np.abs(v); np.sqrt([4, 9]); np.exp(0); np.log(1)
np.cumsum(v); np.cumprod(v)          # [3 2 4]  [3 -3 -6]
np.dot(np.array([1, 2]), np.array([3, 4]))   # 11  (내적, 행렬곱은 a @ b)
np.maximum(v, 0)                     # [3 0 2]  원소끼리 큰 값 (ReLU 가 이 모양)
np.minimum(v, 0)                     # [0 -1 0]
np.clip(v, 0, 2)                     # [2 0 2]  범위 밖은 끝값으로
np.cov(x, y); np.corrcoef(x, y)      # 공분산 행렬 / 상관계수 행렬
np.percentile([1, 2, 3, 4], 50)      # 2.5</pre>

<h3>정렬·검색·조건</h3>
<pre class="out">v = np.array([3, 1, 2])
np.sort(v)                  # [1 2 3]
np.argsort(v)               # [1 2 0]  "정렬했을 때의 원래 위치"
v.argmin(); v.argmax()      # 1 0
np.where(v &gt; 1, "big", "small")   # ['big' 'small' 'big']   조건 ? 참 : 거짓
np.where(v &gt; 1)             # (array([0, 2]),)  조건이 참인 위치
np.select([v &lt; 2, v &lt; 3], ["a", "b"], default="c")   # 조건을 차례로 확인하는 다중 분기
np.unique([2, 1, 2], return_counts=True)   # (array([1,2]), array([1,2]))</pre>

<h3>결측·난수</h3>
<pre class="out">z = np.array([1.0, np.nan, 3.0])
np.isnan(z)                 # [False True False]
np.nanmean(z)               # 2.0  (NaN 을 빼고 평균)
np.nan_to_num(z, nan=0)     # [1. 0. 3.]
rng = np.random.default_rng(0)       # 요즘 권장 방식 (재현 가능한 난수 생성기)
rng.normal(0, 1, 3); rng.integers(0, 10, 3); rng.choice([1, 2, 3], 2)
np.random.seed(0); np.random.randn(2)   # 옛 방식 (표준정규분포)</pre>
`),
  n('ds-files', 'ds', '파일 불러오기 한눈에', `
<p>파일을 받으면 <b>① 메모장으로 앞부분 보기 → ② 알맞게 읽기 → ③ 점검하기</b> 순서로 해요.</p>
<h3>파일 모양마다 읽는 법</h3>
<table class="t"><thead><tr><th>파일을 열어 보니</th><th>코드</th></tr></thead><tbody>
<tr><td>쉼표로 나뉨</td><td><code>pd.read_csv("a.csv")</code></td></tr>
<tr><td>세미콜론 <code>;</code></td><td><code>pd.read_csv("a.csv", sep=";")</code></td></tr>
<tr><td><code>#</code> 이나 <code>|</code> (txt 도 같아요)</td><td><code>pd.read_csv("a.txt", sep="#")</code></td></tr>
<tr><td>탭으로 나뉨</td><td><code>pd.read_csv("a.txt", sep="\\t")</code></td></tr>
<tr><td><code>[{...}, {...}]</code></td><td><code>pd.read_json("a.json")</code></td></tr>
<tr><td>엑셀</td><td><code>pd.read_excel("a.xlsx", sheet_name="Sheet1")</code></td></tr>
</tbody></table>
<h3>자주 쓰는 옵션</h3>
<ul>
<li><code>parse_dates=["날짜"]</code> 읽으면서 날짜로 바꾸기</li>
<li><code>usecols=["a", "b"]</code> 필요한 열만, <code>nrows=100</code> 앞의 100줄만</li>
<li><code>encoding="cp949"</code> 한글이 깨지거나 UnicodeDecodeError 가 날 때</li>
<li><code>dtype={"code": str}</code> 번호 앞의 0이 사라질 때</li>
<li><code>na_values=["-", "없음"]</code> 이 글자들을 빈 값으로</li>
</ul>
<h3>읽은 다음 점검</h3>
<pre class="out">df.shape                 # 열이 1개면 구분자가 다른 것
df.head()
df.dtypes                # 숫자가 글자로 들어오지 않았나
df.isna().sum()          # 빈 값
df.duplicated().sum()    # 똑같은 줄
df.describe()            # 0이나 999처럼 이상한 최솟값·최댓값</pre>
<h3>파일을 못 찾는다고 할 때</h3>
<p><code>FileNotFoundError</code> 는 파일이 <b>코드와 다른 폴더</b>에 있다는 뜻이에요. 같은 폴더로 옮기거나 경로까지 적어요. 윈도우에서는 <code>r"C:\\data\\a.csv"</code> 처럼 앞에 <code>r</code> 을 붙여요.</p>`),
  n('ds-pandas-intro', 'ds', 'pandas 첫걸음 (SQL 과 나란히)', `
<p>SQL 을 알면 pandas 의 절반은 이미 아는 거예요. 하는 일은 같고 <b>적는 순서</b>가 달라요. SQL 은 한 문장, pandas 는 한 단계씩 이어 써요.</p>
<h3>SQL 과 pandas 짝 맞추기</h3>
<table class="t"><thead><tr><th>SQL</th><th>pandas</th></tr></thead><tbody>
<tr><td><code>SELECT a, b</code></td><td><code>df[["a", "b"]]</code></td></tr>
<tr><td><code>WHERE a &gt; 3 AND b = 'x'</code></td><td><code>df[(df["a"] &gt; 3) &amp; (df["b"] == "x")]</code></td></tr>
<tr><td><code>IN</code> / <code>NOT IN</code></td><td><code>df["a"].isin([..])</code> / <code>~df["a"].isin([..])</code></td></tr>
<tr><td><code>IS NULL</code></td><td><code>df["a"].isna()</code></td></tr>
<tr><td><code>COALESCE(a, 0)</code></td><td><code>df["a"].fillna(0)</code></td></tr>
<tr><td><code>CASE WHEN</code></td><td><code>np.where(조건, 참, 거짓)</code></td></tr>
<tr><td><code>ORDER BY a DESC LIMIT 5</code></td><td><code>df.sort_values("a", ascending=False).head(5)</code></td></tr>
<tr><td><code>GROUP BY</code> + <code>SUM</code></td><td><code>df.groupby("a")["b"].sum().reset_index()</code></td></tr>
<tr><td><code>HAVING</code></td><td>요약표에 조건을 한 번 더</td></tr>
<tr><td><code>LEFT JOIN</code></td><td><code>a.merge(b, on="key", how="left")</code></td></tr>
<tr><td><code>UNION ALL</code></td><td><code>pd.concat([a, b], ignore_index=True)</code></td></tr>
<tr><td><code>SUM() OVER (PARTITION BY a)</code></td><td><code>df.groupby("a")["b"].transform("sum")</code></td></tr>
<tr><td><code>LAG(b)</code></td><td><code>df.groupby("a")["b"].shift(1)</code></td></tr>
</tbody></table>
<h3>여러 요약을 한 번에</h3>
<pre class="out">df.groupby("store").agg(
    orders=("order_id", "count"),     # 새 이름=("열", "계산")
    sales=("amount", "sum"),
    people=("cust_id", "nunique"),    # 서로 다른 개수
).reset_index()</pre>
<h3>엑셀 파일 읽고 쓰기</h3>
<p class="muted">"실전 데이터 ①" 단원에서 진짜 엑셀 파일로 연습할 수 있어요. 내 컴퓨터에서는 <code>pip install openpyxl</code> 이 필요할 수 있어요.</p>
<pre class="out">df = pd.read_excel("매출.xlsx")                       # 첫 번째 시트
df = pd.read_excel("매출.xlsx", sheet_name="3월", skiprows=2)
all_sheets = pd.read_excel("매출.xlsx", sheet_name=None)  # 모든 시트 {이름: 표}
df = pd.concat([t.assign(시트=name) for name, t in all_sheets.items()], ignore_index=True)
df.to_excel("결과.xlsx", index=False)                 # index=False 를 빼면 번호 열이 생겨요
pd.read_csv("파일.csv", encoding="cp949")             # 한글이 깨지면</pre>
<h3>SQL 과 다른 점</h3>
<ul>
<li>같다는 <code>==</code>, 그리고는 <code>&amp;</code>, 또는은 <code>|</code>. 조건마다 괄호를 써요.</li>
<li><code>groupby</code> 는 <b>빈 값 그룹을 버려요</b>. 남기려면 <code>dropna=False</code></li>
<li><code>!=</code> 조건에 <b>빈 값이 들어가요</b>. SQL 에서는 빠져요.</li>
<li><code>merge</code> 의 기본값은 inner. <code>how</code> 를 늘 적으세요.</li>
<li>결과를 변수에 담지 않으면 바뀌지 않아요: <code>df["a"] = df["a"].fillna(0)</code></li>
</ul>`),
  n('ds-pandas', 'ds', 'pandas 기초', `
<h3>기본 형태</h3><pre class="out">import pandas as pd
df.head(), df.shape, df.dtypes, df.describe()
df["col"], df[["a", "b"]]                  # 열 선택
df[df["price"] &gt; 100]                      # 행 거르기
df[(df.a &gt; 1) &amp; (df.b == "x")]             # 여러 조건은 &amp; | 와 괄호
df.sort_values("price", ascending=False)
df["new"] = df["a"] * 2                    # 열 추가
df.groupby("city")["amount"].sum().reset_index()
df.groupby("c").agg(total=("a", "sum"), n=("a", "count"))
df.merge(other, on="id", how="left")       # 조인
df["x"].value_counts(), df["x"].nunique()
df.isna().sum(), df.dropna(), df.fillna(0)
df["d"].mean(), .median(), .std()
df.nlargest(5, "price"), df.rename(columns={"a": "b"})
df.apply(lambda r: r.a + r.b, axis=1)
pd.cut(df.age, bins=[0, 20, 60, 100], labels=["Y", "M", "S"])</pre>

<h3>만들기·읽기·살펴보기</h3>
<pre class="out">import pandas as pd
df = pd.DataFrame({"name": ["a", "b", "c"], "score": [90, 80, 70]})
s = pd.Series([1, 2, 3], index=["x", "y", "z"])
df = pd.read_csv("file.csv")
df.head(2); df.tail(2)      # 앞 / 뒤 몇 행
df.info()                   # 열별 타입·결측 개수 요약
df.describe(); df.shape; df.dtypes; df.columns</pre>

<h3>선택 (loc / iloc / query)</h3>
<pre class="out">df.loc[0, "score"]              # 라벨(이름)로: 행 라벨 0, 열 "score"
df.loc[df.score &gt;= 80, ["name"]]  # 조건 + 열 선택
df.iloc[0, 1]; df.iloc[:2, :]   # 위치(번호)로
df.query("score &gt;= 80 and name != 'a'")   # 조건을 문자열로
df[df["name"].isin(["a", "b"])]
df[df.score.between(75, 85)]    # 범위 (양 끝 포함)</pre>

<h3>결측치·중복·형 변환</h3>
<pre class="out">df.isna() / df.isnull()         # 결측 여부 (True/False 표)
df.notna()                      # 결측이 아닌가
df["score"].fillna(0); df.dropna()
df.drop_duplicates(subset=["name"])      # 중복 행 제거
df["score"].astype(float)       # 열의 자료형 바꾸기
df2 = df.copy()                 # 복사본 (원본을 안 건드리려고)
df.assign(pass_=df.score &gt;= 75) # 새 열을 추가한 "새" 데이터프레임 (체이닝에 편함)
df["g"] = df["score"].apply(lambda v: "A" if v &gt;= 85 else "B")
df["g"].map({"A": 1, "B": 0}); df.map(str)   # 값 하나씩 변환 (map 은 Series 용, 표 전체는 DataFrame.map — 옛 버전 이름은 applymap)</pre>

<h3>정렬·순위·누적</h3>
<pre class="out">df.sort_values("score", ascending=False)
df.sort_index()                 # 행 라벨 순으로
df["score"].rank(ascending=False)    # 순위 (동점은 평균 순위)
df["score"].cumsum()            # 누적합
df["score"].diff()              # 바로 앞 행과의 차이
df["score"].shift(1)            # 한 칸 밀기 (전날 값 보기)
df["score"].rolling(2).mean()   # 이동평균 (창 크기 2)
df["score"].quantile(0.5)       # 분위수 (중앙값)
df["score"].idxmax(); df["score"].idxmin()   # 최댓값/최솟값의 "라벨"
df.nlargest(2, "score"); df.nsmallest(1, "score")</pre>

<h3>그룹·표 모양 바꾸기·합치기</h3>
<pre class="out">df.groupby("g")["score"].agg(["mean", "max"])
df.groupby("g")["score"].transform("mean")    # 그룹 평균을 "원래 행 수 그대로" 붙임
pd.pivot_table(df, index="g", values="score", aggfunc="mean")
df.pivot(index="id", columns="subject", values="score")    # 긴 표 → 넓은 표
df.melt(id_vars="name", var_name="subject", value_name="score")   # 넓은 표 → 긴 표
pd.crosstab(df.g, df.name)      # 빈도표
pd.concat([df1, df2], axis=0)   # 위아래로 (axis=1 은 옆으로)
pd.merge(a, b, on="id", how="left")</pre>

<h3>범주화·날짜·문자열·더미</h3>
<pre class="out">pd.cut(df.score, [0, 60, 80, 100], labels=["하", "중", "상"])   # 구간 직접 지정
pd.qcut(df.score, 4)            # 분위수로 같은 개수씩
df["d"] = pd.to_datetime(df["d"])
df["d"].dt.year; df["d"].dt.month; df["d"].dt.day_name()
df["name"].str.contains("a"); df["name"].str.replace("a", "A"); df["name"].str.split("-", expand=True)
pd.get_dummies(df["g"])         # 원-핫 인코딩 (범주 → 0/1 열)
df["score"].clip(0, 100)        # 범위 밖은 끝값으로</pre>
`),
  n('ds-stats-py', 'ds', '통계 계산 (파이썬)', `
<pre class="out">import numpy as np
x = np.array([2, 4, 4, 4, 5, 5, 7, 9])
x.mean(), np.median(x)
x.std(), x.std(ddof=1)        # 모집단 / 표본(n-1) 표준편차
x.var(ddof=1)
np.percentile(x, [25, 75])    # 사분위수
z = (x - x.mean()) / x.std()  # z-점수(표준화)
np.corrcoef(x, y)[0, 1]       # 상관계수
se = x.std(ddof=1) / np.sqrt(len(x))     # 표준오차</pre>
<ul><li>표본이 작거나 모분산을 모르면 신뢰구간에 <b>t 분포</b>를 써요: 평균 ± t임계값 × 표준오차.</li><li>상관계수 r은 −1~1, r²는 설명되는 변동의 비율이에요.</li></ul>`),
  n('ds-ml-intro', 'ds', '머신러닝 첫걸음 (scikit-learn 입문)', `
<p>머신러닝은 <b>지난 기록에서 규칙을 찾아 모르는 값을 맞히는 일</b>이에요. 아래 다섯 단계만 외우면 어떤 모델이든 쓸 수 있어요.</p>
<h3>다섯 단계</h3>
<pre class="out">X = df[["hours", "absences"]]     # 1. 단서 (대괄호 두 겹)
y = df["score"]                   #    맞힐 답 (한 겹)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=0)   # 2. 학습용·시험용 나누기
model = LinearRegression()        # 3. 모델 만들기
model.fit(X_train, y_train)       # 4. 배우게 하기
pred = model.predict(X_test)      # 5. 맞히기
mean_absolute_error(y_test, pred) #    채점은 시험용으로</pre>
<h3>회귀와 분류</h3>
<table class="t"><thead><tr><th></th><th>회귀</th><th>분류</th></tr></thead><tbody>
<tr><td>맞힐 답</td><td>숫자 (점수, 가격)</td><td>종류 (합격/불합격)</td></tr>
<tr><td>기본 모델</td><td><code>LinearRegression</code></td><td><code>LogisticRegression</code></td></tr>
<tr><td>채점</td><td>MAE: 평균 몇이나 틀렸나 (작을수록 좋음)</td><td>정확도: 맞힌 비율 (클수록 좋음)</td></tr>
</tbody></table>
<h3>자주 나는 오류</h3>
<table class="t"><thead><tr><th>오류 글</th><th>뜻</th></tr></thead><tbody>
<tr><td><code>Expected 2D array, got 1D array</code></td><td>X 에 대괄호를 한 겹만 썼어요 → <code>df[["hours"]]</code></td></tr>
<tr><td><code>This ... instance is not fitted yet</code></td><td><code>fit</code> 을 하기 전에 <code>predict</code> 했어요</td></tr>
<tr><td><code>Input X contains NaN</code></td><td>빈 값이 있어요. 채우거나 빼야 해요</td></tr>
<tr><td><code>could not convert string to float</code></td><td>단서에 글자 열이 있어요. 숫자로 바꿔야 해요</td></tr>
</tbody></table>`),
  n('ds-models', 'ds', '모델 도감 (무엇을 언제 쓰나)', `
<p>쓰는 법은 모두 <code>모델 = 이름()</code> → <code>fit</code> → <code>predict</code> 로 같아요. 달라지는 건 <b>생각하는 방식</b>과 <b>어울리는 상황</b>이에요.</p>
<h3>모델 한눈에 보기</h3>
<table class="t"><thead><tr><th>모델</th><th>생각하는 방식</th><th>좋은 점</th><th>조심할 점</th><th>단위 맞추기</th></tr></thead><tbody>
<tr><td>선형 회귀</td><td>단서마다 점수를 매겨 더하기</td><td>설명이 쉬움</td><td>구부러진 관계를 못 봄</td><td>릿지면 필요</td></tr>
<tr><td>로지스틱 회귀</td><td>더한 점수를 확률로</td><td>설명 + 확률</td><td>선 하나로만 가름</td><td>하는 게 좋음</td></tr>
<tr><td>KNN</td><td>비슷한 k개에게 묻기</td><td>모양을 안 가림</td><td>데이터가 많으면 느림</td><td><b>필수</b></td></tr>
<tr><td>결정 트리</td><td>스무고개</td><td>규칙이 보임</td><td>잘 외워 버림</td><td>필요 없음</td></tr>
<tr><td>랜덤 포레스트</td><td>여러 트리의 다수결</td><td>손질이 적고 안정적</td><td>규칙을 읽기 어려움</td><td>필요 없음</td></tr>
<tr><td>부스팅</td><td>앞에서 틀린 만큼 고치기</td><td>표 데이터에서 점수가 높음</td><td>오래 배우면 외움</td><td>필요 없음</td></tr>
<tr><td>나이브 베이즈</td><td>단어가 나온 비율 비교</td><td>글 분류가 빠름</td><td>확률 숫자는 믿기 어려움</td><td>필요 없음</td></tr>
<tr><td>SVM</td><td>가장 넓은 길로 가르기</td><td>복잡한 경계, 적은 데이터</td><td>많으면 아주 느림</td><td><b>필수</b></td></tr>
<tr><td>K-평균</td><td>가까운 것끼리 묶기</td><td>답이 없어도 됨</td><td>k 와 뜻은 사람이 정함</td><td><b>필수</b></td></tr>
</tbody></table>
<h3>고르는 순서</h3>
<ol>
<li><b>답(y)이 있나?</b> 없으면 K-평균으로 묶기</li>
<li><b>숫자면</b> 선형 회귀, <b>종류면</b> 로지스틱 회귀로 기준 점수 만들기</li>
<li>랜덤 포레스트나 부스팅으로 얼마나 나아지는지 보기</li>
<li>교차검증으로 비교하고, <b>차이가 작으면 단순한 모델</b>을 고르기</li>
</ol>
<h3>이름 규칙</h3>
<pre class="out">RandomForestClassifier   # Classifier = 종류 맞히기
RandomForestRegressor    # Regressor  = 숫자 맞히기</pre>`),
  n('ds-ml', 'ds', '머신러닝 개념과 scikit-learn', `
<h3>기본 흐름</h3>
<pre class="out">from sklearn.model_selection import train_test_split
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)
from sklearn.linear_model import LinearRegression, LogisticRegression
model = LogisticRegression()    # ① 모델 만들기
model.fit(X_tr, y_tr)           # ② 학습
pred = model.predict(X_te)      # ③ 예측
model.score(X_te, y_te)         # 정확도(분류) / R²(회귀)</pre>

<h3>데이터 나누기·전처리</h3>
<pre class="out">from sklearn.model_selection import train_test_split
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)

from sklearn.preprocessing import StandardScaler, MinMaxScaler
sc = StandardScaler()                 # (x - 평균) / 표준편차
X_tr_s = sc.fit_transform(X_tr)       # 훈련 데이터로 "기준을 배우고(fit)" 바로 변환
X_te_s = sc.transform(X_te)           # 시험 데이터는 같은 기준으로 변환만! (fit 다시 금지)
MinMaxScaler().fit_transform(X)       # 0~1 범위로</pre>

<h3>분류 모델</h3>
<pre class="out">from sklearn.neighbors import KNeighborsClassifier
knn = KNeighborsClassifier(n_neighbors=3).fit(X_tr, y_tr)   # 가까운 3개의 다수결
pred = knn.predict(X_te)
proba = knn.predict_proba(X_te)       # 클래스별 확률 (각 행의 합 = 1)</pre>

<h3>그 밖의 모델 (같은 fit / predict 모양)</h3>
<pre class="out">from sklearn.svm import SVC
from sklearn.linear_model import Ridge, Lasso
SVC(kernel="rbf", C=1.0).fit(X_tr, y_tr)   # 서포트 벡터 머신: 두 클래스 사이의 "여백(margin)"이 가장 넓은 경계
Ridge(alpha=1.0).fit(X_tr, y_tr)           # 회귀 + L2 규제 (계수를 작게 눌러 과적합을 줄임)
Lasso(alpha=0.1).fit(X_tr, y_tr)           # 회귀 + L1 규제 (쓸모없는 계수를 0으로 만듦)</pre>

<h3>핵심 개념</h3>
<ul>
<li><b>과소적합</b>: 학습 점수도 낮음 / <b>과대적합</b>: 학습은 높고 검증이 낮음 → 규제(릿지 L2, 라쏘 L1), 단순한 모델, 더 많은 데이터</li>
<li><b>교차검증</b>: 데이터를 k개로 나눠 돌아가며 평가 <code>cross_val_score(model, X, y, cv=5)</code></li>
<li><b>그리드 서치</b>: 하이퍼파라미터 조합을 모두 시도 <code>GridSearchCV</code></li>
<li><b>분류 지표</b>: 정확도, 정밀도(P) = TP/(TP+FP), 재현율(R) = TP/(TP+FN), F1 = 2PR/(P+R), ROC-AUC</li>
<li><b>회귀 지표</b>: MSE, MAE, RMSE, R²</li>
<li><b>표준화</b>: (x − 평균) / 표준편차 — 거리·경사하강법 기반 모델 전에 꼭</li>
</ul>

<h3>분류 평가 지표</h3>
<pre class="out">from sklearn.metrics import accuracy_score, confusion_matrix, precision_score, recall_score, f1_score
accuracy_score(y_te, pred)            # 맞춘 비율
confusion_matrix(y_te, pred)          # [[TN, FP], [FN, TP]]  (행=실제, 열=예측)
precision_score(y_te, pred)           # TP / (TP + FP)  "양성이라 한 것 중 진짜 양성"
recall_score(y_te, pred)              # TP / (TP + FN)  "진짜 양성 중 찾아낸 비율"
f1_score(y_te, pred)                  # 정밀도와 재현율의 조화평균</pre>

<h3>회귀 평가 지표</h3>
<pre class="out">from sklearn.metrics import mean_squared_error, r2_score
mean_squared_error(y_te, pred)        # 오차 제곱의 평균 (루트를 씌우면 RMSE)
r2_score(y_te, pred)                  # 결정계수 R²  (1에 가까울수록 좋음)</pre>

<h3>알고리즘 한눈에</h3>
<ul>
<li><b>KNN</b>: 가까운 k개 이웃의 다수결 · <b>SVM</b>: 마진이 가장 큰 경계 · <b>나이브 베이즈</b>: 사전확률 × 우도</li>
<li><b>결정 트리</b>: 지니 불순도 1−Σp² 또는 엔트로피 −Σp·log₂p가 가장 줄어드는 분할을 반복 · <b>랜덤 포레스트</b>: 부트스트랩 + 무작위 특성 트리들의 투표(배깅) · <b>부스팅</b>: 틀린 샘플에 가중치를 주며 순서대로 보완</li>
<li><b>K-평균</b>: 중심 배정 ↔ 중심 갱신 반복 (inertia, 실루엣 점수로 k 선택) · <b>계층적 군집</b>, <b>DBSCAN</b>(밀도 기반)</li>
<li><b>PCA</b>: 공분산 행렬의 고유벡터 방향(분산이 큰 축)으로 투영해 차원 축소 (설명된 분산 비율)</li>
<li><b>추천</b>: 코사인 유사도 = a·b / (|a||b|), 사용자 기반 협업 필터링은 비슷한 사람의 평점을 유사도로 가중 평균</li>
</ul>
<pre class="out">from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.metrics import silhouette_score, accuracy_score
KMeans(n_clusters=3, n_init=10, random_state=0).fit_predict(X)
PCA(n_components=2).fit(X).explained_variance_ratio_</pre>
`),
  n('ds-dl-intro', 'ds', '딥러닝 첫걸음 (Keras·PyTorch 입문)', `
<p>뉴런 하나는 <code>단서 × 가중치 + 편향</code>, 곧 직선 모델이에요. 그 사이에 <b>꺾어 주는 함수(relu)</b>를 넣고 여러 겹 쌓은 것이 딥러닝이에요.</p>
<h3>꼭 알아둘 말</h3>
<table class="t"><thead><tr><th>말</th><th>뜻</th></tr></thead><tbody>
<tr><td>가중치·편향</td><td>모델이 배우는 숫자</td></tr>
<tr><td>손실(loss)</td><td>얼마나 틀렸나. 작을수록 좋아요</td></tr>
<tr><td>에폭(epoch)</td><td>학습용 데이터를 처음부터 끝까지 한 번 본 것</td></tr>
<tr><td>학습률(lr)</td><td>가중치를 한 번에 얼마나 고칠까</td></tr>
<tr><td>숨은 층</td><td>입력과 답 사이의 뉴런들</td></tr>
</tbody></table>
<h3>Keras 네 단계</h3>
<pre class="out">model = keras.Sequential([
    keras.Input(shape=(2,)),                      # 단서 개수
    keras.layers.Dense(16, activation="relu"),    # 숨은 층
    keras.layers.Dense(1, activation="sigmoid"),  # 예/아니오면 sigmoid, 숫자면 빼기
])
model.compile(optimizer="adam", loss="binary_crossentropy")   # 숫자면 loss="mse"
model.fit(X_train, y_train, epochs=60, verbose=0)
prob = model.predict(X_test, verbose=0)</pre>
<h3>PyTorch 학습 루프</h3>
<pre class="out">model = nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 1))
loss_fn = nn.BCEWithLogitsLoss()                  # 숫자면 nn.MSELoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.05)
for epoch in range(200):
    loss = loss_fn(model(X_train), y_train)       # 맞히고 틀린 만큼 재기
    optimizer.zero_grad()                         # 지우고
    loss.backward()                               # 구하고
    optimizer.step()                              # 고치기</pre>
<h3>잘 안 될 때</h3>
<table class="t"><thead><tr><th>증상</th><th>먼저 볼 것</th></tr></thead><tbody>
<tr><td>손실이 안 줄어요</td><td>단서의 크기를 맞췄나, 학습률이 너무 크거나 작지 않나</td></tr>
<tr><td>손실이 <code>nan</code></td><td>빈 값이 있나, 학습률이 너무 크지 않나</td></tr>
<tr><td>손실이 이상한데 오류는 없어요</td><td>PyTorch 에서 <code>y</code> 를 <code>view(-1, 1)</code> 로 세웠나</td></tr>
<tr><td>학습용만 잘 맞혀요</td><td>외우는 중이에요. <code>EarlyStopping</code>, 더 작은 모델</td></tr>
</tbody></table>`),
  n('ds-dl', 'ds', '딥러닝 개념 정리', `
<h3>뉴런과 층</h3>
<pre class="out">z = x @ W + b          # 선형 결합 (Dense 층)
a = relu(z)            # 활성화: relu = max(0,z), sigmoid = 1/(1+e^-z), tanh
softmax(z) = e^z / Σ e^z       # 다중 분류 출력 (합이 1)</pre>
<h3>학습</h3>
<ul>
<li>손실: 회귀 MSE, 이진 분류 로그 손실(크로스 엔트로피), 다중 분류 소프트맥스 + 크로스 엔트로피 (로짓에 대한 기울기 = p − 정답 원-핫)</li>
<li>경사하강법: <code>w ← w − lr × 기울기</code>. 모멘텀·Adam은 이전 기울기를 활용해 보폭을 조절</li>
<li>역전파: 연쇄 법칙으로 출력 쪽에서 입력 쪽으로 기울기를 전달. 덧셈은 그대로, 곱셈은 상대 값을 곱해서</li>
<li>미니배치, 에폭, 학습률 감쇠, 드롭아웃, 배치 정규화</li>
</ul>
<h3>대표 네트워크</h3>
<ul>
<li><b>CNN</b>: 합성곱(필터를 밀며 곱해 더함)+풀링. 출력 크기 = (n + 2·pad − k)//stride + 1. 파라미터 = 출력채널 × (입력채널·k·k + 1)</li>
<li><b>RNN</b>: 순서가 있는 데이터. <code>h = tanh(x·Wx + h·Wh + b)</code> 를 시간 순서로 반복</li>
<li><b>어텐션/트랜스포머</b>: <code>softmax(Q·Kᵀ/√d)·V</code>, 위치 인코딩(sin/cos)으로 순서 정보 추가</li>
</ul>`),
  n('ds-dl-frameworks', 'ds', 'TensorFlow·PyTorch 대응표', `
<p class="muted">DL ③·④ 단원에서는 원리를 넘파이로 직접 만들고, PyTorch·TensorFlow 실전 단원에서 오른쪽 문법을 그대로 써 봐요.</p>
<table class="t"><thead><tr><th>개념</th><th>이 사이트(NumPy)</th><th>TensorFlow / Keras</th><th>PyTorch</th></tr></thead><tbody>
<tr><td>텐서 만들기</td><td><code>np.array(...)</code></td><td><code>tf.constant(...)</code></td><td><code>torch.tensor(...)</code></td></tr>
<tr><td>모양</td><td><code>a.shape</code></td><td><code>t.shape</code></td><td><code>t.shape</code></td></tr>
<tr><td>모양 바꾸기</td><td><code>a.reshape(3, -1)</code></td><td><code>tf.reshape(t, (3, -1))</code></td><td><code>t.view(3, -1)</code></td></tr>
<tr><td>행렬곱</td><td><code>a @ b</code></td><td><code>tf.matmul(a, b)</code></td><td><code>a @ b</code></td></tr>
<tr><td>평균(축)</td><td><code>a.mean(axis=0)</code></td><td><code>tf.reduce_mean(t, axis=0)</code></td><td><code>t.mean(dim=0)</code></td></tr>
<tr><td>완전연결 층</td><td><code>Dense</code> 클래스</td><td><code>layers.Dense(10, activation="relu")</code></td><td><code>nn.Linear(n_in, n_out)</code></td></tr>
<tr><td>모델 쌓기</td><td><code>Sequential</code> 클래스</td><td><code>keras.Sequential([...])</code></td><td><code>nn.Sequential(...)</code></td></tr>
<tr><td>학습</td><td>직접 만든 루프</td><td><code>model.compile(...)</code>, <code>model.fit(X, y, epochs=5)</code></td><td>for 루프 직접 작성</td></tr>
<tr><td>자동 미분</td><td><code>Value.backward()</code></td><td><code>tf.GradientTape()</code></td><td><code>loss.backward()</code></td></tr>
<tr><td>배치 로더</td><td><code>BatchLoader</code></td><td><code>tf.data.Dataset.batch(32)</code></td><td><code>DataLoader(ds, batch_size=32)</code></td></tr>
</tbody></table>
<h3>PyTorch 학습 루프 모양</h3>
<pre class="out">for epoch in range(epochs):
    for xb, yb in loader:
        optimizer.zero_grad()      # 기울기 비우기
        loss = loss_fn(model(xb), yb)
        loss.backward()            # 역전파
        optimizer.step()           # 파라미터 갱신</pre>
<h3>Keras 모양</h3>
<pre class="out">model = keras.Sequential([layers.Dense(16, activation="relu"), layers.Dense(1)])
model.compile(optimizer="adam", loss="mse")
model.fit(X, y, epochs=10, batch_size=32)</pre>`),

  n('ds-numpy-work', 'ds', 'NumPy 실무 손풀기', `
<h3>조건으로 값 바꾸기</h3>
<pre class="out">np.where(a >= 60, "합격", "불합격")     # CASE WHEN
np.where(a > 10)[0]                      # 조건에 맞는 위치
np.select([a >= 90, a >= 80], ["A", "B"], default="C")
np.clip(a, 1, 5)                         # 범위 밖 값 자르기
np.isnan(a); np.nanmean(a)               # 빈 값 찾기 / 빼고 평균
np.isin(a, [1, 5])                       # SQL 의 IN
(a > 30) &amp; (b >= 3)                      # 조건마다 괄호, and 대신 &amp;</pre>
<h3>정렬·고유값·누적</h3>
<pre class="out">np.sort(a)[::-1]                         # 큰 순
order = np.argsort(a)[::-1]; names[order] # 다른 배열을 같은 순서로
values, counts = np.unique(a, return_counts=True)   # GROUP BY COUNT
a.cumsum(); np.diff(a)                   # 누적 / 앞 값과의 차이
np.percentile(a, [25, 50, 75])
np.digitize(a, [20, 30, 40]); np.bincount(번호, weights=값)</pre>
<h3>난수와 시뮬레이션</h3>
<pre class="out">rng = np.random.default_rng(42)          # 시드를 정하면 항상 같은 결과
rng.integers(1, 7, size=10); rng.normal(평균, 표준편차, size=100)
rng.choice(a, size=5, replace=False)     # 겹치지 않게 뽑기
rng.permutation(n)                       # 섞은 번호 (학습·시험 나누기)</pre>`),
  n('ds-pandas-work', 'ds', 'pandas 실무 손풀기', `
<h3>조회와 이어 쓰기</h3>
<pre class="out">df.query("age >= 30 and plan == @p")     # @ 는 바깥 변수
(df.assign(total=lambda d: d["a"] * d["b"])
   .groupby("plan", as_index=False)
   .agg(n=("id", "count"), avg=("total", "mean"))
   .query("n >= 25")                     # HAVING
   .sort_values("avg", ascending=False))
df.loc[조건, "열"] = 값                   # 조건에 맞는 칸만 고치기</pre>
<h3>순위·이전 값·누적 (윈도우 함수)</h3>
<table class="t"><thead><tr><th>SQL</th><th>pandas</th></tr></thead><tbody>
<tr><td>LAG(x)</td><td><code>g["x"].shift()</code></td></tr>
<tr><td>RANK()</td><td><code>g["x"].rank(method="min", ascending=False)</code></td></tr>
<tr><td>ROW_NUMBER()</td><td><code>g.cumcount() + 1</code></td></tr>
<tr><td>SUM(x) OVER (ORDER BY …)</td><td><code>g["x"].cumsum()</code></td></tr>
<tr><td>AVG(x) OVER (PARTITION BY …)</td><td><code>g["x"].transform("mean")</code></td></tr>
</tbody></table>
<p class="muted"><code>g = df.sort_values("날짜").groupby("고객")</code>. 정렬을 먼저 해야 해요.</p>
<h3>시계열</h3>
<pre class="out">s = df.set_index("date")["sales"]
s.resample("MS").sum()                   # 월별 합계
s.rolling(7).mean()                      # 7일 이동평균
s.reindex(pd.date_range("2024-01-01", "2024-01-31"))   # 빠진 날 드러내기
s.shift(12)                              # 월별 표에서 전년 같은 달</pre>
<h3>모양 바꾸기·검수</h3>
<pre class="out">df.pivot_table(index="a", columns="b", values="v", aggfunc="sum", margins=True)
df.melt(id_vars="a", var_name="b", value_name="v")     # 넓은 표 → 긴 표
pd.cut(x, [0, 30, 50]); pd.qcut(x, 4)    # 경계로 나누기 / 인원으로 나누기
a.merge(b, on="id", validate="many_to_one")            # 중복이면 바로 오류
pd.read_csv(path, chunksize=100000)      # 큰 파일을 나눠 읽기</pre>`),
  n('ds-sklearn-work', 'ds', 'scikit-learn 평가·운영', `
<h3>분류 평가</h3>
<pre class="out">confusion_matrix(y, pred)                # 행 = 정답, 열 = 예측
precision = 이탈이라 한 사람 중 진짜 비율
recall    = 진짜 이탈 중 잡아낸 비율
roc_auc_score(y, prob); average_precision_score(y, prob)   # 확률을 넣기
pred = (prob >= 0.3).astype(int)         # 기준점은 비용을 보고 정하기</pre>
<h3>검증을 나누는 방법</h3>
<pre class="out">보통 분류        StratifiedKFold (비율 유지)
시간이 있으면    TimeSeriesSplit (과거로 미래 맞히기)
한 고객이 여러 행 GroupKFold (같은 고객이 양쪽에 안 들어가게)</pre>
<h3>누수 막기와 저장</h3>
<pre class="out">model = make_pipeline(SimpleImputer(), StandardScaler(), LogisticRegression())
cross_validate(model, X, y, cv=5, scoring=["roc_auc", "recall"])
joblib.dump(model, "model.joblib")       # 전처리까지 통째로 저장
joblib.load("model.joblib").predict(new)</pre>`),
  n('ds-torch', 'ds', 'PyTorch 손풀기', `
<p class="muted">문제를 풀 때는 브라우저 안의 <b>연습용 엔진</b>이 실행해요. 자주 쓰는 문법은 진짜와 같지만 모든 기능이 있지는 않아요. 진짜로 돌려 보려면 Google Colab 에 코드를 그대로 붙여 넣으면 돼요.</p>
<h3>텐서와 자동 미분</h3>
<pre class="out">x = torch.tensor([[1., 2.]]); x.shape; x.float(); x.view(-1, 1)
x.mean(dim=0)                            # axis 대신 dim
w = torch.tensor(0.0, requires_grad=True)
loss.backward(); w.grad                  # 기울기 (안 지우면 계속 더해져요)</pre>
<h3>학습 루프 (통째로 외우기)</h3>
<pre class="out">model = nn.Sequential(nn.Linear(4, 16), nn.ReLU(), nn.Linear(16, 1))
loss_fn = nn.BCEWithLogitsLoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.01)
loader = DataLoader(TensorDataset(X, y), batch_size=32, shuffle=True)
for epoch in range(20):
    model.train()
    for xb, yb in loader:
        loss = loss_fn(model(xb), yb)    # 예측 → 손실
        optimizer.zero_grad()            # 기울기 지우기
        loss.backward()                  # 기울기 계산
        optimizer.step()                 # 갱신
model.eval()
with torch.no_grad():
    prob = torch.sigmoid(model(X_test))</pre>
<h3>손실 함수와 정답 모양</h3>
<table class="t"><thead><tr><th>문제</th><th>마지막 층</th><th>손실</th><th>정답</th></tr></thead><tbody>
<tr><td>숫자 예측</td><td><code>Linear(.., 1)</code></td><td><code>MSELoss</code></td><td>float, (n, 1)</td></tr>
<tr><td>예/아니오</td><td><code>Linear(.., 1)</code></td><td><code>BCEWithLogitsLoss</code></td><td>float, (n, 1)</td></tr>
<tr><td>종류 k개</td><td><code>Linear(.., k)</code></td><td><code>CrossEntropyLoss</code></td><td>long, (n,)</td></tr>
</tbody></table>`),
  n('ds-tf', 'ds', 'TensorFlow·Keras 손풀기', `
<p class="muted">문제를 풀 때는 브라우저 안의 <b>연습용 엔진</b>이 실행해요. 자주 쓰는 문법은 진짜와 같지만 모든 기능이 있지는 않아요. 진짜로 돌려 보려면 Google Colab 에 코드를 그대로 붙여 넣으면 돼요.</p>
<h3>텐서와 GradientTape</h3>
<pre class="out">t = tf.constant([[1., 2.]]); tf.cast(t, tf.float32); tf.reduce_mean(t, axis=0)
w = tf.Variable(0.0)
with tf.GradientTape() as tape:
    loss = tf.reduce_mean((w * x - y) ** 2)
w.assign_sub(0.1 * tape.gradient(loss, w))</pre>
<h3>Keras 기본형 (통째로 외우기)</h3>
<pre class="out">model = keras.Sequential([
    keras.Input(shape=(4,)),
    keras.layers.Dense(16, activation="relu"),
    keras.layers.Dense(1, activation="sigmoid")])
model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
stop = keras.callbacks.EarlyStopping(patience=5, restore_best_weights=True)
h = model.fit(X, y, validation_split=0.2, epochs=100, callbacks=[stop], verbose=0)
model.evaluate(X_test, y_test); model.predict(X_new)</pre>
<h3>마지막 층과 손실</h3>
<table class="t"><thead><tr><th>문제</th><th>마지막 층</th><th>loss</th></tr></thead><tbody>
<tr><td>숫자 예측</td><td><code>Dense(1)</code></td><td><code>"mse"</code></td></tr>
<tr><td>예/아니오</td><td><code>Dense(1, activation="sigmoid")</code></td><td><code>"binary_crossentropy"</code></td></tr>
<tr><td>종류 k개</td><td><code>Dense(k, activation="softmax")</code></td><td><code>"sparse_categorical_crossentropy"</code></td></tr>
</tbody></table>`),

  // ================= R =================
  n('r-basics', 'r', 'R 기초 문법', `
<pre class="out">x &lt;- 10; name &lt;- "Kim"; ok &lt;- TRUE     # 대입은 &lt;-
x %% 3; x %/% 3; 2^10                  # 나머지, 몫, 거듭제곱 (%% 와 %/% 주의)
print(x); cat("x는", x, "\\n")          # cat은 줄바꿈을 직접 넣어야 해요
paste("a", 1, sep = "-"); paste0("a", 1)
if (x &gt; 5) { ... } else if (x == 5) { ... } else { ... }
for (i in 1:3) { ... }                 # 1:0 은 c(1, 0) 이라 조심 → seq_len(n)
while (n &gt; 0) { n &lt;- n - 1 }
next; break                            # continue/break
f &lt;- function(a, b = 2) { a + b }      # 마지막 식이 반환값 (return은 선택)
sapply(1:3, function(i) i^2)           # 반복 적용</pre>
<ul><li>R의 인덱스는 <b>1부터</b> 시작해요.</li><li>숫자 하나도 길이 1 벡터예요.</li><li><code>stop("메시지")</code>로 오류를, <code>tryCatch(식, error = function(e) 값)</code>으로 오류를 잡아요.</li></ul>`),
  n('r-vector', 'r', '벡터·리스트·문자열', `
<h3>기본 형태</h3><pre class="out">v &lt;- c(3, 1, 2); length(v); v[2]; v[-1]; v[v &gt; 1]; v[c(TRUE, FALSE, TRUE)]
1:5; seq(0, 1, by = 0.25); rep(c("a","b"), times = 2); rev(v); sort(v)
sum(v); mean(v); median(v); sd(v); round(x, 2); which(v &gt; 1); which.max(v)
names(v) &lt;- c("a","b","c"); v["a"]
v %in% c(1, 2)               # 포함 여부
ifelse(v &gt; 1, "큼", "작음")   # 벡터 전체에 조건 적용

l &lt;- list(a = 1, b = "x"); l$a; l[["b"]]; names(l)
toupper(s); nchar(s); substr(s, 1, 3); strsplit(s, " ")[[1]]
gsub("a", "b", s); sub("a", "b", s); grepl("a", s); trimws(s)
sprintf("%.2f", 3.14159)

m &lt;- matrix(1:6, nrow = 2); m %*% t(m); apply(m, 1, sum)
Map(function(a, b) a + b, 1:3, 4:6); Filter(function(x) x &gt; 1, v); Reduce(\`+\`, 1:4)</pre>

<h3>수치·누적·집합</h3>
<pre class="out">min(x); max(x); range(x)       # 최소·최대·(최소, 최대)
abs(-3); exp(1); log(8, base = 2)
cumsum(1:4); prod(1:5)         # 1 3 6 10 / 120
floor(2.7); ceiling(2.1)       # 2 3
choose(5, 2); factorial(5)     # 10 120   (조합 / 팩토리얼)
unique(c(1, 2, 2)); duplicated(c(1, 2, 2))   # 1 2 / FALSE FALSE TRUE
table(c("a", "b", "a"))        # 빈도표: a=2 b=1
tabulate(c(1, 2, 2))           # 1 2   (정수의 개수)
which.min(c(3, 1, 2))          # 2   (최솟값의 위치)
append(1:3, 99, after = 1)     # 1 99 2 3
tail(1:5, 2)                   # 4 5</pre>

<h3>검사 함수</h3>
<pre class="out">any(x &gt; 3); all(x &gt; 0)
is.null(NULL); is.numeric(3); is.character("a"); is.function(sum); is.na(NA)
identical(c(1, 2), c(1, 2))    # TRUE   (완전히 같은가)
all.equal(0.1 + 0.2, 0.3)      # TRUE   (부동소수점 오차를 무시하고 비교)
inherits(obj, "myclass")       # 클래스 상속 관계 확인
exists("x")                    # 변수가 있나?</pre>

<h3>형 변환·문자열</h3>
<pre class="out">as.character(12); as.integer("7"); as.numeric("3.5")
as.Date("2024-03-01")          # 날짜 (+30 하면 30일 뒤)
format(3.1, nsmall = 2)           # "3.10"
format(Sys.Date(), "%Y/%m/%d")
format(1234567, big.mark = ",")   # "1,234,567"
sprintf("%05.1f", 3.14159)        # "003.1"
tolower("AB"); toupper("ab")
substring("abcdef", 1:3, 3:5)     # "abc" "bcd" "cde"
startsWith("hello", "he"); endsWith("hello", "lo")   # TRUE TRUE
regmatches("a12b3", gregexpr("[0-9]+", "a12b3"))[[1]]   # "12" "3"  (패턴에 맞는 부분 꺼내기)
strtoi("101", base = 2)           # 5
Sys.time()                        # 현재 시각</pre>

<h3>문자열·변환 보충</h3>
<pre class="out">strrep("ab", 3)                    # "ababab"  (문자열 반복)
formatC(3.14159, digits = 2, format = "f")   # "3.14"
formatC(7, width = 3, flag = "0")  # "007"
chartr("abc", "xyz", "aabbcc")     # "xxyyzz"  (글자 하나씩 바꾸기: a→x, b→y, c→z)
weekdays(as.Date("2024-03-01"))    # "금요일"  (사용 환경의 언어로 나와요)
as.list(1:3); as.vector(m)         # 벡터→리스트 / 행렬→벡터
as.data.frame(m)                   # 행렬 → 데이터프레임
rownames(df); rownames(df) &lt;- c("a", "b")   # 행 이름 읽기/바꾸기
is.list(x); is.factor(x); is.logical(x)    # 타입 검사
nlevels(factor(c("a", "b", "a")))  # 2  (범주 개수)
capture.output(print(1:3))         # 출력된 글자를 문자열로 붙잡기
suppressWarnings(as.numeric("a"))  # 경고 메시지를 안 보이게 (NA 는 그대로)
ave(c(1, 2, 3, 4), c("a", "a", "b", "b"))   # 1.5 1.5 3.5 3.5  (그룹 평균을 원래 길이로 붙임)
Find(function(v) v &gt; 2, 1:5)       # 3 (조건에 맞는 첫 원소)</pre>

<h3>리스트·apply 계열·분기·반복</h3>
<pre class="out">unlist(list(a = 1, b = 2))              # 이름 있는 벡터 c(a=1, b=2) ("납작하게 펴기")
unname(c(a = 1, b = 2))                 # 이름 떼기  1 2
setNames(1:2, c("x", "y"))              # 이름 붙이기
lapply(1:3, function(i) i^2)            # 항상 리스트로
vapply(1:3, function(i) i^2, numeric(1))   # 결과 타입을 못박음 (더 안전한 sapply)
mapply(function(a, b) a + b, 1:3, 4:6)  # 여러 벡터를 짝지어 5 7 9
do.call(rbind, list(1:2, 3:4))          # 리스트의 원소들을 인수로 풀어 함수 호출
Reduce(\`+\`, 1:4, accumulate = TRUE)     # 1 3 6 10
Find(function(v) v &gt; 2, 1:5)            # 3  (조건 맞는 첫 원소)
Position(function(v) v &gt; 2, 1:5)        # 3  (그 위치)
Negate(is.na)                           # 조건을 뒤집은 함수
switch("b", a = "A", b = "B", "기타")    # "B" (마지막은 기본값)
seq_along(c("a", "b")); seq_len(0)      # 1 2 / integer(0)  (빈 경우에도 안전한 반복용)
repeat { i <- i + 1; if (i &gt; 3) break }  # 무한 반복 + break</pre>
`),
  n('r-df', 'r', '데이터프레임 (base R)', `
<h3>기본 형태</h3><pre class="out">df &lt;- data.frame(name = c("a","b"), score = c(80, 90))
nrow(df); ncol(df); names(df); str(df); summary(df); head(df)
df$score; df[["score"]]; df[df$score &gt; 85, ]; df[order(-df$score), ]
subset(df, score &gt; 85, select = c(name, score))
df$grade &lt;- ifelse(df$score &gt;= 90, "A", "B")           # 열 추가
aggregate(score ~ grade, data = df, FUN = mean)       # 집단별 계산
tapply(df$score, df$grade, mean)
merge(df1, df2, by = "id")                            # 조인
colSums(is.na(df)); na.omit(df); df[, !(names(df) %in% c("x"))]
factor(x, levels = c(1, 2), labels = c("Male", "Female"))   # 범주형(첫 레벨 = 기준)
cut(x, breaks = c(0, 8, 12, 18), labels = c("Y", "M", "S"))
set.seed(1); sample(nrow(df), 3)                      # 재현 가능한 표본</pre>

<h3>행렬·데이터프레임 보충</h3>
<pre class="out">m <- matrix(1:6, nrow = 2)
dim(m); nrow(m); ncol(m); t(m)          # 모양 / 행 수 / 열 수 / 전치
cbind(1:2, 3:4); rbind(1:2, 3:4)        # 열로 붙이기 / 행으로 붙이기
rowSums(m); colMeans(m); rowMeans(m)
diag(2); solve(matrix(c(2, 0, 0, 2), 2))   # 단위행렬 / 역행렬
outer(1:3, 1:3)                         # 곱셈표 (외적)
with(df, mean(score))                   # df$ 를 반복해서 안 쓰게 해 줌
within(df, { double <- score * 2 })     # 새 열을 만들며 df 를 돌려줌</pre>
`),
  n('r-dplyr', 'r', 'dplyr·tidyr·stringr·lubridate', `
<h3>기본 형태</h3><pre class="out">library(dplyr)
df %&gt;% filter(score &gt; 80) %&gt;% select(name, score) %&gt;% arrange(desc(score))
df %&gt;% mutate(pass = score &gt;= 60)
df %&gt;% group_by(class) %&gt;% summarise(avg = mean(score), n = n())
df %&gt;% count(class, sort = TRUE)
left_join(a, b, by = "id"); inner_join(a, b, by = "id")
df %&gt;% distinct(city); df %&gt;% slice_max(score, n = 3)
df %&gt;% mutate(rank = row_number(desc(score)), prev = lag(score))

library(tidyr)
pivot_longer(df, cols = c(math, eng), names_to = "subject", values_to = "score")
pivot_wider(long, names_from = subject, values_from = score)
drop_na(df); replace_na(df, list(x = 0)); separate(df, col, into = c("a","b"), sep = "-")

library(stringr)
str_detect(s, "ab"); str_sub(s, 1, 3); str_replace_all(s, "a", "b"); str_count(s, "a")
library(lubridate)
ymd("2024-03-01"); year(d); month(d); wday(d); d2 - d1</pre>

<h3>dplyr: 행·열 다루기</h3>
<pre class="out">library(dplyr)
df %&gt;% rename(점수 = score)              # 열 이름 바꾸기 (새이름 = 옛이름)
df %&gt;% relocate(score, .before = name)   # 열 위치 옮기기
df %&gt;% distinct(dept)                    # 중복 제거
df %&gt;% slice_head(n = 3); slice_max(df, score, n = 2)   # 앞 3행 / 값이 큰 상위 2행
df %&gt;% mutate(g = case_when(score &gt;= 90 ~ "A", score &gt;= 80 ~ "B", TRUE ~ "C"))   # 위에서부터 첫 참
df %&gt;% filter(between(score, 70, 90))   # 범위 (양 끝 포함)
df %&gt;% mutate(across(c(a, b), ~ .x * 2)) # 여러 열에 같은 계산
df %&gt;% mutate(r = dense_rank(desc(score)), r2 = min_rank(desc(score)))   # 동점 순위 방식 차이</pre>

<h3>집계·그룹</h3>
<pre class="out">df %&gt;% group_by(dept) %&gt;% summarize(n = n(), kinds = n_distinct(job), avg = mean(pay))
# summarize == summarise (같은 함수)
df %&gt;% group_by(dept) %&gt;% mutate(share = pay / sum(pay)) %&gt;% ungroup()   # 그룹 풀기 (이후 계산이 그룹 단위로 되는 걸 방지)
df %&gt;% count(dept, sort = TRUE)           # group_by + n() 한 번에</pre>

<h3>합치기 (조인·붙이기)</h3>
<pre class="out">left_join(a, b, by = "id"); inner_join(a, b, by = "id"); full_join(a, b, by = "id")
semi_join(a, b, by = "id")   # b 에 짝이 "있는" a 의 행만 (열은 a 것만)
anti_join(a, b, by = "id")   # b 에 짝이 "없는" a 의 행만
bind_rows(df1, df2)          # 위아래로 (열 이름 기준)
bind_cols(df1, df3)          # 옆으로</pre>

<h3>tidyr · stringr · lubridate 보충</h3>
<pre class="out">library(tidyr); library(stringr); library(lubridate)
unite(df, "full", first, last, sep = " ")        # 열 합치기
separate(df, full, into = c("first", "last"), sep = " ")
pivot_longer(df, cols = c(a, b), names_to = "k", values_to = "v")   # 넓은 → 긴
pivot_wider(df, names_from = k, values_from = v)                    # 긴 → 넓은
drop_na(df); replace_na(df, list(score = 0))
str_length("hello"); str_to_upper("a"); str_split("a-b-c", "-")[[1]]; str_c("a", "b", sep = "-")
str_detect("apple", "pp"); str_replace("aaa", "a", "b"); str_sub("abcdef", 2, 4)   # TRUE "baa" "bcd"
ymd("2024-03-01"); mdy("03/01/2024"); today(); year(today())
difftime(ymd("2024-12-25"), ymd("2024-01-01"), units = "days")   # 359 days</pre>
`),
  n('r-oop-err', 'r', 'R의 클래스·오류 처리·환경', `
<h3>S3 (가장 흔한 방식)</h3>
<pre class="out">dog &lt;- structure(list(name = "Rex"), class = "dog")
speak &lt;- function(x) UseMethod("speak")      # 일반 함수
speak.dog &lt;- function(x) "멍멍"                # 메서드: 함수이름.클래스
print.dog &lt;- function(x, ...) cat("Dog:", x$name, "\\n")
# 상속: class = c("student", "person") + NextMethod()</pre>

<h3>S3 메서드 이름 규칙</h3>
<pre class="out">speak &lt;- function(x, ...) UseMethod("speak")     # 일반 함수
speak.cat &lt;- function(x, ...) cat("야옹\n")      # "일반함수.클래스" 이름이 메서드
speak.default &lt;- function(x, ...) cat("...\n")   # 맞는 클래스가 없을 때
print.person &lt;- function(x, ...) cat("사람:", x$name, "\n")   # print(obj) 가 자동으로 이걸 부름
class(obj) &lt;- c("student", "person")             # 앞에 있는 클래스부터 찾음(상속)</pre>

<h3>R5 (setRefClass)</h3>
<pre class="out">Counter &lt;- setRefClass("Counter", fields = list(count = "numeric"),
  methods = list(
    initialize = function(...) { count &lt;&lt;- 0; callSuper(...) },
    add = function(n = 1) { count &lt;&lt;- count + n; invisible(.self) }))
k &lt;- Counter$new(); k$add(); k$count   # 객체는 참조로 전달돼요</pre>

<h3>오류 처리·클로저 (tryCatch · &lt;&lt;-)</h3>
<pre class="out">tryCatch({ stop("x") }, error = function(e) conditionMessage(e), finally = cat("끝\\n"))
tryCatch(as.numeric("a"), warning = function(w) -1)
make_counter &lt;- function() { c &lt;- 0; function() { c &lt;&lt;- c + 1; c } }   # &lt;&lt;- 는 바깥 변수 변경
e &lt;- new.env(); e$x &lt;- 1       # 환경은 참조로 전달</pre>

<h3>환경·S4 클래스 보충</h3>
<pre class="out">e <- new.env(); assign("k", 5, envir = e); get("k", envir = e); exists("k", envir = e)
local({ y <- 1; y + 1 })       # 이 안에서만 쓰는 임시 변수 공간
attr(x, "unit") <- "cm"        # 객체에 속성 붙이기
setClass("P", representation(name = "character"))      # S4 클래스 정의
setMethod("show", "P", function(object) cat(object@name, "\\n"))   # S4 메서드
Recall(n - 1)                  # 함수가 자기 자신을 부를 때 (재귀)</pre>
`),
  n('r-pkg-matrix-io', 'r', 'R 패키지·행렬·파일 입출력', `
<h3>패키지와 library</h3>
<pre class="out">install.packages("stringr")     # 한 번만 설치 (파이썬의 pip install)
library(stringr)                # 이 R 세션에서 불러오기 (이름만으로 함수 사용)
stringr::str_to_upper("abc")    # 패키지::함수 — 불러오지 않고 바로 사용
requireNamespace("dplyr", quietly = TRUE)   # 설치 여부 (TRUE/FALSE)
require("zzz", character.only = TRUE)       # 실패하면 오류 대신 FALSE</pre>
<h3>행렬 만들기·속성</h3>
<pre class="out">m &lt;- matrix(1:6, nrow = 2)                 # 열 방향으로 채움: [1 3 5; 2 4 6]
matrix(1:6, nrow = 2, byrow = TRUE)        # 행 방향으로 채움
dim(m); nrow(m); ncol(m); length(m)        # 모양·크기 (NumPy의 shape·size)
diag(3)                                    # 3×3 단위행렬
seq(0, 20, by = 5); seq(0, 1, length.out = 5); rep(c(1, 2), times = 2, each = 2)
dimnames(m) &lt;- list(c("a", "b"), c("x", "y", "z"))   # 행·열 이름
array(1:24, dim = c(2, 3, 4))              # 3차원 배열</pre>
<h3>행렬 인덱싱·합치기</h3>
<pre class="out">m[1, 2]; m[1, ]; m[, 2]            # 한 칸 / 1행 전체 / 2열 전체
m[1:2, 1:2, drop = FALSE]          # 부분 행렬 (행렬 모양 유지)
m[-1, -2]                          # 1행과 2열을 뺀 나머지
m[cbind(c(1, 2), c(3, 1))]         # (행, 열) 짝으로 여러 칸 한 번에
rbind(a, b); cbind(a, b)           # 행으로 쌓기 / 열로 붙이기
v[length(v) - 1]                   # 뒤에서 두 번째 (음수 인덱스는 "빼기"예요)</pre>
<h3>행렬 연산·집계</h3>
<pre class="out">v + 10; v * 2; v ^ 2; v %% 3      # 원소별 계산
colSums(m); rowMeans(m)           # 열별 합 / 행별 평균
apply(m, 1, max); apply(m, 2, sd) # 1=행마다, 2=열마다 함수 적용
sweep(m, 2, v, "+")               # 열마다 다른 값 더하기
outer(1:3, 1:3)                   # 모든 짝의 곱 (곱셈표)
mean(v, na.rm = TRUE); sd(v); var(v)   # 표본 표준편차·분산은 n-1로 나눠요
which.min(v); which.max(v)        # 위치는 1부터</pre>
<h3>행렬 조건·논리 인덱스</h3>
<pre class="out">v[v &gt; 3]                          # 조건에 맞는 것만
v[v &lt; 0] &lt;- 0                      # 조건에 맞는 자리에 값 넣기
v[v &gt;= 3 &amp; v &lt;= 8]                # 벡터의 '그리고'는 &amp; (&amp;&amp;는 값 하나용)
ifelse(v &gt; 8, 8, v)               # 원소마다 조건 따져 고르기 (np.where)
sum(v &gt; 3); mean(v &gt; 3); any(v &gt; 3); all(v &gt; 3)
which(rowMeans(m) &gt; mean(m))      # 조건에 맞는 번호</pre>
<h3>파일 입출력</h3>
<pre class="out">writeLines(c("a", "b"), "f.txt"); readLines("f.txt")   # 줄 단위
file.exists("f.txt")                                    # 없는 파일 확인
write.csv(df, "f.csv", row.names = FALSE); read.csv("f.csv")
read.csv(text = "name,score\na,80")                     # 글자를 CSV처럼 읽기
suppressWarnings(as.numeric("x"))                       # 숫자 변환 실패는 NA</pre>
`),
  n('ds-scipy-intro', 'ds', '통계 검정 첫걸음 (scipy)', `
<p>검정은 <b>"이 차이가 우연으로도 나올 만한가?"</b>를 확인하는 일이에요. 평균은 pandas 로 구하고, 우연인지는 scipy 로 확인해요.</p>
<h3>기본 순서</h3>
<pre class="out">from scipy import stats
a = df.loc[df["grp"] == "쿠폰", "after"]        # 1. 두 그룹으로 나누기
b = df.loc[df["grp"] == "없음", "after"]
print(a.mean(), b.mean())                      # 2. 평균부터 보기
r = stats.ttest_ind(a, b, equal_var=False)     # 3. 검정하기
r.pvalue                                       #    작을수록 우연으로 보기 어렵다
r.confidence_interval()                        # 4. 차이가 얼마나 되는지 범위로</pre>
<h3>어떤 검정을 고를까</h3>
<table class="t"><thead><tr><th>질문</th><th>보통 데이터</th><th>많이 치우친 데이터</th></tr></thead><tbody>
<tr><td>평균이 정해진 숫자와 다른가</td><td><code>ttest_1samp</code></td><td><code>wilcoxon</code> (값에서 기준을 뺀 뒤)</td></tr>
<tr><td>다른 사람들로 된 두 그룹</td><td><code>ttest_ind</code></td><td><code>mannwhitneyu</code></td></tr>
<tr><td>같은 사람의 전과 후</td><td><code>ttest_rel</code></td><td><code>wilcoxon</code></td></tr>
<tr><td>세 그룹 이상</td><td><code>f_oneway</code> → <code>tukey_hsd</code></td><td><code>kruskal</code></td></tr>
<tr><td>비율·종류 비교</td><td colspan="2"><code>chi2_contingency(pd.crosstab(..))</code></td></tr>
<tr><td>숫자 두 개의 관계</td><td><code>pearsonr</code></td><td><code>spearmanr</code></td></tr>
</tbody></table>
<h3>p값을 읽을 때 조심할 점</h3>
<ul>
<li>p값은 "효과가 없을 확률"이 <b>아니에요</b>. <b>효과가 없다고 칠 때</b> 이만한 차이가 우연히 나올 확률이에요.</li>
<li>p값이 크다고 "차이가 없다"가 증명된 건 아니에요. 사람이 적어서 못 본 것일 수 있어요.</li>
<li>p값이 작다고 "큰 차이"는 아니에요. 신뢰구간으로 크기를 꼭 함께 봐요.</li>
<li>여러 번 물으면 헛다리가 늘어요. <code>stats.false_discovery_control</code> 로 고쳐요.</li>
</ul>`),
  n('ds-stats-project', 'ds', '파이썬 통계 분석 흐름 (scipy)', `
<h3>분석 흐름 (질문 → 정제 → 검정 → 해석)</h3>
<pre class="out"># 1) 질문 정하기      예) 음주 여부에 따라 간 수치가 다를까?
# 2) 정제             결측·이상치 처리, 범주 이름표, 파생 열(BMI)
# 3) 기술통계         평균·표준편차·신뢰구간
# 4) 검정·모형        t-검정 / ANOVA / 상관 / 회귀
# 5) 해석             p값·효과 크기·R², 그리고 "상관 ≠ 인과"</pre>
<h3>기술통계·신뢰구간</h3>
<pre class="out">np.std(x, ddof=1)        # 표본 표준편차 (기본 ddof=0 은 모집단용!)
s.std()                  # 판다스는 기본이 n-1
se = np.std(x, ddof=1) / np.sqrt(len(x))     # 표준오차 (= stats.sem(x))
stats.t.ppf(0.975, n - 1)                    # 95% t 임계값
stats.t.interval(0.95, n - 1, loc=x.mean(), scale=stats.sem(x))   # 평균의 95% 신뢰구간</pre>
<h3>두 집단·세 집단 비교</h3>
<pre class="out">r = stats.ttest_ind(a, b)                    # Student (분산 같다고 봄)
r = stats.ttest_ind(a, b, equal_var=False)   # Welch (분산 달라도 OK) ← 보통 이걸로
r.statistic, r.pvalue, r.df, r.confidence_interval(0.95)
stats.ttest_1samp(x, 기준값)                  # 한 집단 vs 기준값
stats.f_oneway(g1, g2, g3).pvalue            # 일원 분산분석(ANOVA)
stats.tukey_hsd(g1, g2, g3)                  # 사후검정
# p &lt; 0.05 → "우연이라고 보기 어렵다". 효과 크기(Cohen d)도 같이 보기</pre>
<h3>상관·회귀</h3>
<pre class="out">stats.pearsonr(x, y).statistic, .pvalue      # 상관계수와 p값
df["a"].corr(df["b"]); df[cols].corr()       # 판다스 상관(행렬)
r = stats.linregress(x, y)                   # 단순회귀
r.slope, r.intercept, r.rvalue ** 2, r.pvalue
X = np.column_stack([np.ones(n), x1, x2])    # 다중회귀: 1로 된 열(절편) + 설명변수
b = np.linalg.lstsq(X, y, rcond=None)[0]     # 계수
e = y - X @ b                                # 잔차 (@ = 행렬곱)
# 범주는 더미변수: (df["gender"] == "Male").astype(float)</pre>
<h3>결과를 읽는 법</h3>
<pre class="out">p &lt; 0.05            우연일 가능성이 낮다 (정확히 0.05 는 유의하지 않음)
신뢰구간에 0 포함   두 집단 차이가 없다고 볼 수 있다
r (-1~1)             0.7 이상 강함, 0.4 이상 중간, 0.1 이상 약함
R²                   모형이 변동을 몇 % 설명하는가 (변수 추가하면 항상 커지니 수정 R²도 보기)
Cook 거리            큰 값 = 회귀선을 흔드는 영향점</pre>
`),
  n('ds-sql-py', 'ds', '파이썬에서 SQL 쓰기', `
<h3>조회와 저장</h3>
<pre class="out">import sqlite3
con = sqlite3.connect("회사.db")                    # 연습은 ":memory:"
df = pd.read_sql("SELECT * FROM orders", con)
pd.read_sql("... WHERE city = ?", con, params=(city,))   # 값은 ? 로 안전하게
df.to_sql("summary", con, index=False, if_exists="replace")</pre>
<h3>나눠 맡기기</h3>
<pre class="out">SQL     거르기·조인·집계  (큰 데이터를 줄여서 가져오기)
pandas  피벗·증감률·결측·그래프  (줄어든 표를 다듬기)
LEFT JOIN 후 개수는 COUNT(오른쪽열)   # COUNT(*) 는 없는 것도 1</pre>
`),
  n('ds-external', 'ds', 'JSON·HTML·로그 읽기', `
<h3>JSON</h3>
<pre class="out">data = json.loads(글자)                 # 글자 → 목록/사전
pd.json_normalize(data)                  # user.name 처럼 펼치기
pd.json_normalize(data, record_path="items", meta=["order_id"])</pre>
<h3>로그·날짜·HTML</h3>
<pre class="out">re.search(r"code=(\\d+)", s).group(1)     # 괄호 안만 꺼내기
datetime.strptime("2024-03-01", "%Y-%m-%d")   (끝 - 시작).days
Counter(목록).most_common(3)
soup = BeautifulSoup(html, "html.parser")
soup.select("li.item")   el.select_one(".name").text</pre>
`),
  n('ds-seaborn', 'ds', 'seaborn 과 EDA 순서', `
<h3>EDA 순서</h3>
<pre class="out">1) 크기·결측·중복   2) 기준선 (전체 비율·평균)
3) 하나씩 분포      4) 그룹별 비교 (인원 수도 같이!)
5) 가설 → 통계 검정</pre>
<h3>seaborn</h3>
<pre class="out">sns.countplot(data=df, x="plan", order=[...])     # 개수
sns.barplot(data=df, x="plan", y="churned", errorbar=None)   # 평균
sns.histplot(data=df, x="v", bins=range(0, 51, 10))
sns.boxplot(data=df, x="g", y="v")
hue="plan"                                        # 색으로 한 번 더 나누기
sns.heatmap(df[cols].corr().round(2), annot=True)</pre>
`),
  n('ds-statsmodels', 'ds', 'statsmodels 회귀와 A/B 테스트', `
<h3>회귀</h3>
<pre class="out">import statsmodels.formula.api as smf
m = smf.ols("y ~ x1 + C(그룹)", data=df).fit()
m.params  m.pvalues  m.conf_int()  m.rsquared_adj  m.aic  m.summary()
m = smf.logit("이탈 ~ x1 + x2", data=df).fit(disp=0)
np.exp(m.params)            # 오즈비: 1보다 크면 가능성 증가</pre>
<h3>A/B 테스트 순서</h3>
<pre class="out">실험 전: 필요한 인원 계산 (NormalIndPower)
실험 후: 1) 인원 비율 점검  2) 전환율  3) 검정  4) 신뢰구간  5) 결정
proportions_ztest([구매B, 구매A], [인원B, 인원A])
# 유의함 != 중요함. 차이의 크기와 범위를 같이 말하기
# 중간에 p값을 보다가 좋을 때 멈추면 안 돼요</pre>
`),
  n('ds-sklearn', 'ds', 'scikit-learn 실무 흐름', `
<h3>기본형 (통째로 익히기)</h3>
<pre class="out">X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y)
prep = ColumnTransformer([
    ("num", Pipeline([("fill", SimpleImputer(strategy="median")),
                      ("scale", StandardScaler())]), 숫자열),
    ("cat", OneHotEncoder(handle_unknown="ignore"), 글자열)])
model = Pipeline([("prep", prep), ("clf", LogisticRegression(max_iter=1000))])
model.fit(X_train, y_train)
proba = model.predict_proba(X_test)[:, 1]</pre>
<h3>평가·튜닝</h3>
<pre class="out">기준선         DummyClassifier 보다 나은가?
한쪽이 드물면  정확도 말고 recall / precision / roc_auc_score(y, proba)
비교           cross_val_score(model, X_train, y_train, cv=5, scoring="roc_auc")
튜닝           GridSearchCV(model, {"clf__C": [0.1, 1, 10]}, cv=5)
시험 데이터    맨 마지막에 한 번만</pre>
`),
  n('ds-reg', 'ds', '회귀분석 흐름 (statsmodels)', `
<h3>회귀분석 순서</h3>
<pre class="out">1) 그려 본다         산점도, 상관
2) 맞춘다            계수 = "다른 변수가 같을 때" 1 늘면 y 가 얼마
3) 믿을 만한지 본다  t, p, 신뢰구간 / 전체 F / R², 수정 R²
4) 진단한다          잔차 그림, 지렛값, Cook 거리
5) 고친다            휘었다 → 로그 변환      벌어진다 → 가중(WLS)
                     시간순 닮음 → 자기상관 처리   변수끼리 닮음 → VIF, 선택
6) 줄인다            부분 F-검정, AIC
7) 말한다            예측값과 예측구간</pre>
<h3>문법</h3>
<pre class="out">import statsmodels.formula.api as smf
m = smf.ols("y ~ x1 + C(그룹)", data=df).fit()
m.params  m.bse  m.pvalues  m.conf_int()  m.rsquared_adj
m.fittedvalues  m.resid            # 주의: m.ssr 은 잔차제곱합(SSE)
m.get_prediction(new).summary_frame()   # mean_ci_ 평균, obs_ci_ 한 건
i = m.get_influence()
i.hat_matrix_diag  i.resid_studentized_internal  i.cooks_distance[0]
big.compare_f_test(small)          # 부분 F
smf.wls(식, data=df, weights=1/x**2)    smf.logit(식, data=df)</pre>
`),
  n('r-reg', 'r', 'R 회귀분석 흐름 (lm·glm)', `
<h3>회귀분석 순서</h3>
<pre class="out">1) 그려 본다         산점도, 상관
2) 맞춘다            계수 = "다른 변수가 같을 때" 1 늘면 y 가 얼마
3) 믿을 만한지 본다  t, p, 신뢰구간 / 전체 F / R², 수정 R²
4) 진단한다          잔차 그림, 지렛값, Cook 거리
5) 고친다            휘었다 → 로그 변환      벌어진다 → 가중(WLS)
                     시간순 닮음 → 자기상관 처리   변수끼리 닮음 → VIF, 선택
6) 줄인다            부분 F-검정, AIC
7) 말한다            예측값과 예측구간</pre>
<h3>문법</h3>
<pre class="out">m &lt;- lm(y ~ x1 + 그룹, data = df);  summary(m)
coef(m)  confint(m)  fitted(m)  resid(m)
predict(m, new, interval = "confidence" / "prediction")
hatvalues(m)  rstandard(m)  cooks.distance(m)
anova(small, big)                  # 부분 F
lm(..., weights = 1/x^2)
step(m, direction = "backward", trace = 0)
glm(y ~ x, data = df, family = binomial);  exp(coef(m))</pre>
`),
  n('ds-merge', 'ds', 'pandas 합치기·피벗·기간 집계', `
<h3>합치기 (VLOOKUP / JOIN)</h3>
<pre class="out">a.merge(b, on="키", how="left")        # 왼쪽 행을 모두 남김
# how: inner(둘 다 있는 것) left right outer(전부)
a.merge(b, left_on="dept_code", right_on="code")
a.merge(b, on="키", how="left", indicator=True)   # _merge 열로 짝 없는 행 찾기
b.drop_duplicates(subset=["키"], keep="last")      # 키 중복이면 행이 불어남!
pd.concat([jan, feb], ignore_index=True)          # 아래로 이어 붙이기</pre>
<h3>집계·피벗</h3>
<pre class="out">g = df.groupby("key", as_index=False).agg(n=("id","count"), total=("amt","sum"))
df.pivot_table(index="월", columns="분류", values="금액", aggfunc="sum", fill_value=0)
pd.crosstab(df["city"], df["grade"])              # 개수만 세는 피벗
wide.melt(id_vars="name", var_name="subject", value_name="score")
df["date"].str[:7]                                # '2024-01' 월 만들기
s.diff()                                          # 전월 대비
df.groupby("c")["v"].rank(ascending=False, method="min")  # 그룹 안 순위</pre>
`),
  n('r-join', 'r', 'R 합치기·피벗 (dplyr·tidyr)', `
<h3>합치기</h3>
<pre class="out">left_join(a, b, by = "키")          inner_join / full_join
anti_join(a, b, by = "키")          # b 에 짝이 없는 a 의 행
left_join(a, b, by = c("왼쪽"="오른쪽"))
bind_rows(a, b)                     # 아래로 이어 붙이기
b %&gt;% group_by(키) %&gt;% slice_tail(n = 1)   # 중복 키는 마지막만</pre>
<h3>집계·피벗</h3>
<pre class="out">df %&gt;% group_by(k) %&gt;% summarise(total = sum(x), n = n())
count(df, a, b)
tidyr::pivot_wider(names_from = 분류, values_from = 금액, values_fill = 0)
tidyr::pivot_longer(cols = -name, names_to = "subject", values_to = "score")
substr(date, 1, 7)    lag(x)    min_rank(desc(x))</pre>
`),
  n('ds-text', 'ds', '파이썬 텍스트 분석', `
<h3>단어 나누고 세기</h3>
<pre class="out">clean = s.str.replace(r"[^가-힣a-zA-Z0-9 ]", "", regex=True)
words = clean.str.split().explode()           # 단어 한 개가 한 행
words = words[~words.isin(stopwords)]         # 불용어 제거
words.value_counts().head(10)</pre>
<h3>키워드·감성</h3>
<pre class="out">s.str.contains("환불|불량")                    # 들어 있나 (True/False)
np.select([조건1, 조건2], ["값1","값2"], default="기타")
tokens.apply(lambda ws: sum(w in pos for w in ws) - sum(w in neg for w in ws))</pre>
`),
  n('r-text', 'r', 'R 텍스트 분석·파일 읽기', `
<h3>텍스트</h3>
<pre class="out">clean &lt;- gsub("[^가-힣a-zA-Z0-9 ]", "", x)
words &lt;- unlist(strsplit(clean, " +"))
words &lt;- words[!(words %in% stop)]
count(data.frame(w = words), w) %&gt;% arrange(desc(n))
grepl("배송", x)          case_when(조건 ~ 값, TRUE ~ 기본값)</pre>
<h3>파일 읽기·저장</h3>
<pre class="out">read.csv(text = t)   read.csv("파일.csv", sep = ";", skip = 2)
header = FALSE, col.names = , colClasses = "character"
na.strings = c("-", "없음")
read.delim(...)      # 탭 구분
write.csv(df, "out.csv", row.names = FALSE, fileEncoding = "UTF-8")</pre>
`),
  n('ds-io-apply', 'ds', '파일 읽기·저장과 apply·lambda', `
<h3>불러오기·저장</h3>
<pre class="out">pd.read_csv("파일.csv")        # 연습에서는 io.StringIO(text)
sep=";"  header=None  names=[...]  skiprows=2
dtype={"code": str}       # 앞자리 0 지키기
na_values=["-","없음"]    thousands=","    usecols=[...]
df.to_csv("out.csv", index=False, encoding="utf-8-sig")  # 엑셀 한글</pre>
<h3>apply·lambda</h3>
<pre class="out">s.apply(lambda x: ...)          # 값 하나씩
s.map({"a": 1})                 # 사전으로 바꾸기
df.apply(함수, axis=1)          # 행 하나씩 (row["열"])
df.groupby("g")["v"].agg(lambda s: s.max() - s.min())
df.sort_values("g", key=lambda s: s.map(순서))
# 열끼리 바로 계산할 수 있으면 apply 보다 빠르고 간단해요</pre>
`),
  n('ds-viz', 'ds', '파이썬 시각화 (matplotlib)', `
<h3>어떤 그래프를 쓸까</h3>
<pre class="out">항목 비교         막대 bar / barh
시간 흐름         선 plot
두 숫자의 관계    산점도 scatter
값의 분포         히스토그램 hist, 상자그림 boxplot
전체 중 비율      원 pie (조각이 많으면 막대가 나아요)
표 전체 훑기      히트맵 imshow</pre>
<h3>문법</h3>
<pre class="out">import matplotlib.pyplot as plt
plt.bar(x, y); plt.barh(x, y); plt.plot(x, y, marker="o", label="올해")
plt.scatter(x, y); plt.hist(v, bins=[50,60,70]); plt.pie(v, labels=names, autopct="%.0f%%")
plt.boxplot([a, b], tick_labels=["A","B"])
plt.title("제목"); plt.xlabel("x"); plt.ylabel("y"); plt.legend()
plt.bar(x, b, bottom=a)                       # 누적
fig, ax = plt.subplots(1, 2); ax[0].bar(x, y); ax[0].set_title("왼쪽")
df.groupby("c")["v"].sum().plot(kind="bar")   # pandas 로 바로</pre>
`),
  n('r-viz', 'r', 'R 시각화 (ggplot2·기본 그래프)', `
<h3>ggplot2</h3>
<pre class="out">p &lt;- ggplot(df, aes(x = a, y = b)) + geom_col()     # 값 그대로
geom_bar()  개수 세기   geom_line()  geom_point()  geom_histogram(breaks=)
geom_boxplot()   geom_smooth(method = "lm", se = FALSE)
aes(color = g) / aes(fill = g)     geom_col(position = "dodge")
reorder(x, -y)      coord_flip()     facet_wrap(~ g)
labs(title = "", x = "", y = "")</pre>
<h3>기본 그래프</h3>
<pre class="out">barplot(x)   hist(x, breaks=)   plot(x, y, type="l")
pie(x, labels=)     boxplot(값 ~ 그룹, data = df)     main= xlab= ylab=</pre>
`),
  n('ds-pandas-clean', 'ds', 'pandas 데이터 정제·텍스트 정제', `
<h3>순서 잡기: 데이터 정제 한눈에</h3>
<pre class="out"># 1) 살펴보기   df.shape, df.head(), df.dtypes, df.isna().sum()
# 2) 글자 정리   공백·대소문자·표기 통일 (.str)
# 3) 결측 처리   fillna / dropna  (의미를 따져서!)
# 4) 형 변환     숫자·날짜로 바꾸기
# 5) 중복 제거   '정리를 끝낸 뒤에' drop_duplicates
# 6) 분석        groupby · agg · merge</pre>
<h3>살펴보기·고르기</h3>
<pre class="out">df.shape            # (행 수, 열 수)
df.head(3); df.dtypes; df.isna().sum()
df["col"].unique(); df["col"].value_counts()
df[["a", "b"]]                          # 열 여러 개는 이중 대괄호
df[df["x"] &gt;= 4]                        # 행 거르기
df[(df.a == 1) &amp; (df.b &lt;= 2)]           # 여러 조건: &amp; | 와 괄호
df[df["p"].isin(["a", "b"])]
np.where(조건, "참일때", "거짓일때")      # IF</pre>
<h3>결측치</h3>
<pre class="out">df["x"].isna(); df["x"].notna()         # == NaN 은 안 돼요
df["x"].fillna("미등록"); df["x"].fillna(df["x"].median())
df.dropna(subset=["x"])                 # 그 열이 빈 행만 버리기
df.dropna()                             # 어느 열이든 비면 버리기 (많이 줄어요)
(df.isna().mean() * 100).round(1)       # 열별 결측 비율(%)</pre>
<h3>중복·자료형·값 바꾸기</h3>
<pre class="out">df.drop_duplicates()                     # 모든 열이 같은 행
df.drop_duplicates(subset=["email"], keep="first")
pd.to_numeric(s, errors="coerce")        # 못 바꾸면 NaN
s.map({"a": "에이"}); s.replace({"서울시": "서울"})
df.rename(columns={"옛": "새"}); s.clip(lower=0, upper=100)
# IQR 이상치: Q1 - 1.5*IQR 보다 작거나 Q3 + 1.5*IQR 보다 큰 값</pre>
<h3>텍스트 정제: .str 메서드</h3>
<pre class="out">s.str.strip(); s.str.lower(); s.str.upper(); s.str.title()
s.str.len(); s.str.contains("추천", na=False)
s.str.replace(",", "", regex=False)      # 그냥 글자 바꾸기/지우기
s.str.split("@", expand=True)            # 열 여러 개로 나누기
s.str.split().str.len()                  # 단어 수
s.str[:4]                                # 앞 4글자 (슬라이싱)
# 빈 칸(NaN)이 있으면 먼저 fillna("") 로 채워 두면 안전</pre>
<h3>정규식 (regex=True)</h3>
<pre class="out">\\d  숫자 하나     \\D  숫자 아님     \\s  공백     \\S  공백 아님     \\w  글자·숫자·밑줄
+   1개 이상      *   0개 이상      ?   있어도 없어도    {3}  정확히 3개    |  또는
[가-힣]  한글 한 글자      [^\\w\\s]  글자·공백이 아닌 것(특수문자)
( )  묶어서 꺼내기          \\1 \\2  묶은 덩어리 다시 쓰기

s.str.replace(r"\\s+", " ", regex=True)                       # 공백 정리
s.str.replace(r"\\D", "", regex=True)                         # 숫자만
s.str.replace(r"(\\d{3})(\\d{4})(\\d{4})", r"\\1-\\2-\\3", regex=True)
s.str.findall(r"#(\\w+)")                 # 해시태그 목록 (리스트)
s.str.extract(r"(\\d+)일")                # 첫 번째 괄호 부분만 꺼내기
s.str.contains("고장|불량")              # 둘 중 하나</pre>
<h3>날짜·시간</h3>
<pre class="out">d = pd.to_datetime(s)                    # 글자 → 날짜
d.dt.year; d.dt.month; d.dt.hour; d.dt.day_name()
d.dt.strftime("%Y-%m-%d")                # 날짜 → 원하는 모양의 글자
pd.to_datetime("20230105", format="%Y%m%d")
(pd.Timestamp("2023-12-31") - d).dt.days # 일수 차이
pd.cut(hour, bins=[0, 6, 12, 18, 24], labels=[...], right=False)</pre>
<h3>프로젝트 흐름 (고객 명단 정리)</h3>
<pre class="out">df["name"]  = df["name"].str.strip().str.title()
df["email"] = df["email"].str.strip().str.lower()
df["city"]  = df["city"].str.strip().replace({"서울시": "서울"})
df["amount"] = pd.to_numeric(df["amount"].str.replace(",", "", regex=False))
df = df.drop_duplicates(subset=["email"])   # 정리 후에! 정리 전엔 같은 사람이 안 잡혀요
df.groupby("city")["amount"].agg(n="count", avg="mean")</pre>
`),
  n('r-clean-project', 'r', 'R 데이터 정제와 프로젝트 흐름', `
<h3>문자열 정리</h3>
<pre class="out">trimws(x); gsub("\\s+", "", x)      # 앞뒤 공백 / 모든 공백 지우기
as.numeric(gsub(",", "", "1,234"))  # 천 단위 쉼표 제거 후 숫자로
as.integer(sub("^X", "", "X2015"))  # read.csv가 붙인 X 떼기 → 2015
formatC(7, width = 3, flag = "0", format = "d")   # "007"
grepl("강남", x, fixed = TRUE); sapply(strsplit(x, " "), function(p) p[2])</pre>
<h3>결측·중복·이상치</h3>
<pre class="out">sum(is.na(v)); colSums(is.na(df))     # 결측 개수
v[is.na(v)] &lt;- 0                        # 결측 채우기 (의미를 따져서!)
df[complete.cases(df), ]               # 결측 있는 행 지우기
df[!duplicated(df), ]                  # 중복 행 지우기
q &lt;- quantile(v, c(0.25, 0.75)); q[1] - 1.5 * (q[2] - q[1])   # IQR 울타리</pre>
<h3>날짜 다루기</h3>
<pre class="out">d &lt;- as.Date(trimws("2015-03-25"))       # 문자 → 날짜
format(d, "%Y"); format(d, "%m")        # 연도, 월 (글자로 나옴)
as.numeric(as.Date(b) - as.Date(a))     # 일수 차이
# 12월 31일 현재 영업 중: 인허가일 &lt;= 기준일 &amp; (폐업일이 NA | 폐업일 &gt; 기준일)</pre>
<h3>긴 표와 넓은 표</h3>
<pre class="out">tidyr::pivot_longer(df, cols = -gu, names_to = "year", values_to = "value")
tidyr::pivot_wider(df, names_from = year, values_from = value)
rowSums(df[, -1])                       # 넓은 표에서 행 합계
# 분석·합치기는 '한 행 = 한 관측(구×연도)'인 긴 표가 편해요</pre>
<h3>합치기·집계</h3>
<pre class="out">merge(a, b, by = "code")                 # SQL JOIN
merge(a, b, by = c("gu", "year"))        # 두 열이 모두 같은 행끼리
tapply(df$x, df$year, sum)               # 그룹별 합
head(d$gu[order(-d$x)], 3)               # 큰 순서 상위 3개
cor(x, y); cor.test(x, y)$p.value        # 상관계수·p-value
lm(y ~ x); coef(fit)[2]                  # 회귀 기울기</pre>
<h3>프로젝트 흐름 (과제2 따라 하기)</h3>
<pre class="out"># 1) 질문: 회사가 많은 곳일수록 업소도 많을까?
# 2) 자료 정제: 공백·결측·날짜 → 구·연도별 개수 표 (정제 ①~⑤)
# 3) 표 합치기: 구×연도 긴 표로 worker, bar, massage, crime 합침
# 4) 분석: 상관계수 → 검정(p-value) → 회귀 기울기
# 5) 해석: 상관은 인과가 아니에요. 규모(종사자 수)를 비율로 바꿔 다시 확인</pre>
`),
  n('r-files', 'r', 'R 파일 불러오기 한눈에', `
<p>파일을 받으면 <b>① 메모장으로 앞부분 보기 → ② 알맞게 읽기 → ③ 점검하기</b> 순서로 해요.</p>
<h3>파일 모양마다 읽는 법</h3>
<table class="t"><thead><tr><th>파일을 열어 보니</th><th>R</th><th>파이썬에서는</th></tr></thead><tbody>
<tr><td>쉼표로 나뉨</td><td><code>read.csv("a.csv")</code></td><td><code>pd.read_csv("a.csv")</code></td></tr>
<tr><td>세미콜론 <code>;</code> 이나 <code>#</code></td><td><code>read.csv("a.csv", sep = ";")</code></td><td><code>sep=";"</code></td></tr>
<tr><td><code>[{...}, {...}]</code></td><td><code>jsonlite::fromJSON("a.json")</code></td><td><code>pd.read_json("a.json")</code></td></tr>
<tr><td>엑셀</td><td><code>readxl::read_excel("a.xlsx", sheet = "Sheet1")</code></td><td><code>pd.read_excel("a.xlsx")</code></td></tr>
<tr><td>한글이 깨짐</td><td><code>read.csv("a.csv", fileEncoding = "CP949")</code></td><td><code>encoding="cp949"</code></td></tr>
</tbody></table>
<h3>R 의 읽은 다음 점검</h3>
<pre class="out">dim(df)                # 열이 1개면 구분자가 다른 것
head(df)
str(df)                # 열마다 자료형
colSums(is.na(df))     # 빈 값
sum(duplicated(df))    # 똑같은 줄
summary(df)            # 0이나 999처럼 이상한 값</pre>
<h3>파일을 못 찾는다고 할 때</h3>
<p><code>cannot open file</code> 은 파일이 <b>작업 폴더</b>에 없다는 뜻이에요. <code>getwd()</code> 로 지금 폴더를, <code>list.files()</code> 로 그 안의 파일을 확인하세요. RStudio 에서는 Session → Set Working Directory 로 바꿔요.</p>`),
  n('r-ml', 'r', 'R 로 예측 모델 만들기', `
<p>종류가 달라도 순서는 늘 같아요: <b>나누기 → 학습 → 예측 → 채점</b>.</p>
<h3>훈련용과 시험용 나누기</h3>
<pre class="out">set.seed(1)                        # 다시 실행해도 같은 줄
test_id &lt;- sample(nrow(df), 45)    # 45줄 번호 뽑기
train &lt;- df[-test_id, ]
test  &lt;- df[test_id, ]</pre>
<p>날짜가 있고 <b>미래를 맞히는</b> 문제라면 섞지 말고 날짜로 나눠요.</p>
<h3>모델별 코드</h3>
<table class="t"><thead><tr><th>모델</th><th>학습</th><th>예측</th></tr></thead><tbody>
<tr><td>로지스틱 (둘 중 하나)</td><td><code>glm(y ~ ., data = train, family = binomial)</code></td><td><code>predict(m, test, type = "response")</code> 확률</td></tr>
<tr><td>결정 트리</td><td><code>rpart(y ~ ., data = train, method = "class")</code></td><td><code>type = "class"</code> 종류, <code>"prob"</code> 확률</td></tr>
<tr><td>랜덤 포레스트 (숫자)</td><td><code>randomForest(y ~ ., data = train)</code></td><td><code>predict(m, test)</code></td></tr>
<tr><td>K-평균 (답 없이)</td><td><code>kmeans(scale(X), centers = 3, nstart = 10)</code></td><td><code>km$cluster</code></td></tr>
</tbody></table>
<h3>꼭 지킬 것</h3>
<ul>
<li>빈칸을 채울 중앙값도 <b>훈련 자료에서만</b> 구해요.</li>
<li><b>예측하는 순간에 알 수 없는 열</b>은 빼요 (데이터 누수).</li>
<li>평균으로 찍는 것 같은 <b>간단한 기준선</b>과 비교해요.</li>
</ul>`),
  n('r-stats', 'r', 'R 통계 분석 정리', `
<h3>데이터 준비</h3>
<pre class="out">colnames(df) &lt;- new_names
colSums(is.na(df)); na.omit(df); subset(df, height &gt;= 100 &amp; height &lt;= 220)
df$gender &lt;- factor(df$gender, levels = c(1, 2), labels = c("Male", "Female"))
df$bmi &lt;- df$weight / (df$height / 100)^2
set.seed(2026); df[sample(nrow(df), 500), ]</pre>
<h3>신뢰구간·t-검정</h3>
<pre class="out">se &lt;- sd(x) / sqrt(length(x)); qt(0.975, df = length(x) - 1)   # t 임계값
t.test(x)$conf.int                      # 평균의 95% 신뢰구간
t.test(y ~ g, data = d)                 # 두 집단 비교 (기본 Welch)
t.test(y ~ g, data = d, var.equal = TRUE)   # Student (등분산)
r &lt;- t.test(...); r$p.value; r$statistic; r$parameter; r$conf.int</pre>
<ul><li>p값 &lt; 0.05 → 귀무가설 기각. 신뢰구간에 0이 없으면 같은 결론(쌍대성).</li><li>표본이 아주 크면 작은 차이도 유의해져요 → 효과 크기(Cohen의 d)도 함께 봐요.</li></ul>
<h3>ANOVA·사후검정</h3>
<pre class="out">fit &lt;- aov(y ~ g, data = d); summary(fit)       # F 값, p값
summary(fit)[[1]][["F value"]][1]
TukeyHSD(fit)                                      # 모든 쌍 비교(1종 오류 통제)
pairwise.t.test(d$y, d$g, p.adjust.method = "bonferroni")
# F = (집단 간 변동/(k-1)) / (집단 내 변동/(N-k)),  Bonferroni: 유의수준 / 비교 쌍 수</pre>
<h3>상관·회귀</h3>
<pre class="out">cor(x, y); cor.test(x, y)$p.value; cor(df[, c("a","b","c")])
m &lt;- lm(y ~ x1 + x2 + g, data = d); summary(m)
coef(m); summary(m)$r.squared; summary(m)$adj.r.squared
predict(m, newdata = data.frame(x1 = 1, x2 = 2, g = "Male"))
residuals(m); cooks.distance(m)
anova(m_small, m_big)                              # 편 F-검정(모형 비교)
relevel(factor(g), ref = "Male")                   # 기준집단 바꾸기</pre>
<p class="muted">범주형 변수의 회귀계수는 "기준집단보다 얼마나 다른가"예요. 기준은 팩터의 첫 레벨이에요.</p>

<h3>난수와 분포</h3>
<pre class="out">set.seed(1)                    # 같은 난수를 재현
rnorm(3, mean = 0, sd = 1)     # 정규분포 난수
runif(2, 0, 10)                # 균등분포 난수
rbinom(3, size = 10, prob = 0.5)   # 이항분포 (10번 중 성공 횟수)
sample(1:10, 3)                # 겹치지 않게 3개 뽑기
quantile(x, c(.25, .75))       # 분위수 (사분위수)</pre>

<h3>통계 검정 함수</h3>
<pre class="out">shapiro.test(x)                # 정규성 검정 (p &gt; 0.05 이면 정규성을 기각 못 함)
var.test(a, b)                 # 두 집단의 분산이 같은가 (등분산 검정)
t.test(a, b, var.equal = TRUE) # 두 집단 평균 비교
chisq.test(table(df$a, df$b))  # 범주형 두 변수가 독립인가 (카이제곱 검정)
cor.test(x, y)                 # 상관계수가 0인지 검정</pre>
`),

  // ================= SQL =================
  n('sql-basics', 'sql', 'SQL 기본 조회', `
<h3>기본 형태</h3><pre class="out">SELECT name, salary * 12 AS annual
FROM employees
WHERE dept_id = 10 AND salary &gt;= 3000
  AND name LIKE 'K%' AND city IN ('Seoul','Busan') AND bonus IS NOT NULL
ORDER BY salary DESC, name
LIMIT 5;

SELECT DISTINCT city FROM employees;
SELECT COUNT(*), SUM(x), AVG(x), MIN(x), MAX(x) FROM t;
SELECT CASE WHEN score &gt;= 90 THEN 'A' ELSE 'B' END AS grade FROM t;
SELECT COALESCE(bonus, 0) FROM t;         -- NULL 대체
SELECT ROUND(AVG(x), 2), x::int, CAST(x AS text) FROM t;</pre>
<p class="muted">NULL은 <code>= NULL</code>이 아니라 <code>IS NULL</code>로 비교해요. 문자열은 작은따옴표를 써요.</p>

<h3>숫자·문자열 함수</h3>
<pre class="out">ABS(-3)  CEIL(2.1)  FLOOR(2.9)  ROUND(3.14159, 2)  MOD(7, 3)
LENGTH('hello')                -- 5   글자 수
UPPER('ab')  LOWER('AB')
SUBSTR('abcdef', 2, 3)         -- 'bcd'   (2번째부터 3글자. SUBSTRING 도 같음)
TRIM('  hi  ')                 -- 'hi'
REPLACE('a-b', '-', '+')       -- 'a+b'
CONCAT('a', 'b')  또는  'a' || 'b'
POSITION('b' IN 'abc')         -- 2   (문자가 처음 나오는 위치. STRPOS 도 같음)
LPAD('7', 3, '0')              -- '007'
SPLIT_PART('a-b-c', '-', 2)    -- 'b'   (구분자로 나눈 n번째 조각)
NULLIF(a, 0)                   -- a 가 0 이면 NULL (0으로 나누기 방지에 사용)
COALESCE(x, 0)                 -- x 가 NULL 이면 0  (IFNULL 은 PostgreSQL 에 없고 COALESCE 를 써요)</pre>

<h3>날짜 함수</h3>
<pre class="out">EXTRACT(YEAR FROM d)  EXTRACT(MONTH FROM d)  EXTRACT(DOW FROM d)   -- 연·월·요일(0=일요일)
DATE_TRUNC('month', d)         -- 그 달의 1일로 내림 (월별 집계에 편함)
TO_CHAR(d, 'YYYY-MM')          -- 날짜를 형식 문자열로  '2024-03'
d + INTERVAL '7 days'          -- 7일 뒤
d2 - d1                        -- 날짜 차이 (일 수)
CURRENT_DATE</pre>

<h3>데이터 만들기·바꾸기</h3>
<pre class="out">CREATE TABLE t (id INT PRIMARY KEY, name TEXT, pay INT);
INSERT INTO t (id, name, pay) VALUES (1, 'a', 100), (2, 'b', 200);
UPDATE t SET pay = pay + 10 WHERE name = 'a';
DELETE FROM t WHERE pay &lt; 100;</pre>
`),
  n('sql-join-agg', 'sql', '집계와 조인', `
<h3>기본 형태</h3><pre class="out">SELECT city, COUNT(*) AS n, ROUND(AVG(amount), 2) AS avg
FROM orders
WHERE amount &gt; 0              -- 그룹 만들기 전에 행을 거름
GROUP BY city
HAVING COUNT(*) &gt;= 3          -- 그룹을 만든 뒤 거름
ORDER BY n DESC;

SELECT c.name, o.amount
FROM customers c
INNER JOIN orders o ON c.id = o.customer_id      -- 양쪽에 있는 것만
LEFT JOIN  orders o2 ON c.id = o2.customer_id    -- 왼쪽은 모두 (없으면 NULL)
WHERE o2.id IS NULL;                              -- 주문 없는 고객 찾기</pre>
<p class="muted">실행 순서: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT</p>

<h3>집계 보충</h3>
<pre class="out">COUNT(*)  COUNT(col)  COUNT(DISTINCT col)
SUM(x)  AVG(x)  MIN(x)  MAX(x)
STRING_AGG(name, ', ' ORDER BY name)   -- 그룹의 문자열을 쉼표로 이어 붙임
ARRAY_AGG(x)                           -- 그룹의 값을 배열로 모음
COUNT(*) FILTER (WHERE x &gt; 10)         -- 조건에 맞는 행만 세기 (CASE WHEN 보다 간단)
SUM(CASE WHEN x &gt; 10 THEN 1 ELSE 0 END)  -- 같은 일을 CASE 로</pre>

<h3>집합 연산·조인 보충·반복 생성</h3>
<pre class="out">SELECT a FROM t1 UNION SELECT a FROM t2        -- 합집합 (중복 제거, UNION ALL 은 그대로)
SELECT a FROM t1 INTERSECT SELECT a FROM t2    -- 교집합
SELECT a FROM t1 EXCEPT SELECT a FROM t2       -- 차집합 (t1 에만 있는 것)
SELECT * FROM a RIGHT JOIN b ON a.id = b.id    -- b 를 모두 살림
SELECT * FROM a FULL JOIN b ON a.id = b.id     -- 양쪽 모두 살림
SELECT * FROM a CROSS JOIN b                   -- 모든 짝 (곱집합)
x &gt; ANY (SELECT ...)   x &gt; ALL (SELECT ...)      -- 하나라도 / 전부보다 큰가
LIMIT 5 OFFSET 10                              -- 11번째부터 5개
SELECT * FROM generate_series(1, 5)            -- 1~5 숫자 표 만들기

WITH RECURSIVE n(i) AS (                       -- 재귀 CTE: 1부터 5까지
  SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i &lt; 5
)
SELECT * FROM n;</pre>
`),
  n('sql-sub-window', 'sql', '서브쿼리·윈도우 함수', `
<h3>기본 형태</h3><pre class="out">SELECT * FROM employees
WHERE salary &gt; (SELECT AVG(salary) FROM employees);          -- 스칼라 서브쿼리
WHERE dept_id IN (SELECT id FROM departments WHERE loc='X')
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)

WITH t AS (SELECT dept_id, AVG(salary) AS avg FROM employees GROUP BY dept_id)
SELECT * FROM t WHERE avg &gt; 3000;                              -- CTE

SELECT name, dept_id, salary,
  RANK()       OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk,
  ROW_NUMBER() OVER (ORDER BY salary DESC) AS rn,
  SUM(salary)  OVER (PARTITION BY dept_id) AS dept_total,
  LAG(salary)  OVER (ORDER BY hire_date) AS prev_salary,
  AVG(salary)  OVER (ORDER BY hire_date ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS moving_avg
FROM employees;</pre>
<p class="muted">윈도우 함수는 행을 합치지 않고, 각 행 옆에 "그룹 안에서의 계산 결과"를 붙여요.</p>

<h3>윈도우 함수 보충</h3>
<pre class="out">ROW_NUMBER() OVER (PARTITION BY dept ORDER BY pay DESC)   -- 1,2,3…  동점도 다른 번호
RANK()       OVER (ORDER BY pay DESC)    -- 1,1,3   (동점은 같은 순위, 다음 번호를 건너뜀)
DENSE_RANK() OVER (ORDER BY pay DESC)    -- 1,1,2   (건너뛰지 않음)
NTILE(4)     OVER (ORDER BY pay)         -- 행을 4개 그룹으로 균등하게 나눔 (사분위)
LAG(pay)  OVER (ORDER BY d)              -- 바로 앞 행의 값
LEAD(pay) OVER (ORDER BY d)              -- 바로 뒤 행의 값
FIRST_VALUE(pay) OVER (PARTITION BY dept ORDER BY pay DESC)   -- 그룹의 첫 값
LAST_VALUE(pay) OVER (ORDER BY d ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)   -- 끝 값은 범위를 지정해야 해요
SUM(x) OVER (ORDER BY d)                 -- 누적합</pre>
`),
];

// 단원(카테고리) → 참고 노트
const P = ['py-basics'], S = ['py-str'], C = ['py-containers'];
// 각 소제목 끝에 "언제 쓰나요?" 설명(notes_when.js)을 붙인다
const escH = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const decH = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function withWhen(note) {
  const w = WHEN[note.id];
  if (!w) return note;
  const html = note.html.split(/(?=<h3>)/).map(part => {
    const m = part.match(/^<h3>(.*?)<\/h3>/);
    const items = w[m ? decH(m[1]) : ''];
    if (!items) return part;
    const block = `<div class="when"><b>💡 언제 쓰나요?</b><ul>${items.map(([a, b]) => `<li><code>${escH(a)}</code> — ${escH(b)}</li>`).join('')}</ul></div>\n`;
    return part.replace(/\s*$/, '\n') + block;
  }).join('');
  return { ...note, html };
}
export const NOTES = BASE_NOTES.map(withWhen);
export const CATEGORY_NOTES = {
  "R 실전 데이터 ① 파일 불러오기 (csv·txt·json·엑셀)": ["r-files"],
  "R 실전 데이터 ② 글자 정리하기 (regex_example_df)": ["r-files","r-text"],
  "R 실전 데이터 ③ 학교 성적 보고서 (class_scores)": ["r-files","r-dplyr"],
  "R 실전 데이터 ④ 자전거는 언제 많이 빌릴까 (bike_rental + bike_weather)": ["r-files","r-join","r-viz"],
  "R 실전 데이터 ⑤ 서울과 대구의 여름 (AWS_sample)": ["r-files","r-dplyr","r-viz"],
  "R 실전 데이터 ⑥ 다이아몬드 가격의 수수께끼 (diamonds)": ["r-files","r-dplyr","r-viz"],
  "R 실전 데이터 ⑦ 붓꽃 종류 맞히기 (iris)": ["r-files","r-ml"],
  "R 실전 데이터 ⑧ 당뇨 위험 찾기 (diabetes)": ["r-files","r-ml","r-reg"],
  "R 실전 데이터 ⑨ 누구에게 전화할까 (bank)": ["r-files","r-ml","r-reg"],
  "R 실전 데이터 ⑩ 자전거 수요 예측 (bike.json)": ["r-files","r-ml"],
  "실전 데이터 ① 파일 불러오기 (csv·txt·json·엑셀)": ["ds-files"],
  "실전 데이터 ② 글자 정리하기 (regex_example_df)": ["ds-files","ds-pandas-clean"],
  "실전 데이터 ③ 학교 성적 보고서 (class_scores)": ["ds-files","ds-pandas-intro"],
  "실전 데이터 ④ 자전거는 언제 많이 빌릴까 (bike_rental + bike_weather)": ["ds-files","ds-merge"],
  "실전 데이터 ⑤ 서울과 대구의 여름 (AWS_sample)": ["ds-files","ds-pandas-intro"],
  "실전 데이터 ⑥ 다이아몬드 가격의 수수께끼 (diamonds)": ["ds-files","ds-pandas-intro"],
  "실전 데이터 ⑦ 붓꽃 종류 맞히기 (iris)": ["ds-files","ds-ml-intro","ds-models"],
  "실전 데이터 ⑧ 당뇨 위험 찾기 (diabetes)": ["ds-files","ds-ml-intro","ds-models"],
  "실전 데이터 ⑨ 누구에게 전화할까 (bank)": ["ds-files","ds-ml-intro","ds-models"],
  "실전 데이터 ⑩ 자전거 수요 예측 (bike.json)": ["ds-files","ds-ml-intro","ds-models"],
  "pandas 입문 ① 표와 친해지기": ["ds-pandas-intro"],
  "pandas 입문 ② 골라내기: SELECT·WHERE·ORDER BY": ["ds-pandas-intro"],
  "pandas 입문 ③ 고치고 새로 만들기": ["ds-pandas-intro"],
  "pandas 입문 ④ 묶어서 요약하기: groupby": ["ds-pandas-intro"],
  "pandas 입문 ⑤ groupby 한 걸음 더: 조건과 그룹 안 계산": ["ds-pandas-intro"],
  "pandas 입문 ⑥ 표 합치기: merge·concat": ["ds-pandas-intro"],
  "pandas 입문 ⑦ 표 모양 바꾸기: pivot·melt": ["ds-pandas-intro"],
  "pandas 실무 ⑦ 숫자가 틀어지는 흔한 함정": ["ds-pandas-intro","ds-pandas-work"],
  "pandas 실무 ⑧ 모의 과제: 질문만 보고 풀기": ["ds-pandas-intro","ds-pandas-work"],
  "pandas 실무 ⑨ 프로젝트: 월간 매출 보고서": ["ds-pandas-intro","ds-pandas-work"],
  "모델 알기 ① 선형 회귀와 릿지": ["ds-models","ds-ml-intro"],
  "모델 알기 ② 로지스틱 회귀": ["ds-models","ds-ml-intro"],
  "모델 알기 ③ K-최근접 이웃 (KNN)": ["ds-models","ds-ml-intro"],
  "모델 알기 ④ 결정 트리": ["ds-models","ds-ml-intro"],
  "모델 알기 ⑤ 랜덤 포레스트": ["ds-models","ds-ml-intro"],
  "모델 알기 ⑥ 그래디언트 부스팅": ["ds-models","ds-ml-intro"],
  "모델 알기 ⑦ 나이브 베이즈와 SVM": ["ds-models","ds-ml-intro"],
  "모델 알기 ⑧ K-평균: 답 없이 묶기": ["ds-models","ds-ml-intro"],
  "모델 알기 ⑨ 어떤 모델을 고를까": ["ds-models","ds-ml-intro"],
  "scipy 입문 ① 이 차이, 우연일까?": ["ds-scipy-intro"],
  "scipy 입문 ② 두 그룹 비교 손에 익히기": ["ds-scipy-intro"],
  "scipy 입문 ③ 질문마다 다른 검정": ["ds-scipy-intro"],
  "scipy 실전 ① 검정 전에 데이터 살피기": ["ds-scipy-intro"],
  "scipy 실전 ② 상황에 맞는 검정 고르기": ["ds-scipy-intro"],
  "scipy 실전 ③ 프로젝트: 쿠폰 실험 보고서": ["ds-scipy-intro"],
  "딥러닝 입문 ① 뉴런 하나로 배우는 원리": ["ds-dl-intro"],
  "딥러닝 입문 ② Keras 첫 모델": ["ds-dl-intro"],
  "딥러닝 입문 ③ 숨은 층이 필요한 이유": ["ds-dl-intro"],
  "딥러닝 입문 ④ PyTorch 첫걸음": ["ds-dl-intro"],
  "딥러닝 입문 ⑤ PyTorch 학습 루프": ["ds-dl-intro"],
  "딥러닝 입문 ⑥ 프로젝트: 집값 맞히기": ["ds-dl-intro"],
  "딥러닝 실전 프로젝트: 정말 딥러닝이 필요할까": ["ds-dl-intro"],
  "ML 입문 ① 단서(X)와 답(y) 나누기": ["ds-ml-intro"],
  "ML 입문 ② 첫 모델: fit 과 predict": ["ds-ml-intro"],
  "ML 입문 ③ 나누고 채점하기": ["ds-ml-intro"],
  "ML 입문 ④ 숫자 맞히기 vs 종류 맞히기": ["ds-ml-intro"],
  "ML 입문 ⑤ 모델 바꿔 끼우기": ["ds-ml-intro"],
  "ML 입문 ⑥ 처음부터 끝까지 프로젝트": ["ds-ml-intro"],
  "NumPy ⑥ 조건으로 값 바꾸기 (where·select)": ["ds-numpy-work","ds-numpy"],
  "NumPy ⑦ 정렬·고유값·누적": ["ds-numpy-work","ds-numpy"],
  "NumPy ⑧ 난수와 시뮬레이션": ["ds-numpy-work","ds-numpy"],
  "NumPy ⑨ 실무 미니 프로젝트": ["ds-numpy-work","ds-numpy"],
  "pandas 실무 ① 조회·메서드 체이닝": ["ds-pandas-work"],
  "pandas 실무 ② 순위·이전 값·누적": ["ds-pandas-work"],
  "pandas 실무 ③ 시계열": ["ds-pandas-work"],
  "pandas 실무 ④ 모양 바꾸기·구간": ["ds-pandas-work"],
  "pandas 실무 ⑤ 검수와 큰 데이터": ["ds-pandas-work"],
  "pandas 실무 ⑥ 프로젝트: RFM·코호트·퍼널": ["ds-pandas-work"],
  "scikit-learn 실전 ③ 평가 깊게 보기": ["ds-sklearn-work","ds-sklearn"],
  "scikit-learn 실전 ④ 전처리·특성 만들기": ["ds-sklearn-work","ds-sklearn"],
  "scikit-learn 실전 ⑤ 모델 선택·해석·운영": ["ds-sklearn-work","ds-sklearn"],
  "PyTorch 실전 ① 텐서와 자동 미분": ["ds-torch","ds-dl-frameworks"],
  "PyTorch 실전 ② 모델과 학습 루프": ["ds-torch","ds-dl-frameworks"],
  "PyTorch 실전 ③ 실무 습관": ["ds-torch","ds-dl-frameworks"],
  "TensorFlow 실전 ② 텐서와 GradientTape": ["ds-tf","ds-dl-frameworks"],
  "TensorFlow 실전 ① Keras로 모델 만들기": ["ds-tf","ds-dl-frameworks"],
  "회귀 ① 산점도와 상관": ["ds-reg"],
  "R 회귀 ① 산점도와 상관": ["r-reg"],
  "회귀 ② 단순회귀": ["ds-reg"],
  "R 회귀 ② 단순회귀": ["r-reg"],
  "회귀 ③ 다중회귀": ["ds-reg"],
  "R 회귀 ③ 다중회귀": ["r-reg"],
  "회귀 ④ 진단: 잔차와 영향점": ["ds-reg"],
  "R 회귀 ④ 진단: 잔차와 영향점": ["r-reg"],
  "회귀 ⑤ 범주형 변수": ["ds-reg"],
  "R 회귀 ⑤ 범주형 변수": ["r-reg"],
  "회귀 ⑥ 변수 변환": ["ds-reg"],
  "R 회귀 ⑥ 변수 변환": ["r-reg"],
  "회귀 ⑦ 가중최소제곱과 자기상관": ["ds-reg"],
  "R 회귀 ⑦ 가중최소제곱과 자기상관": ["r-reg"],
  "회귀 ⑧ 다중공선성과 변수 선택": ["ds-reg"],
  "R 회귀 ⑧ 다중공선성과 변수 선택": ["r-reg"],
  "회귀 ⑨ 로지스틱 회귀": ["ds-reg"],
  "R 회귀 ⑨ 로지스틱 회귀": ["r-reg"],
  "회귀 ⑩ 프로젝트: 집값 모형": ["ds-reg"],
  "R 회귀 ⑩ 프로젝트: 집값 모형": ["r-reg"],
  "파이썬에서 SQL 쓰기 (sqlite3)": ["ds-sql-py"],
  "JSON·HTML·로그 다루기": ["ds-external"],
  "seaborn으로 탐색하기": ["ds-seaborn"],
  "EDA 프로젝트: 이탈 고객 들여다보기": ["ds-seaborn"],
  "statsmodels로 회귀분석": ["ds-statsmodels"],
  "A/B 테스트": ["ds-statsmodels"],
  "scikit-learn 실전 ① 전처리와 파이프라인": ["ds-ml-intro","ds-sklearn"],
  "scikit-learn 실전 ② 평가와 튜닝": ["ds-sklearn"],
  "종합 프로젝트: 고객 이탈 예측": ["ds-sklearn"],
  "pandas 합치기 ① merge 기본": ["ds-merge"],
  "pandas 합치기 ② 조인 종류와 함정": ["ds-merge"],
  "pandas 피벗·기간 집계": ["ds-merge"],
  "pandas 합치기 ③ 매출 분석 프로젝트": ["ds-merge"],
  "R 합치기 ① join 기본": ["r-join"],
  "R 합치기 ② 조인 종류와 함정": ["r-join"],
  "R 피벗·기간 집계": ["r-join"],
  "R 합치기 ③ 매출 분석 프로젝트": ["r-join"],
  "텍스트 분석 ① 단어 세기": ["ds-text"],
  "텍스트 분석 ② 키워드·감성": ["ds-text"],
  "텍스트 분석 ③ 후기 리포트 프로젝트": ["ds-text"],
  "R 텍스트 분석 ① 단어 세기": ["r-text"],
  "R 텍스트 분석 ② 키워드·감성": ["r-text"],
  "R 텍스트 분석 ③ 후기 리포트 프로젝트": ["r-text"],
  "R 파일 불러오기·저장": ["r-text"],
  "R apply 계열 함수": ["r-text"],
  "파일 불러오기·저장 (pandas)": ["ds-io-apply"],
  "pandas apply·lambda": ["ds-io-apply"],
  "시각화 ① 첫 그래프 (matplotlib)": ["ds-viz"],
  "시각화 ② 여러 가지 그래프": ["ds-viz"],
  "시각화 ③ pandas로 그리기·여러 칸": ["ds-viz"],
  "시각화 ④ 매출 대시보드 프로젝트": ["ds-viz"],
  "R 시각화 ① ggplot2 첫 그래프": ["r-viz"],
  "R 시각화 ② 여러 가지 geom": ["r-viz"],
  "R 시각화 ③ 기본 그래프 (base R)": ["r-viz"],
  "R 시각화 ④ 대시보드 프로젝트": ["r-viz"],
  "기초 조회": ["sql-basics"],
  "집계": ["sql-basics","sql-join-agg"],
  "조인": ["sql-join-agg"],
  "서브쿼리·응용": ["sql-sub-window"],
  "윈도우 함수": ["sql-sub-window"],
  "워크북 1장 Python 소개와 첫 프로그램": ["py-basics","py-flow","py-err-lib"],
  "워크북 2장 변수와 자료형": ["py-basics"],
  "워크북 3장 입출력과 포맷팅": ["py-basics","py-str"],
  "워크북 4장 연산자와 조건문": ["py-basics","py-flow"],
  "워크북 5장 반복문": ["py-flow","py-str"],
  "워크북 6장 문자열": ["py-str","py-containers"],
  "워크북 1장 개념 퀴즈": ["py-basics","py-flow","py-err-lib"],
  "워크북 2장 개념 퀴즈": ["py-basics"],
  "워크북 3장 개념 퀴즈": ["py-basics","py-str"],
  "워크북 4장 개념 퀴즈": ["py-basics","py-flow"],
  "워크북 5장 개념 퀴즈": ["py-flow","py-str"],
  "워크북 6장 개념 퀴즈": ["py-str","py-containers"],
  "중간고사 ① 변수·자료형·입출력": ["py-basics","py-str"],
  "중간고사 ② 연산자·조건문": ["py-basics","py-flow"],
  "중간고사 ③ 반복문": ["py-flow","py-basics"],
  "중간고사 ④ 문자열·리스트": ["py-str","py-containers"],
  "심화 퀴즈 ① 변수·연산·문자열": ["py-basics","py-str"],
  "심화 퀴즈 ② 제어문·반복": ["py-flow","py-comp"],
  "심화 퀴즈 ③ 리스트·딕셔너리·집합": ["py-containers","py-comp"],
  "심화 퀴즈 ④ 함수·람다·스코프": ["py-func","py-lambda","py-iter-deco"],
  "심화 퀴즈 ⑤ 클래스·예외": ["py-class","py-err-lib"],
  "7강 개념 퀴즈": ["py-containers"],
  "9강 개념 퀴즈": ["py-containers"],
  "10강 개념 퀴즈": ["py-func","py-lambda","py-err-lib"],
  "11강 개념 퀴즈": ["py-class","py-err-lib"],
  "기초 문법": ["py-basics","r-basics","r-vector"],
  "기초 출력·조건·반복": ["py-basics","py-flow","r-basics"],
  "문자열 다루기": ["py-str"],
  "7강 리스트": ["py-containers","py-err-lib"],
  "9강 튜플·집합": ["py-containers"],
  "9강 딕셔너리": ["py-containers","py-err-lib"],
  "10강 함수": ["py-func"],
  "10강 람다·변수 범위": ["py-lambda","py-func"],
  "중첩 리스트·컴프리헨션": ["py-comp","py-containers"],
  "예외 처리 ① try-except 기본": ["py-err-lib"],
  "예외 처리 ② 여러 오류·as e": ["py-err-lib"],
  "예외 처리 ③ else·finally·raise": ["py-err-lib"],
  "예외 처리 ④ 입력 검증·작은 프로젝트": ["py-err-lib"],
  "함수 만들기 ① 기본": ["py-func","py-basics"],
  "함수 만들기 ② 조건·반복·리스트": ["py-func","py-flow","py-basics"],
  "함수 만들기 ③ 함수 조합·고급 인수": ["py-func","py-lambda","py-basics"],
  "함수 오류 고치기": ["py-func","py-err-lib"],
  "이터레이터·제너레이터": ["py-iter-deco"],
  "데코레이터·클로저": ["py-iter-deco","py-lambda"],
  "예외 처리 심화": ["py-err-lib"],
  "예외 처리 출력 예측 퀴즈": ["py-err-lib"],
  "14강 모듈과 import": ["py-module-numpy"],
  "NumPy ① 배열 만들기·속성": ["ds-numpy","py-module-numpy"],
  "NumPy ② 인덱싱·슬라이싱·모양 바꾸기": ["ds-numpy","py-module-numpy","py-containers"],
  "NumPy ③ 연산·집계·브로드캐스팅": ["ds-numpy","py-module-numpy"],
  "NumPy ④ 불리언 배열·종합": ["ds-numpy","py-module-numpy","py-containers"],
  "14강 개념 퀴즈": ["py-module-numpy"],
  "연습문제 11강 클래스 Part 1": ["py-class"],
  "연습문제 12강 클래스 Part 2": ["py-class"],
  "연습문제 13강 파일·예외 처리": ["py-err-lib"],
  "NumPy ⑤ 연습문제": ["ds-numpy","py-module-numpy","ds-numpy"],
  "모듈·표준 라이브러리": ["py-err-lib"],
  "파일 입출력": ["py-err-lib"],
  "dataclass·타입 힌트": ["py-err-lib","py-class"],
  "프로젝트 ① 텍스트·데이터 처리": ["py-str","py-containers","py-comp","py-err-lib"],
  "프로젝트 ② 게임·시뮬레이션": ["py-flow","py-containers","py-err-lib"],
  "프로젝트 ③ 시스템 만들기": ["py-class","py-err-lib"],
  "문자열·리스트": ["py-str","py-containers"],
  "딕셔너리": ["py-containers","py-err-lib"],
  "재귀·자료구조": ["py-func","py-basics","py-err-lib"],
  "함수·클래스": ["py-func","py-class","py-err-lib"],
  "알고리즘": ["py-flow","py-comp","py-err-lib","r-vector"],
  "11강 클래스 Part 1": ["py-class"],
  "11강 단계 ① 클래스 뼈대 익히기": ["py-class"],
  "11강 단계 ② 속성과 메서드 다루기": ["py-class"],
  "11강 단계 ③ 클래스·인스턴스 속성 구분": ["py-class"],
  "11강 단계 ④ 캡슐화와 종합": ["py-class"],
  "클래스 ① 객체와 속성": ["py-class"],
  "클래스 ② 메서드 만들기": ["py-class"],
  "클래스 ③ 객체 여러 개·클래스 변수": ["py-class"],
  "클래스 ④ 상속": ["py-class"],
  "클래스 ⑤ 특수 메서드·property": ["py-class"],
  "클래스 ⑥ 작은 프로젝트": ["py-class","py-err-lib"],
  "람다 ① 기초 문법": ["py-lambda"],
  "람다 ② map·filter": ["py-lambda","py-err-lib"],
  "람다 ③ 정렬·min·max의 key": ["py-lambda","py-comp","py-err-lib"],
  "람다 ④ 응용": ["py-lambda","py-iter-deco"],
  "pandas ① 시작하기: 표 살펴보기": ["ds-pandas-clean","ds-pandas"],
  "pandas ② 열·행 고르기와 조건": ["ds-pandas-clean","ds-pandas"],
  "pandas ③ 결측치 다루기": ["ds-pandas-clean","ds-pandas"],
  "pandas ④ 중복·자료형·값 바꾸기": ["ds-pandas-clean","ds-pandas"],
  "pandas ⑤ 텍스트 정제 ① .str 기본": ["ds-pandas-clean","ds-pandas"],
  "pandas ⑥ 텍스트 정제 ② 정규식": ["ds-pandas-clean","ds-pandas"],
  "pandas ⑦ 날짜·시간 정제": ["ds-pandas-clean","ds-pandas"],
  "pandas ⑧ 프로젝트 ① 고객 명단 정리 (단계별)": ["ds-pandas-clean","ds-pandas"],
  "pandas ⑨ 프로젝트 ② 후기 텍스트 분석": ["ds-pandas-clean","ds-pandas"],
  "pandas 종합 연습 (분석)": ["ds-pandas"],
  "pandas 종합 연습 (정제)": ["ds-pandas"],
  "통계 기초 계산": ["ds-stats-py","ds-numpy"],
  "파이썬 통계 ① 데이터 준비": ["ds-stats-project","ds-stats-py","ds-pandas"],
  "파이썬 통계 ② 기술통계·신뢰구간": ["ds-stats-project","ds-stats-py","ds-pandas"],
  "파이썬 통계 ③ 두 집단 비교 (t-검정)": ["ds-stats-project","ds-stats-py","ds-pandas"],
  "파이썬 통계 ④ 세 집단 비교 (ANOVA)": ["ds-stats-project","ds-stats-py","ds-pandas"],
  "파이썬 통계 ⑤ 상관분석": ["ds-stats-project","ds-stats-py","ds-pandas"],
  "파이썬 통계 ⑥ 회귀분석": ["ds-stats-project","ds-stats-py","ds-pandas"],
  "파이썬 통계 프로젝트 ① 업소 분석 (과제2 따라 하기)": ["ds-stats-project","ds-stats-py","ds-pandas"],
  "머신러닝 종합 연습": ["ds-ml","ds-numpy"],
  "딥러닝 기초 계산": ["ds-dl","ds-numpy"],
  "ML ① 머신러닝 기본기": ["ds-ml","ds-numpy"],
  "ML ② 기본 지도 학습 알고리즘": ["ds-ml","ds-numpy"],
  "ML ③ 모델 평가와 튜닝": ["ds-ml","ds-numpy"],
  "ML ④ 결정 트리와 앙상블": ["ds-ml","ds-numpy"],
  "ML ⑤ 클러스터링": ["ds-ml","ds-numpy"],
  "ML ⑥ 차원 축소 (PCA)": ["ds-ml","ds-numpy"],
  "ML ⑦ 추천 시스템": ["ds-ml","ds-numpy"],
  "DL ① 딥러닝 기본기": ["ds-dl","ds-numpy"],
  "DL ② 대표 딥러닝 네트워크 (CNN·RNN·어텐션)": ["ds-dl","ds-numpy"],
  "DL ③ 텐서와 층 직접 만들어 보기 (TensorFlow 원리)": ["ds-dl-frameworks","ds-numpy","py-class"],
  "DL ④ 자동 미분 직접 만들어 보기 (PyTorch 원리)": ["ds-dl-frameworks","py-class","ds-dl","ds-numpy"],
  "벡터·문자열": ["r-vector"],
  "함수·재귀": ["r-basics","r-vector"],
  "base R 데이터": ["r-df","r-dplyr"],
  "dplyr 기초": ["r-dplyr"],
  "dplyr 집계·조인": ["r-dplyr"],
  "tidyr·stringr·lubridate": ["r-dplyr"],
  "R 출력·조건·반복": ["r-basics","r-vector"],
  "R 클로저": ["r-oop-err"],
  "R 오류 처리 ① tryCatch 기본": ["r-oop-err"],
  "R 오류 처리 ② 경고·stop·finally": ["r-oop-err"],
  "R 오류 처리 ③ 검증·작은 프로젝트": ["r-oop-err"],
  "함수형 도구": ["r-vector"],
  "S3 클래스": ["r-oop-err"],
  "R5 클래스": ["r-oop-err"],
  "R 프로젝트 ① 데이터 처리": ["r-vector","r-df","r-dplyr"],
  "R 프로젝트 ② 게임·시뮬레이션": ["r-basics","r-vector"],
  "R 프로젝트 ③ 시스템 만들기": ["r-oop-err"],
  "R 패키지와 library": ["r-pkg-matrix-io"],
  "R 행렬·배열 ① 만들기·속성": ["r-pkg-matrix-io","r-vector"],
  "R 행렬·배열 ② 인덱싱·합치기": ["r-pkg-matrix-io"],
  "R 행렬·배열 ③ 연산·집계": ["r-pkg-matrix-io"],
  "R 행렬·배열 ④ 조건·종합": ["r-pkg-matrix-io"],
  "R 파일 입출력": ["r-pkg-matrix-io"],
  "R 데이터 정제 ① 문자열 정리": ["r-clean-project","r-dplyr"],
  "R 데이터 정제 ② 결측·중복·이상치": ["r-clean-project","r-df"],
  "R 데이터 정제 ③ 날짜 다루기": ["r-clean-project"],
  "R 데이터 정제 ④ 긴 표와 넓은 표": ["r-clean-project","r-dplyr"],
  "R 데이터 정제 ⑤ 합치기·집계": ["r-clean-project","r-dplyr"],
  "R 프로젝트 ④ 업소 분석 (과제2 따라 하기)": ["r-clean-project","r-stats"],
  "R 통계 ① 데이터 준비": ["r-df","r-stats"],
  "R 통계 ② 기술통계·신뢰구간": ["r-stats"],
  "R 통계 ③ 두 집단 비교 (t-검정)": ["r-stats"],
  "R 통계 ④ 세 집단 비교 (ANOVA)": ["r-stats"],
  "R 통계 ⑤ 상관분석": ["r-stats"],
  "R 통계 ⑥ 회귀분석": ["r-stats"],
};

// 같은 이름의 카테고리가 파이썬과 R에 모두 있는 경우(기초 문법 등)를 위해 트랙에 맞는 노트만 고른다
export function notesFor(problem) {
  const ids = CATEGORY_NOTES[problem.category] || [];
  const byTrack = ids.map(id => NOTES.find(x => x.id === id)).filter(Boolean);
  const same = byTrack.filter(x => x.track === problem.track || (problem.track === 'ds' && x.track === 'python'));
  return same.length ? same : byTrack.slice(0, 1);
}
