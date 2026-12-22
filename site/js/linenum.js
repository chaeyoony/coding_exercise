// 코드 입력란 왼쪽에 줄 번호를 붙인다. 오류 메시지의 "N번째 줄"을 바로 찾을 수 있게.
// 반환하는 함수는 코드에서 textarea.value 를 직접 바꾼 뒤에 불러 준다 (input 이벤트가 안 생기므로).
export function addLineNumbers($ta) {
  const box = document.createElement('div');
  box.className = 'editor';
  const gutter = document.createElement('div');
  gutter.className = 'gutter';
  gutter.setAttribute('aria-hidden', 'true');
  const nums = document.createElement('pre');
  gutter.append(nums);
  $ta.setAttribute('wrap', 'off');   // 긴 줄이 접히면 번호가 어긋난다
  $ta.replaceWith(box);
  box.append(gutter, $ta);
  let count = 0;
  const scroll = () => { nums.style.transform = `translateY(${-$ta.scrollTop}px)`; };
  const update = () => {
    const n = $ta.value.split('\n').length;
    if (n !== count) {
      count = n;
      nums.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n');
      box.style.setProperty('--digits', Math.max(2, String(n).length));
    }
    scroll();
  };
  $ta.addEventListener('input', update);
  $ta.addEventListener('scroll', scroll);
  update();
  return update;
}
