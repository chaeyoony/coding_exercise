// 진행 상황 저장: 이 브라우저의 localStorage + (선택) 본인 GitHub 비공개 Gist 동기화(sync.js).
// 기기가 여러 개여도 합쳐질 수 있게 풀이/코드/마지막 문제에 시간 기록을 남기고, 합칠 때는 더 최근 것을 쓴다.
const KEY = 'practice-platform:v1';
let mem = { solved: {}, code: {}, last: {}, codeAt: {}, lastAt: {}, prefs: {}, prefsAt: {}, resetAt: {} };
const listeners = [];

function load() {
  try { const s = localStorage.getItem(KEY); if (s) mem = { ...mem, ...JSON.parse(s) }; } catch (e) { /* 저장소를 못 쓰는 환경 */ }
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* ignore */ } }
function save() { persist(); listeners.forEach(f => f()); }
load();

// 초기화한 시각(resetAt)보다 오래된 풀이·코드는 버린다. 시각을 남겨 두어야 다른 기기의 옛 기록이 되살아나지 않는다
function dropOld(id) {
  const t = mem.resetAt[id] || 0;
  let changed = false;
  if (mem.solved[id] && mem.solved[id] <= t) { delete mem.solved[id]; changed = true; }
  if (id in mem.code && (mem.codeAt[id] || 0) <= t) { delete mem.code[id]; delete mem.codeAt[id]; changed = true; }
  return changed;
}

// d(다른 기기/파일의 기록)를 내 기록에 합친다. 바뀐 게 있으면 true
function merge(d) {
  let changed = false;
  for (const [id, ts] of Object.entries(d.resetAt || {})) {
    if (ts > (mem.resetAt[id] || 0)) { mem.resetAt[id] = ts; dropOld(id); changed = true; }
  }
  for (const [id, ts] of Object.entries(d.solved || {})) {
    if (ts <= (mem.resetAt[id] || 0)) continue;
    if (!mem.solved[id]) { mem.solved[id] = ts; changed = true; }
    else if (ts < mem.solved[id]) { mem.solved[id] = ts; changed = true; }
  }
  for (const [id, code] of Object.entries(d.code || {})) {
    const rAt = d.codeAt?.[id] || 0;
    if (mem.resetAt[id] && rAt <= mem.resetAt[id]) continue;
    if (!(id in mem.code) || rAt > (mem.codeAt[id] || 0)) {
      if (mem.code[id] !== code) changed = true;
      mem.code[id] = code; mem.codeAt[id] = rAt;
    }
  }
  for (const [track, id] of Object.entries(d.last || {})) {
    const rAt = d.lastAt?.[track] || 0;
    if (!(track in mem.last) || rAt > (mem.lastAt[track] || 0)) {
      if (mem.last[track] !== id) changed = true;
      mem.last[track] = id; mem.lastAt[track] = rAt;
    }
  }
  for (const [k, v] of Object.entries(d.prefs || {})) {
    const rAt = d.prefsAt?.[k] || 0;
    if (!(k in mem.prefs) || rAt > (mem.prefsAt[k] || 0)) {
      if (mem.prefs[k] !== v) changed = true;
      mem.prefs[k] = v; mem.prefsAt[k] = rAt;
    }
  }
  return changed;
}

// 내 기록 중 d(원격)에 없는 최신 내용이 있는가
function hasNews(d) {
  for (const id of Object.keys(mem.resetAt)) if (mem.resetAt[id] > (d.resetAt?.[id] || 0)) return true;
  for (const id of Object.keys(mem.solved)) if (!d.solved?.[id]) return true;
  for (const id of Object.keys(mem.code)) if (!(id in (d.code || {})) || (mem.codeAt[id] || 0) > (d.codeAt?.[id] || 0)) return true;
  for (const t of Object.keys(mem.last)) if (!(t in (d.last || {})) || (mem.lastAt[t] || 0) > (d.lastAt?.[t] || 0)) return true;
  for (const k of Object.keys(mem.prefs)) if (!(k in (d.prefs || {})) || (mem.prefsAt[k] || 0) > (d.prefsAt?.[k] || 0)) return true;
  return false;
}

// 초기화 직후나 기기 시계가 어긋난 때에도 새 기록이 초기화 시각보다 뒤가 되게 한다
const stamp = id => Math.max(Date.now(), (mem.resetAt[id] || 0) + 1);

export const store = {
  isSolved: id => !!mem.solved[id],
  solvedAt: id => mem.solved[id] || 0,
  markSolved(id) { if (mem.solved[id]) return; mem.solved[id] = stamp(id); save(); },
  hasRecord: id => !!mem.solved[id] || id in mem.code,
  // 이 문제들의 풀이 표시와 작성한 코드를 지운다
  reset(ids) {
    for (const id of ids) {
      if (!mem.solved[id] && !(id in mem.code)) continue;
      mem.resetAt[id] = Math.max(Date.now(), mem.solved[id] || 0, mem.codeAt[id] || 0);
      dropOld(id);
    }
    save();
  },
  getLast: track => mem.last[track],
  setLast(track, id) { if (mem.last[track] === id) return; mem.last[track] = id; mem.lastAt[track] = Date.now(); save(); },
  getPref: (k, dflt) => (k in mem.prefs ? mem.prefs[k] : dflt),
  setPref(k, v) { if (mem.prefs[k] === v) return; mem.prefs[k] = v; mem.prefsAt[k] = Date.now(); save(); },
  getCode: id => mem.code[id],
  setCode(id, code) { if (mem.code[id] === code) return; mem.code[id] = code; mem.codeAt[id] = stamp(id); save(); },
  exportJson: () => JSON.stringify(mem, null, 1),
  // 직접 가져온 백업은 초기화한 문제도 되살린다 (초기화 시각 바로 뒤의 기록으로 넣는다)
  importJson(text) {
    const d = JSON.parse(text);
    const after = (id, ts) => { const r = Math.max(mem.resetAt[id] || 0, d.resetAt?.[id] || 0); return r && ts <= r ? r + 1 : ts; };
    const solved = Object.fromEntries(Object.entries(d.solved || {}).map(([id, ts]) => [id, after(id, ts)]));
    const codeAt = Object.fromEntries(Object.keys(d.code || {}).map(id => [id, after(id, d.codeAt?.[id] || 0)]));
    merge({ ...d, solved, codeAt });
    save();
  },
  // 동기화에서 받은 기록 합치기 (다시 올리지는 않음)
  mergeRemote(d) { const c = merge(d); if (c) persist(); return c; },
  hasNews,
  onChange(fn) { listeners.push(fn); },
};
