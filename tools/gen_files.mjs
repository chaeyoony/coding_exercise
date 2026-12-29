// site/files 의 원본 파일을 읽어 화면에 보여 줄 앞부분(index.json)을 만든다. 파일을 바꾸면 다시 실행한다
import fs from 'node:fs';
const dir = new URL('../site/files/', import.meta.url), out = {};
for (const n of fs.readdirSync(dir).filter(n => n !== 'index.json').sort()) {
  const buf = fs.readFileSync(new URL(n, dir)), text = buf.toString('utf8');
  const lines = text.split(/\r?\n/);
  const o = { kb: Math.max(1, Math.round(buf.length / 1024)) };
  if (n.endsWith('.xlsx')) Object.assign(o, { head: '(엑셀 파일은 메모장으로 열면 글자가 깨져 보여요. pandas 로 읽어 보세요)', note: '시트 1개: Sheet1' });
  else if (n.endsWith('.json')) Object.assign(o, { head: text.slice(0, 520) + ' …', note: '한 줄로 길게 이어진 JSON' });
  else Object.assign(o, { head: lines.slice(0, 6).map(l => l.slice(0, 200)).join('\n') + (lines.length > 7 ? '\n…' : ''), note: `전체 ${lines.filter(Boolean).length.toLocaleString()}줄 (첫 줄은 열 이름)` });
  out[n] = o;
}
fs.writeFileSync(new URL('index.json', dir), JSON.stringify(out, null, 1) + '\n');
