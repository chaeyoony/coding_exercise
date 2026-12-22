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

// 확장 문제는 id 가 없는 원본이라 여기서 순서대로 번호를 붙인다. (순서를 바꾸면 번호가 달라지니 새 문제는 맨 뒤에 추가)
const numbered = (list, prefix, start) => list.map((x, i) => ({ ...x, id: `${prefix}-${String(start + i).padStart(3, '0')}` }));

// 종강: 파이썬 퀴즈(OX·객관식·출력 예측)는 목록에서 뺀다. 번호는 위에서 이미 붙였으니 다른 문제의 id 는 그대로다.
// (원본 파일은 남겨 두었으니 다시 쓰려면 아래 filter 만 지우면 된다)
export default [
  ...sql, ...sql2, ...sql3,
  ...python, ...python2, ...numbered([...python3, ...python4], 'py', 24),
  ...numbered([...pycourse1, ...pycourse2, ...pycourse3, ...pybasic, ...pyfunc, ...pyfunc2, ...pyclass, ...pylater, ...pyproject, ...pyclass11, ...pyclass11b, ...pylambda, ...pyquiz, ...pyquiz2, ...pywb, ...pywbquiz, ...pyerr, ...pynumpy, ...pyprac], 'py', 128),
  ...ds, ...ds2, ...numbered(ds3, 'ds', 401), ...numbered(dsml, 'ds', 501), ...numbered(dsdl, 'ds', 601), ...numbered(dspandas, 'ds', 701), ...numbered(dsstats, 'ds', 801), ...numbered(mpairDs, 'ds', 901), ...numbered(mtextDs, 'ds', 931), ...numbered(vizDs, 'ds', 961),
  ...r, ...r2, ...numbered([...r3, ...r4], 'r', 301), ...numbered(rmore, 'r', 501), ...numbered(rstats, 'r', 601), ...numbered(rerr, 'r', 701), ...numbered([...rmatrix, ...rclean, ...rproj4], 'r', 801), ...numbered(mpairR, 'r', 1001), ...numbered(mtextR, 'r', 1031), ...numbered(vizR, 'r', 1061),
].filter(p => !(p.track === 'python' && (p.quiz || p.predict)));
