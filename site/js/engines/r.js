import { WebR, ChannelType } from '../../vendor/webr/webr.js';

const TIMEOUT = 30000;
let webR = null, ready = null;
const installed = new Set();
const enc = new TextEncoder();

async function init(status) {
  status?.('R 엔진을 불러오는 중… (처음 한 번은 1분 가까이 걸릴 수 있어요)');
  webR = new WebR({
    baseUrl: new URL('../../vendor/webr/', import.meta.url).href,
    channelType: ChannelType.PostMessage,
    repoUrl: new URL('../../vendor/webr-repo/', import.meta.url).href,   // dplyr 등 패키지는 사이트 안에 포함
  });
  await webR.init();
  const helpers = await (await fetch(new URL('../../r/helpers.R', import.meta.url))).text();
  await webR.evalRVoid(helpers);
  try { await webR.FS.mkdir('/tmp/data'); } catch (e) { /* 이미 있음 */ }
}

async function writeData(datasets) {
  const old = (await webR.FS.lookupPath('/tmp/data')).contents ?? {};
  for (const name of Object.keys(old)) { try { await webR.FS.unlink('/tmp/data/' + name); } catch (e) { /* ignore */ } }
  for (const [name, text] of Object.entries(datasets || {})) {
    await webR.FS.writeFile(`/tmp/data/${name}.csv`, enc.encode(text));
  }
}

// 문제에 딸린 진짜 파일(site/files)을 R 의 작업 폴더에 넣는다. 실행할 때마다 원본으로 되돌린다
const fileCache = {};
async function putFiles(names) {
  for (const n of names || []) {
    if (!fileCache[n]) {
      const res = await fetch(new URL('../../files/' + n, import.meta.url));
      if (!res.ok) throw new Error('파일을 불러오지 못했어요: ' + n);
      fileCache[n] = new Uint8Array(await res.arrayBuffer());
    }
    await webR.FS.writeFile('/home/web_user/' + n, fileCache[n].slice());   // 넘긴 버퍼는 엔진이 가져가므로 복사본을 준다
  }
}

const rq = s => '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';

// 그래프를 그리면서 동시에 화면 그림(PNG)을 받아 온다. 채점에 쓰는 데이터는 R 쪽에서 JSON 으로 돌려준다.
async function runChartR() {
  const shelter = await new webR.Shelter();
  try {
    const cap = await shelter.captureR('.run_chart("/tmp/data", "/tmp/user.R")', { captureGraphics: { width: 560, height: 400 } });
    const res = JSON.parse((await cap.result.toArray())[0]);
    const img = cap.images[cap.images.length - 1];
    if (!res.error && img) {
      const cv = document.createElement('canvas');
      cv.width = img.width; cv.height = img.height;
      const g = cv.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
      g.drawImage(img, 0, 0);
      res.png = cv.toDataURL('image/png').split(',')[1];
    }
    return res;
  } finally { shelter.purge(); }
}

async function run(kind, p, status) {
  try {
    if (!webR) ready = init(status);
    await ready;
    const need = (p.packages || []).filter(x => !installed.has(x));
    if (need.length) {
      status?.(`R 패키지(${need.join(', ')})를 불러오는 중… (처음 한 번만)`);
      await webR.installPackages(need, { quiet: true });
      need.forEach(x => installed.add(x));
    }
    status?.('실행 중…');
    const job = (async () => {
      await writeData(p.datasets);
      await putFiles(p.files);
      await webR.FS.writeFile('/tmp/user.R', enc.encode(p.code));
      let call;
      if (kind === 'script') {
        await webR.FS.writeFile('/tmp/user.R', enc.encode((p.prelude ? p.prelude + '\n' : '') + p.code));
        call = `.run_script("/tmp/data", "/tmp/user.R")`;
      } else if (kind === 'chart') call = '';
      else if (kind === 'table') call = `.run_table("/tmp/data", "/tmp/user.R")`;
      else {
        await webR.FS.writeFile('/tmp/calls.txt', enc.encode(p.calls.join('\n')));
        call = `.run_tests("/tmp/data", "/tmp/user.R", "/tmp/calls.txt")`;
      }
      if (kind === 'chart') return runChartR();
      return JSON.parse(await webR.evalRString(call));
    })();
    const timer = new Promise((_, rej) => setTimeout(() => rej(new Error('TIMEOUT')), TIMEOUT));
    const r = await Promise.race([job, timer]);
    if (r.error) return { ok: false, error: r.error, stdout: r.stdout };
    return { ok: true, ...r };
  } catch (e) {
    if (e.message === 'TIMEOUT') {
      try { webR.close(); } catch (x) { /* ignore */ }
      webR = null; ready = null; installed.clear();
      return { ok: false, error: '실행 시간이 너무 오래 걸려요. 무한 반복이 있는지 확인해 보세요. (엔진을 다시 시작했어요)', stdout: '' };
    }
    return { ok: false, error: '엔진 오류: ' + (e.message || e), stdout: '' };
  }
}

export const rEngine = {
  label: 'R 엔진',
  async ensure(status) { if (!webR) ready = init(status); await ready; },
  runTable: (p, status) => run('table', p, status),
  runTests: (p, status) => run('tests', p, status),
  runScript: (p, status) => run('script', p, status),
  runChart: (p, status) => run('chart', p, status),
};
