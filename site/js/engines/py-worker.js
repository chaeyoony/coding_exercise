import { loadPyodide } from '../../vendor/pyodide.mjs';

let py = null;
let fontReady = false;
let liteReady = false;
const LITE = ['lite_core.py', 'torch/__init__.py', 'tensorflow/__init__.py', 'keras/__init__.py'];

// 진짜 PyTorch·TensorFlow 는 브라우저에서 못 돌려서, 같은 문법의 연습용 엔진(site/py/lite)을 넣어 준다
// (따라가기는 코드를 문자열로 감싸 보내서 줄바꿈이 \\n 글자로 들어 있다)
async function ensureLite(text) {
  if (liteReady || !/(^|["';]|\\n)\s*(import|from)\s+(torch|tensorflow|keras)\b/m.test(text)) return;
  await ensurePackages(['numpy']);
  const texts = await Promise.all(LITE.map(async f => {
    const res = await fetch(new URL('../../py/lite/' + f, import.meta.url));
    if (!res.ok) throw new Error('연습용 엔진을 불러오지 못했어요: ' + f);
    return res.text();
  }));
  for (const d of ['torch', 'tensorflow', 'keras']) py.FS.mkdirTree('/lite/' + d);
  LITE.forEach((f, i) => py.FS.writeFile('/lite/' + f, texts[i]));
  py.runPython("import sys, importlib\nif '/lite' not in sys.path: sys.path.insert(0, '/lite')\nimportlib.invalidate_caches()");
  liteReady = true;
}
const loaded = new Set();

async function ensurePackages(pkgs) {
  const need = (pkgs || []).filter(p => !loaded.has(p));
  if (!need.length) return;
  await py.loadPackage(need);
  need.forEach(p => loaded.add(p));
}

// 문제에 딸린 진짜 파일(site/files)을 엔진 안에 넣어 준다. 실행할 때마다 원본으로 되돌린다
const fileCache = {};
async function putFiles(names) {
  await Promise.all((names || []).map(async n => {
    if (!fileCache[n]) {
      const res = await fetch(new URL('../../files/' + n, import.meta.url));
      if (!res.ok) throw new Error('파일을 불러오지 못했어요: ' + n);
      fileCache[n] = new Uint8Array(await res.arrayBuffer());
    }
    py.FS.writeFile(n, fileCache[n]);
  }));
}

self.onmessage = async e => {
  const { id, type, payload } = e.data;
  try {
    if (type === 'init') {
      py = await loadPyodide({ indexURL: new URL('../../vendor/', import.meta.url).href });
      const helpers = await (await fetch(new URL('../../py/helpers.py', import.meta.url))).text();
      py.runPython(helpers);
      py.runPython('import sys\nsys.setrecursionlimit(300)');
      postMessage({ id, ok: true });
      return;
    }
    const pkgs = [...(payload.packages || [])];
    if (Object.keys(payload.datasets || {}).length) pkgs.push('pandas');
    // 엑셀은 pandas 가 openpyxl 을 몰래 불러 쓰기 때문에 import 문만 봐서는 알 수 없다
    if ((payload.files || []).some(f => f.endsWith('.xlsx')) || /read_excel|to_excel|ExcelWriter|ExcelFile/.test(payload.code || '')) pkgs.push('openpyxl');
    await ensurePackages(pkgs);
    await putFiles(payload.files);
    // 코드에 적힌 import 를 보고 필요한 패키지를 마저 불러온다 (문법 오류는 실행할 때 알려 준다)
    const text = [payload.setup, payload.prelude, payload.code].filter(Boolean).join('\n');
    await ensureLite(text);
    try { await py.loadPackagesFromImports(text, { messageCallback: () => {} }); } catch { /* noop */ }
    if (type === 'chart' && !fontReady) {   // 그래프의 한글이 네모(□)로 깨지지 않게 글꼴을 넣는다
      const buf = await (await fetch(new URL('../../vendor/fonts/NanumGothic.ttf', import.meta.url))).arrayBuffer();
      py.FS.writeFile('/tmp/NanumGothic.ttf', new Uint8Array(buf));
      fontReady = true;
    }
    const fnName = { table: 'run_table', tests: 'run_tests', script: 'run_script', chart: 'run_chart' }[type];
    const fn = py.globals.get(fnName);
    const csvs = JSON.stringify(payload.datasets || {});
    const out = type === 'table' || type === 'chart' ? fn(payload.code, csvs)
      : type === 'script' ? fn(payload.code, payload.prelude || '', csvs)
      : fn(payload.code, JSON.stringify(payload.calls), csvs, payload.setup || '');
    fn.destroy();
    postMessage({ id, ok: true, result: JSON.parse(out) });
  } catch (err) {
    postMessage({ id, ok: false, error: String(err && err.message || err) });
  }
};
