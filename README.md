# 코딩 연습장

👉 **[연습 사이트 열기](https://chaeyoony.github.io/coding_exercise/)** (GitHub Pages를 켠 뒤에 열려요: Settings → Pages → Source를 "GitHub Actions"로)

SQL · 파이썬 · 데이터사이언스(분석/통계/머신러닝/딥러닝) · R 을 문제로 연습하는 개인용 사이트.
서버 없이 **브라우저 안에서** 코드를 실행합니다. (PC, 아이패드 모두 사용 가능)

| 트랙 | 실행 엔진 |
|---|---|
| SQL | PGlite (브라우저용 PostgreSQL) |
| 파이썬 / 데이터사이언스 | Pyodide (pandas, numpy, scikit-learn 포함) |
| R | WebR (R 4.6 + dplyr·tidyr·stringr·lubridate·purrr·tibble·readr·forcats) |

## 내 컴퓨터에서 실행
```
npm run serve        # http://localhost:8080
```

## 문제 추가하기
1. `problems_src/` 안의 해당 파일(`sql.mjs`, `python.mjs`, `ds.mjs`, `r.mjs`)에 문제를 추가합니다.
   - **표 문제**(SQL, pandas, R 데이터): `solution`(정답 코드)과 `cross`(다른 방식으로 푼 검증 코드)를 함께 적습니다.
     정답 표는 `solution`을 실제로 실행해서 자동으로 만들고, `cross` 결과와 같은지 확인합니다.
   - **함수 문제**(파이썬, R 기초, 통계·ML·DL): `tests`에 `호출식`과 `기대값`을 직접 계산해서 적습니다.
     정답 코드가 그 값을 만들어내는지 자동으로 확인합니다.
   - **출력 문제**(파이썬, `print`로 결과를 내는 수업형 문제): `problems_src/_stdout.mjs`의 `o({...})` 로 만들고,
     `cases`에 **미리 주어질 코드(`pre`)** 를 여러 개 적습니다. 정답 출력은 `solution`을 실제로 실행해서 자동으로 만들고,
     채점할 때는 사용자의 코드가 낸 출력과 비교합니다. `needs`/`forbids`로 "꼭 써야 하는/쓰면 안 되는 문법"도 검사할 수 있어요.
     (수업 자료의 연습문제는 같은 개념을 연습하되 값과 문장을 바꿔서 다시 만든 것입니다)
2. 검증하고 사이트 문제 파일을 만듭니다. (Playwright 필요: `npm i` 후 실행)
   ```
   npm run build                       # 전체
   node tools/build.mjs --only sql-001 # 일부만
   ```
   하나라도 검증에 실패하면 사이트 파일을 갱신하지 않습니다.
3. `node tools/e2e.mjs` 로 실제 화면에서 제출 동작을 점검할 수 있습니다.

## 폴더 구조
- `site/` — 배포되는 사이트 전부 (GitHub Pages에 이 폴더를 올리면 됩니다)
  - `vendor/` — 실행 엔진(Pyodide, WebR, PGlite)과 R 패키지 저장소. 인터넷 없이도 동작하도록 직접 포함
  - `datasets/` — 연습용 CSV 데이터
  - `problems/` — 빌드로 생성되는 문제 파일 (직접 수정하지 마세요)
- `problems_src/` — 문제 원본
- `tools/` — 서버, 빌드/검증, 화면 테스트

## 알려진 한계
- PyTorch/TensorFlow 는 브라우저에서 돌릴 수 없습니다. 'DL ①~④' 는 numpy 로 원리를 구현하고, 'PyTorch 실전'·'TensorFlow 실전' 은 자주 쓰는 문법만 같은 동작으로 만든 연습용 엔진(`site/py/lite/`)으로 실행합니다. 진짜 라이브러리와 답이 같은지는 `tools/check_real_dl.py` 로 확인합니다.
- 입문 튜토리얼은 `problems_src/prac_mlintro.mjs`(머신러닝), `prac_scipy.mjs`(통계 검정), `prac_dlintro.mjs`(딥러닝), `prac_models.mjs`(모델 알기), `prac_pdintro.mjs`(pandas) 입니다. `prac_real.mjs` 는 `site/files/` 의 실제 파일을 직접 읽는 프로젝트이고, `prac_realr.mjs` 는 같은 프로젝트의 R 판입니다(값이 같아야 하는 문제는 빌드에서 파이썬 정답과 대조). 코드 안의 `{{정답}}` 이 처음 코드에서 빈칸(`____`)이 됩니다.
- 실무 손풀기 단원(`problems_src/prac_*.mjs`)의 기대값은 `practice_values.mjs` 에 있습니다. 새 문제는 빌드에서 나온 "기대값 undefined" 값을 `node tools/fillvals.mjs build.log practice_values.mjs` 로 채운 뒤 눈으로 확인합니다. `web_orders`, `web_events`, `daily_sales`, `exam_scores`, `shop_test`, `coffee`, `bike_rental`, `member_visits`, `cafe_sales`, `cafe_stores` 는 `tools/gen_prac.mjs` 로 만든 가상 자료입니다.
- 데이터사이언스 탭은 11단계 커리큘럼입니다. 순서는 `site/js/tracks.js` 의 `DS_STAGES` 에서 바꿉니다. NumPy 문제는 번호(`py-…`)를 그대로 둔 채 파이썬 탭에서 옮겼습니다(`problems_src/index.mjs` 의 `MOVE`).
- 문제에 `files: ['bank.csv']` 를 적으면 `site/files/` 의 파일을 실행 폴더에 넣어 줍니다(파이썬과 R). 파일을 바꾸면 `node tools/gen_files.mjs` 로 미리보기(`index.json`)를 다시 만드세요. 지금 들어 있는 파일은 수업용으로 받은 공개 예제 자료(iris, diamonds, Pima diabetes, UCI Bank Marketing, Bike Sharing, 기상 관측 표본 등)입니다.
- `openpyxl`, `et-xmlfile` 도 `seaborn` 과 같은 방법으로 넣었습니다(엑셀 읽기용).
- `seaborn` 은 Pyodide 배포판에 없어 PyPI 휠을 `site/vendor/` 에 넣고 `pyodide-lock.json` 에 항목을 추가했습니다.
- 회귀 단원(`problems_src/mreg.mjs`)은 파이썬과 R 정답이 서로 일치해야 빌드가 통과합니다. `anscombe`, `attitude`, `longley` 는 R 기본 `datasets` 패키지의 자료(longley 는 열 이름만 짧게 바꿈)이고, `reg_*.csv` 는 `tools/gen_reg.mjs` 로 만든 가상 자료입니다.
- 그래프 문제는 파이썬 `matplotlib`, R `ggplot2`·기본 그래프를 씁니다. 그림 모양이 아니라 그래프에 담긴 데이터(와 문제에서 요구한 제목·축 이름·범례)를 비교해 채점합니다. 한글 글꼴은 NanumGothic(OFL, `site/vendor/fonts/`)입니다.
- R 패키지는 `site/vendor/webr-repo/` 에 미리 받아 둔 것만 쓸 수 있습니다. 새 패키지를 넣으려면 `https://repo.r-wasm.org/bin/emscripten/contrib/4.6/` 에서 해당 `.tgz` 와 의존 패키지를 받아 같은 폴더에 두고 `PACKAGES`, `PACKAGES.gz` 에 항목을 추가합니다.
- 첫 실행은 엔진을 불러오느라 느립니다. (R 은 특히 오래 걸림)
