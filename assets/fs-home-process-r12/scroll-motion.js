/* Financial Stream homepage. Decorative, one-shot motion only when its own target is in view. */
(() => {
  'use strict';
  const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  if (!media || media.matches || !('IntersectionObserver' in window) ||
      !('requestAnimationFrame' in window)) return;

  const handset = window.matchMedia?.('screen and (max-width: 980px), screen and (max-height: 500px)');
  const isMobileFiling = s => s.kind === 'filing' && handset?.matches;
  const proof = '[data-r11-proof-strip] [data-proof-card]';
  const list = [
    [proof, 'proof', '[data-r11-proof-strip]'],
    ['#services .service-bucket__head', 'service', '#services'],
    ['#reporting-filing .filing-record', 'filing', '#reporting-filing'],
    ['#resources .resource-compact-card', 'resource', '#resources'],
  ];
  const nodes = new Map();
  const groupClock = new Map();
  const observer = new IntersectionObserver(onIntersect, { threshold: [0, .16, .3, .48, .7] });
  let frame = 0;

  for (const [selector, kind, group] of list) {
    for (const el of document.querySelectorAll(selector)) {
      const value = kind === 'proof' ? el.querySelector('[data-proof-value]') : null;
      const target = value ? Number(value.dataset.proofValue) : null;
      const s = { el, kind, group, value, target, on: false, started: false, done: false, elapsed: 0, last: null };
      nodes.set(el, s);
      observer.observe(el);
      // Only prepare proof cards that start below the fold. Never dim content
      // already visible on restored scroll position or at a tall viewport.
      if (kind === 'proof' && el.getBoundingClientRect().top >= window.innerHeight) {
        s.armed = true;
        el.setAttribute('data-r11-proof-armed', '');
      }
    }
  }

  function wake() {
    if (!frame && !document.hidden && !media.matches) frame = requestAnimationFrame(tick);
  }

  function onIntersect(entries) {
    for (const entry of entries) {
      const s = nodes.get(entry.target);
      if (!s || s.done) continue;
      const adequate = entry.intersectionRatio >= .48 ||
        (entry.intersectionRatio >= .16 &&
         entry.intersectionRect.height >= 85 &&
         entry.intersectionRect.width >= entry.boundingClientRect.width / 2);
      // Mobile records wait until a real reading-sized part is on screen. On
      // a short landscape viewport use a fraction, not the entire tall section.
      s.on = entry.isIntersecting && (isMobileFiling(s)
        ? entry.intersectionRatio >= .3 && entry.intersectionRect.height >= Math.min(64, entry.boundingClientRect.height * .7)
        : adequate);
      if (!s.on) s.last = null;
    }
    wake();
  }

  function finish(s) {
    s.done = true;
    s.el.removeAttribute('data-r11-proof-armed');
    if (s.value && s.original != null) s.value.textContent = s.original;
    observer.unobserve(s.el);
  }

  function begin(s, now) {
    s.started = true;
    groupClock.set(s.group, now);
    s.el.removeAttribute('data-r11-proof-armed');
    if (s.armed) s.el.setAttribute('data-r11-proof-play', '');
    s.el.setAttribute('data-r11-arrived', s.kind);
    if (s.kind === 'filing') s.el.setAttribute('data-r9-seen', '');
    if (!s.value || !Number.isFinite(s.target) || s.target <= 0) {
      finish(s);
      return;
    }
    s.original = s.value.textContent;
    const label = document.createElement('span');
    label.className = 'fs-r11-number-accessible';
    label.textContent = s.original;
    s.value.before(label);
    s.value.setAttribute('aria-hidden', 'true');
    s.prefix = s.value.dataset.proofPrefix || '';
    s.suffix = s.value.dataset.proofSuffix || '';
    s.value.textContent = s.prefix + '0' + s.suffix;
  }

  function tick(now) {
    frame = 0;
    if (document.hidden || media.matches) return;
    let busy = false;
    for (const s of nodes.values()) {
      if (!s.on || s.done) continue;
      if (!s.started && isMobileFiling(s)) {
        // Intersection callbacks are asynchronous. If a rapid flick passed over
        // this record while another tab was animating, do not spend it off-screen.
        const bounds = s.el.getBoundingClientRect();
        if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) {
          s.on = false;
          continue;
        }
      }
      const gap = s.kind === 'proof' ? 190 : (isMobileFiling(s) ? 172 : 110);
      if (!s.started && now - (groupClock.get(s.group) ?? -Infinity) >= gap) {
        begin(s, now);
      }
      if (s.done) continue;
      busy = true;
      if (!s.started) continue;
      // Count only while visible. Do not consume the entrance interval or the count offscreen.
      if (s.last != null) s.elapsed += Math.min(48, now - s.last);
      s.last = now;
      const fraction = Math.max(0, Math.min(1, (s.elapsed - 370) / 1040));
      if (fraction >= 1) {
        finish(s);
      } else {
        const value = s.prefix + Math.round(s.target * (1 - (1 - fraction) ** 3)) + s.suffix;
        if (s.value.textContent !== value) s.value.textContent = value;
      }
    }
    if (busy) wake();
  }

  document.addEventListener('visibilitychange', () => {
    for (const s of nodes.values()) s.last = null;
    wake();
  });
  // A motion preference changed during counting must leave a complete, readable result.
  media.addEventListener?.('change', () => {
    if (!media.matches) return;
    for (const s of nodes.values()) finish(s);
    observer.disconnect();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  });
})();
