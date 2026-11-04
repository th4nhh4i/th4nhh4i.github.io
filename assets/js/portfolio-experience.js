(() => {
  const root = document.documentElement;
  const body = document.body;
  const loader = document.querySelector('.portfolio-loader');
  const skip = loader?.querySelector('.loader-skip');
  const word = loader?.querySelector('.loader-word');
  const count = loader?.querySelector('.loader-count');
  const header = document.querySelector('.site-header');
  const role = document.querySelector('[data-role-cycle]');
  const gallery = document.querySelector('.gallery-showcase');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motionOff = () => reduced.matches || root.classList.contains('motion-reduced');

  let loaderFrame = 0;
  function finishLoading() {
    cancelAnimationFrame(loaderFrame);
    body.classList.remove('is-loading');
    try { sessionStorage.setItem('th4nhh4i-intro-seen', '1'); } catch { /* Optional storage. */ }
  }
  let seen = false;
  try { seen = sessionStorage.getItem('th4nhh4i-intro-seen') === '1'; } catch { /* Optional storage. */ }
  const deepLink = Boolean(location.hash && location.hash !== '#home');
  const skipIntro = new URLSearchParams(location.search).has('skipIntro');
  if (loader && !seen && !motionOff() && !deepLink && !skipIntro) {
    body.classList.add('is-loading');
    const words = ['Quan sát', 'Điều tra', 'Bảo vệ'];
    const start = performance.now();
    const duration = 1500;
    let shown = -1;
    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const step = Math.min(2, Math.floor(progress * 3));
      if (step !== shown) { word.textContent = words[step]; shown = step; }
      count.textContent = String(Math.round(progress * 100)).padStart(3, '0');
      loader.style.setProperty('--load-progress', progress);
      if (progress < 1) loaderFrame = requestAnimationFrame(tick);
      else setTimeout(finishLoading, 130);
    }
    loaderFrame = requestAnimationFrame(tick);
    skip?.addEventListener('click', finishLoading, { once: true });
    reduced.addEventListener('change', () => { if (reduced.matches) finishLoading(); });
  }

  if (role) {
    const roles = ['Purple Team', 'Digital Forensics', 'CTF'];
    let index = 0;
    setInterval(() => {
      if (motionOff() || document.hidden) return;
      index = (index + 1) % roles.length;
      role.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'ease-out'});
      role.textContent = roles[index];
    }, 2600);
  }

  let scrollFrame = 0;
  function onScroll() {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      header?.classList.toggle('is-scrolled', scrollY > 90);
      if (!gallery) return;
      if (motionOff()) {
        gallery.querySelectorAll('.gallery-item').forEach(card => card.style.removeProperty('--gallery-shift'));
        return;
      }
      const box = gallery.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      const progress = Math.max(-1, Math.min(1, (innerHeight / 2 - (box.top + box.height / 2)) / innerHeight));
      gallery.querySelectorAll('.gallery-item').forEach((card, index) => {
        card.style.setProperty('--gallery-shift', `${Math.round(progress * (index % 2 ? -18 : 18))}px`);
      });
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
