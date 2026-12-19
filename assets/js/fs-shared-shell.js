(() => {
  const header = document.querySelector('[data-fs-shared-header]');
  if (!header) return;
  const toggle = header.querySelector('.menu-toggle');
  const panel = header.querySelector('.site-header__panel');
  const mobileMenu = matchMedia('(max-width: 1024px)');
  const autoHide = matchMedia('(max-width: 768px), (max-width: 1024px) and (max-height: 520px) and (orientation: landscape)');
  const ru = document.documentElement.lang.toLowerCase().startsWith('ru');
  const top = () => {
    const scroller = document.scrollingElement;
    return Math.max(0, Math.min(scrollY, scroller.scrollHeight - scroller.clientHeight));
  };
  let low = top(), high = low, queued = false;
  const measure = () => document.documentElement.style.setProperty('--fs-qb-header-height', header.getBoundingClientRect().height + 'px');
  const hasFocus = () => header.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
  const reveal = () => {
    header.classList.remove('is-hidden-mobile');
    low = high = top();
  };
  function toggleMenu(open, focus = false) {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', ru ? (open ? 'Закрыть меню' : 'Открыть меню') : (open ? 'Close menu' : 'Open menu'));
    panel.hidden = !open;
    reveal();
    if (focus) toggle.focus({preventScroll: true});
  }
  const update = () => {
    queued = false;
    const y = top();
    const compact = header.classList.contains('is-scrolled') ? y > 8 : y > 32;
    // Keep the mobile bar height stable; compaction itself changes the scroll anchor.
    header.classList.toggle('is-scrolled', !autoHide.matches && compact);
    if (!autoHide.matches || header.classList.contains('is-open') || hasFocus() || y < 20) return reveal();
    if (header.classList.contains('is-hidden-mobile')) {
      high = Math.max(high, y);
      if (high - y >= 8) reveal();
    } else {
      low = Math.min(low, y);
      if (y > 96 && y - low >= 24) {
        header.classList.add('is-hidden-mobile');
        high = y;
      }
    }
  };
  const schedule = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  const reset = () => {
    if (!mobileMenu.matches) toggleMenu(false);
    reveal();
    measure();
    schedule();
  };
  header.classList.add('fs-header-ready');
  if (document.body.classList.contains('service-page--quickbooks-hero')) document.documentElement.classList.add('fs-qb-header-audit');
  toggleMenu(false);
  measure();
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('pageshow', reset);
  mobileMenu.addEventListener('change', reset);
  autoHide.addEventListener('change', reset);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(header);
  toggle.addEventListener('click', () => toggleMenu(!header.classList.contains('is-open')));
  header.addEventListener('focusin', reveal);
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('is-open')) {
      event.preventDefault();
      toggleMenu(false, true);
    }
  });
  panel.addEventListener('click', event => {
    if (event.target.closest('a')) toggleMenu(false);
  });
})();
