(() => {
  if (location.hostname !== 'th4nhh4i.github.io' || window.top !== window.self) return;
  const key = 'th4nhh4i_io_visitors_e73b12';
  const output = document.querySelector('[data-visitors]');

  async function update() {
    // A timed-out hit may already have reached the server. Never increment twice.
    const counted = localStorage.getItem(key) !== null;
    if (counted && !output) return;
    if (!counted) localStorage.setItem(key, 'pending');
    const action = counted ? 'get' : 'hit';
    const response = await fetch('https://countapi.mileshilliard.com/api/v1/' + action + '/' + key, {
      credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store',
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) return;
    const total = Number((await response.json()).value);
    if (!Number.isSafeInteger(total) || total < 1) return;
    localStorage.setItem(key, '1');
    if (output) {
      output.textContent = total.toLocaleString('vi-VN') + ' trình duyệt đã truy cập';
      output.title = 'Mỗi hồ sơ trình duyệt được tính một lần cho đến khi xóa dữ liệu trang';
      output.style.cssText = 'display:block;font-size:12px;line-height:1.7;color:var(--purple,inherit)';
      output.hidden = false;
    }
  }

  function start() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', start);
    const task = navigator.locks ? navigator.locks.request(key, update) : update();
    task.catch(() => {}); // Storage or service unavailable: leave the footer unchanged.
  }
  document.addEventListener('visibilitychange', start);
  start();
})();
