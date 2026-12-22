/* Financial Stream: the reading line follows the five existing steps, never the reverse. */
(() => {
  'use strict';
  const stack = document.querySelector('#how-we-work .process-stack');
  const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  if (!stack || !media || !window.requestAnimationFrame) return;
  const steps = Array.from(stack.querySelectorAll('.process-card'));
  const pins = steps.map(step => step.querySelector('.process-card__number'));
  if (pins.length !== 5 || pins.some(pin => !pin)) return;

  const rail = document.createElement('span');
  rail.className = 'fs-r12-process-rail';
  rail.setAttribute('aria-hidden', 'true');
  const ink = document.createElement('span');
  ink.className = 'fs-r12-process-ink';
  rail.append(ink);
  // Like the numbered markers, the track is decorative. Do not add non-li
  // descendants to the ordered list itself or affect keyboard traversal.
  const workflow = stack.parentElement;
  if (!workflow) return;
  workflow.append(rail);
  let frame = 0, active = -1, priorScale = -1;
  let geometry = null, needMeasure = true;
  const clamp = (v, min, max) => Math.max(min,Math.min(v,max));

  function queue() {
    if (!frame && !media.matches && !document.hidden) frame = window.requestAnimationFrame(draw);
  }
  function invalidate() { needMeasure = true; queue(); }

  function clear() {
    stack.removeAttribute('data-r12-rail-ready');
    if (active >= 0) steps[active].removeAttribute('data-r12-active');
    active = -1;
    priorScale = -1;
  }

  function measure(stackRect) {
    const wrapper = workflow.getBoundingClientRect();
    const boxes = pins.map(pin => pin.getBoundingClientRect());
    const centers = boxes.map(rect => rect.top + rect.height / 2 - stackRect.top);
    const total = centers.at(-1) - centers[0];
    const x = boxes[0].left + boxes[0].width / 2;
    const aligned = boxes.every(rect => rect.width > 0 && Math.abs(rect.left + rect.width / 2 - x) < 3);
    if (!aligned || total < 1 || centers.some((v,i) => i > 0 && v <= centers[i-1])) return null;
    rail.style.left = (x-wrapper.left).toFixed(2)+'px';
    rail.style.top = (stackRect.top + centers[0] - wrapper.top).toFixed(2)+'px';
    rail.style.height = total.toFixed(2)+'px';
    return {centers,total};
  }

  function draw() {
    frame = 0;
    if (media.matches || document.hidden) return;
    const rect = stack.getBoundingClientRect();
    if (needMeasure || !geometry) {
      needMeasure = false;
      geometry = measure(rect);
      if (!geometry) { clear(); return; }
    }
    const { centers, total } = geometry;
    const viewport = document.documentElement.clientHeight || window.innerHeight;
    const position = viewport * .72 - rect.top;
    const scale = Math.round(clamp((position-centers[0])/total,0,1) * 1000) / 1000;
    let next = -1;
    for (let i=0; i<centers.length && position >= centers[i]; i++) next=i;
    if (next !== active) {
      if (active >= 0) steps[active].removeAttribute('data-r12-active');
      if (next >= 0) steps[next].setAttribute('data-r12-active','');
      active=next;
    }
    if (scale !== priorScale) {
      ink.style.transform = 'scaleY('+scale+')';
      priorScale = scale;
    }
    if (!stack.hasAttribute('data-r12-rail-ready')) stack.setAttribute('data-r12-rail-ready','');
  }

  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',invalidate,{passive:true});
  window.addEventListener('pageshow',invalidate);
  document.addEventListener('visibilitychange',invalidate);
  const onPreference = () => {
    if (media.matches) {
      if (frame) window.cancelAnimationFrame(frame);
      frame=0;
      clear();
    } else invalidate();
  };
  if (media.addEventListener) media.addEventListener('change',onPreference);
  else media.addListener?.(onPreference);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(invalidate);
    observer.observe(stack);
    pins.forEach(pin=>observer.observe(pin));
  }
  if (document.fonts?.ready) document.fonts.ready.then(invalidate);
  invalidate();
})();
