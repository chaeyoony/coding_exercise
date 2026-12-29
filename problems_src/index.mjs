import sql from './sql.mjs';
import sql2 from './sql2.mjs';
import sql3 from './sql3.mjs';
import python from './python.mjs';
import python2 from './python2.mjs';
import python3 from './python3.mjs';
import python4 from './python4.mjs';
import ds from './ds.mjs';
import ds2 from './ds2.mjs';
import ds3 from './ds3.mjs';
import pycourse1 from './pycourse1.mjs';
import pycourse2 from './pycourse2.mjs';
import pycourse3 from './pycourse3.mjs';
import pybasic from './pybasic.mjs';
import pyfunc from './pyfunc.mjs';
import pyfunc2 from './pyfunc2.mjs';
import pyclass from './pyclass.mjs';
import pylater from './pylater.mjs';
import pyproject from './pyproject.mjs';
import rmore from './rmore.mjs';
import pyclass11 from './pyclass11.mjs';
import pyclass11b from './pyclass11b.mjs';
import rstats from './rstats.mjs';
import pylambda from './pylambda.mjs';
import dsml from './dsml.mjs';
import dsdl from './dsdl.mjs';
import pyquiz from './pyquiz.mjs';
import pyquiz2 from './pyquiz2.mjs';
import pywb from './pywb.mjs';
import pywbquiz from './pywbquiz.mjs';
import pyerr from './pyerr.mjs';
import pynumpy from './pynumpy.mjs';
import pyprac from './pyprac.mjs';
import rerr from './rerr.mjs';
import r from './r.mjs';
import r2 from './r2.mjs';
import r3 from './r3.mjs';
import r4 from './r4.mjs';
import rmatrix from './rmatrix.mjs';
import rclean from './rclean.mjs';
import rproj4 from './rproj4.mjs';
import dspandas from './dspandas.mjs';
import dsstats from './dsstats.mjs';
import { mpairDs, mpairR } from './mpair.mjs';
import { mtextDs, mtextR } from './mtext.mjs';
import { vizDs, vizR } from './mviz.mjs';
import dspro from './dspro.mjs';
import { mregDs, mregR } from './mreg.mjs';
import pracNumpy from './prac_numpy.mjs';
import pracPandas from './prac_pandas.mjs';
import pracSklearn from './prac_sklearn.mjs';
import pracDl from './prac_dl.mjs';
import pracMlIntro from './prac_mlintro.mjs';
import pracScipy from './prac_scipy.mjs';
import pracDlIntro from './prac_dlintro.mjs';
import pracModels from './prac_models.mjs';
import pracPdIntro from './prac_pdintro.mjs';
import pracReal from './prac_real.mjs';
import pracRealR from './prac_realr.mjs';

// 확장 문제는 id 가 없는 원본이라 여기서 순서대로 번호를 붙인다. (순서를 바꾸면 번호가 달라지니 새 문제는 맨 뒤에 추가)
const numbered = (list, prefix, start) => list.map((x, i) => ({ ...x, id: `${prefix}-${String(start + i).padStart(3, '0')}` }));

