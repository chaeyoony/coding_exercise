import { loadPyodide } from '../../vendor/pyodide.mjs';

let py = null;
let fontReady = false;
const loaded = new Set();

async function ensurePackages(pkgs) {
  const need = (pkgs || []).filter(p => !loaded.has(p));
  if (!need.length) return;
  await py.loadPackage(need);
  need.forEach(p => loaded.add(p));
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
    await ensurePackages(pkgs);
    // 코드에 적힌 import 를 보고 필요한 패키지를 마저 불러온다 (문법 오류는 실행할 때 알려 준다)
    try { await py.loadPackagesFromImports([payload.setup, payload.prelude, payload.code].filter(Boolean).join('\n'), { messageCallback: () => {} }); } catch { /* noop */ }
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