// 단원 이름·언어 옮기기. 문제 번호(id)는 그대로라 풀었던 기록이 유지된다.
// NumPy 는 데이터 분석의 출발점이라 파이썬 탭에서 데이터사이언스 탭으로 옮겼다.
const MOVE = {
  '14강 NumPy ① 배열 만들기·속성': ['ds', 'NumPy ① 배열 만들기·속성'],
  '14강 NumPy ② 인덱싱·슬라이싱·모양 바꾸기': ['ds', 'NumPy ② 인덱싱·슬라이싱·모양 바꾸기'],
  '14강 NumPy ③ 연산·집계·브로드캐스팅': ['ds', 'NumPy ③ 연산·집계·브로드캐스팅'],
  '14강 NumPy ④ 불리언 배열·종합': ['ds', 'NumPy ④ 불리언 배열·종합'],
  '연습문제 14강 모듈과 NumPy': ['ds', 'NumPy ⑤ 연습문제'],
  '데이터 분석': ['ds', 'pandas 종합 연습 (분석)'],
  '데이터 정제': ['ds', 'pandas 종합 연습 (정제)'],
  '통계': ['ds', '통계 기초 계산'],
  '머신러닝': ['ds', '머신러닝 종합 연습'],
  '딥러닝': ['ds', '딥러닝 기초 계산'],
};
// 뒤쪽 종합 연습에 있던 쉬운 문제를 입문 단원의 '혼자 해 보기'로 옮긴다 (번호는 그대로)
const MOVE_ID = {
  'ds-201': 'ML 입문 ③ 나누고 채점하기', 'ds-202': 'ML 입문 ② 첫 모델: fit 과 predict', 'ds-208': 'ML 입문 ② 첫 모델: fit 과 predict',
  'ds-203': 'ML 입문 ⑤ 모델 바꿔 끼우기', 'ds-453': 'ML 입문 ④ 숫자 맞히기 vs 종류 맞히기',
  // scikit-learn 모델을 써 보는 문제는 그 모델을 처음 배우는 단원 끝으로
  'ds-520': '모델 알기 ① 선형 회귀와 릿지', 'ds-517': '모델 알기 ② 로지스틱 회귀', 'ds-518': '모델 알기 ③ K-최근접 이웃 (KNN)', 'ds-536': '모델 알기 ④ 결정 트리', 'ds-537': '모델 알기 ⑤ 랜덤 포레스트', 'ds-519': '모델 알기 ⑦ 나이브 베이즈와 SVM', 'ds-542': '모델 알기 ⑧ K-평균: 답 없이 묶기',
};
const move = p => (MOVE_ID[p.id] ? { ...p, category: MOVE_ID[p.id] } : MOVE[p.category] && p.track !== 'r' ? { ...p, track: MOVE[p.category][0], category: MOVE[p.category][1] } : p);

// 종강: 파이썬 퀴즈(OX·객관식·출력 예측)는 목록에서 뺀다. 번호는 위에서 이미 붙였으니 다른 문제의 id 는 그대로다.
// (원본 파일은 남겨 두었으니 다시 쓰려면 아래 filter 만 지우면 된다)
export default [
  ...sql, ...sql2, ...sql3,
  ...python, ...python2, ...numbered([...python3, ...python4], 'py', 24),
  ...numbered([...pycourse1, ...pycourse2, ...pycourse3, ...pybasic, ...pyfunc, ...pyfunc2, ...pyclass, ...pylater, ...pyproject, ...pyclass11, ...pyclass11b, ...pylambda, ...pyquiz, ...pyquiz2, ...pywb, ...pywbquiz, ...pyerr, ...pynumpy, ...pyprac], 'py', 128),
  ...ds, ...ds2, ...numbered(ds3, 'ds', 401), ...numbered(dsml, 'ds', 501), ...numbered(dsdl, 'ds', 601), ...numbered(dspandas, 'ds', 701), ...numbered(dsstats, 'ds', 801), ...numbered(mpairDs, 'ds', 901), ...numbered(mtextDs, 'ds', 931), ...numbered(vizDs, 'ds', 961), ...numbered(dspro, 'ds', 1001), ...numbered(mregDs, 'ds', 1101),
  ...numbered(pracNumpy, 'ds', 1201), ...numbered(pracPandas, 'ds', 1251), ...numbered(pracSklearn, 'ds', 1311), ...numbered(pracDl, 'ds', 1351), ...numbered(pracMlIntro, 'ds', 1401), ...numbered(pracScipy, 'ds', 1431), ...numbered(pracDlIntro, 'ds', 1481), ...numbered(pracModels, 'ds', 1521), ...numbered(pracPdIntro, 'ds', 1561), ...numbered(pracReal, 'ds', 1636),
  ...r, ...r2, ...numbered([...r3, ...r4], 'r', 301), ...numbered(rmore, 'r', 501), ...numbered(rstats, 'r', 601), ...numbered(rerr, 'r', 701), ...numbered([...rmatrix, ...rclean, ...rproj4], 'r', 801), ...numbered(mpairR, 'r', 1001), ...numbered(mtextR, 'r', 1031), ...numbered(vizR, 'r', 1061), ...numbered(mregR, 'r', 1101), ...numbered(pracRealR, 'r', 1171),
].map(move).filter(p => !(p.track === 'python' && (p.quiz || p.predict)));
