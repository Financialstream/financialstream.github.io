/* Financial Stream • Ledger folio. Existing authored copy, progressively enhanced. */
'use strict';
for (const register of document.querySelectorAll('[data-r8-register]')) {
  const stage = register.querySelector('.r8-trust-stage');
  const folio = register.querySelector('[data-r8-folio]');
  const controls = register.querySelector('[data-r8-controls]');
  const index = register.querySelector('[data-r8-buttons]');
  const counter = register.querySelector('[data-r8-count]');
  const prev = register.querySelector('[data-r8-prev]');
  const next = register.querySelector('[data-r8-next]');
  const proof = register.closest('section')?.querySelector('.r8-attestation');
  const quotes = [...register.querySelectorAll('.trust-card--testimonial')];
  if (!stage || !folio || !controls || !index || !counter || !prev || !next || !proof || !quotes.length) continue;
  const ru = document.documentElement.lang.toLowerCase().startsWith('ru');
  const t = ru ? {index:'Отзывы и опыт компании', exp:'Наш опыт', prev:'Предыдущая карточка', next:'Следующая карточка', pause:'Пауза', play:'Продолжить', auto:'Автолистание', help:'Наведите указатель на текст, чтобы приостановить автолистание.', deck:'Карусель', } : {index:'Client reviews and firm experience', exp:'Our experience', prev:'Previous card', next:'Next card', pause:'Pause', play:'Resume', auto:'Auto-advance', help:'Auto-advance pauses while you read under the pointer or use the keyboard.', deck:'Carousel', };
  const fmt = n => String(n).padStart(2,'0');
  const slides = [...quotes,proof];
  const labels = [...quotes.map(q => (q.querySelector('.trust-author')?.textContent || '').split('·')[0].trim()), t.exp];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0, onscreen = false, over = false, focus = false, paused = false, timer = 0;
  let spent = 0, started = null, duration = 0, fillAnimation = null;
  const hasObserver = 'IntersectionObserver' in window;
  function readingTime(el) {
    const words = ((el.querySelector('blockquote') || el).textContent.trim().match(/\S+/g) || []).length;
    return Math.max(6800, Math.ceil(1600 + words * 195));
  }
  const meter = document.createElement('div'); meter.className='fs-r11-review-meter';
  meter.setAttribute('aria-hidden','true');
  const fill = document.createElement('span'); meter.append(fill); stage.append(meter);
  function stopClock() {
    if (started !== null) spent = Math.min(duration,spent + Math.max(0,performance.now()-started));
    started=null;
    window.clearTimeout(timer); timer = 0;
    fillAnimation?.cancel(); fillAnimation=null;
  }
  function schedule() {
    const eligible = !paused && !over && !focus && onscreen && !document.hidden && !reduce.matches && hasObserver;
    meter.hidden = !hasObserver || reduce.matches;
    register.dataset.motion=eligible?'running':paused?'stopped':'waiting';
    if (eligible && started !== null) return;
    stopClock();
    const pct = duration ? Math.min(1,spent/duration) : 0;
    fill.style.transform='scaleX('+pct+')';
    if (!eligible) return;
    const remaining = Math.max(0,duration-spent);
    started=performance.now();
    if (remaining && typeof fill.animate==='function')
      fillAnimation = fill.animate([{transform:'scaleX('+pct+')'},{transform:'scaleX(1)'}],{duration:remaining,easing:'linear',fill:'forwards'});
    timer=window.setTimeout(()=>{
      if(!register.isConnected) return;
      refreshVisibility();
      if(!onscreen || over || focus || paused || document.hidden || reduce.matches){schedule();return;}
      select(selected + 1,false);
    },remaining);
  }
  const pause = document.createElement('button');
  pause.type = 'button'; pause.className = 'fs-r9-folio-pause';
  pause.setAttribute('aria-controls', 'fs-r9-review-folio');
  const icon = document.createElement('span'); icon.className='fs-r9-transport-symbol'; icon.setAttribute('aria-hidden','true');
  const ptext = document.createElement('span'); pause.append(icon,ptext);
  function showTransport(){
    pause.hidden = !hasObserver || reduce.matches;
    ptext.textContent = paused ? t.play : t.pause;
    pause.setAttribute('aria-label', `${t.auto}: ${paused ? t.play : t.pause}`);
    pause.title = t.help; pause.dataset.stopped = String(paused);
  }
  // A targeted announcement only on explicit navigation. Timer ticks never reach a live region.
  const announcement = document.createElement('span'); announcement.className = 'fs-r9-a11y';
  announcement.setAttribute('aria-live','polite'); announcement.setAttribute('aria-atomic','true');
  controls.append(pause, announcement); controls.hidden = index.hidden = false;
  counter.setAttribute('aria-live','off');
  prev.setAttribute('aria-label',t.prev); next.setAttribute('aria-label',t.next);
  folio.id = 'fs-r9-review-folio'; folio.setAttribute('aria-live','off');
  register.setAttribute('role','region'); register.setAttribute('aria-label',t.index); register.setAttribute('aria-roledescription',t.deck);
  index.setAttribute('aria-label',t.index);
  prev.setAttribute('aria-controls',folio.id); next.setAttribute('aria-controls',folio.id);
  proof.id='fs-r9-firm-experience'; folio.append(proof);
  const jumps = slides.map((slide,i) => {
    const b=document.createElement('button'); b.className='r8-review-jump'; b.type='button'; b.setAttribute('aria-controls',slide.id);
    const no=document.createElement('span'); no.className='r8-ordinal'; no.textContent=fmt(i+1); no.setAttribute('aria-hidden','true');
    const text=document.createElement('span'); text.textContent=labels[i]; b.append(no,text);
    if(i===quotes.length) b.classList.add('fs-r9-experience-jump');
    b.addEventListener('click',()=>select(i,true)); index.append(b); return b;
  });
  function select(n,manual,first=false) {
    stopClock(); spent=0; over=false;
    selected=(n+slides.length)%slides.length; duration=readingTime(slides[selected]);
    slides.forEach((s,i)=>{s.hidden = i !== selected; s.classList.toggle('r8-swap',!first && selected===i && !reduce.matches); jumps[i].setAttribute('aria-pressed',String(selected===i));});
    counter.textContent=`${fmt(selected+1)} / ${fmt(slides.length)}`;
    register.dataset.review=String(selected+1); register.dataset.proof=String(selected===quotes.length);
    if(manual) announcement.textContent=`${selected+1} / ${slides.length}. ${labels[selected]}`;
    refreshVisibility(); schedule();
  }
  register.dataset.ready='true'; showTransport(); select(0,false,true);
  pause.addEventListener('click',()=>{paused=!paused; showTransport();schedule();});
  prev.addEventListener('click',()=>select(selected-1,true)); next.addEventListener('click',()=>select(selected+1,true));
  index.addEventListener('keydown',e=>{
    if (!['Home','End','ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault(); select(e.key==='Home'?0:e.key==='End'?slides.length-1:selected+(e.key==='ArrowDown'?1:-1),true); jumps[selected].focus();
  });
  // Boundary events also fire when scrolling under a parked cursor. Only movement
  // over reading content may acquire a hover pause; leaving can always release it.
  let pointerX=null, pointerY=null;
  const readingArea=()=>slides[selected].querySelector('blockquote') || slides[selected];
  function overReading(target){return target instanceof Node && readingArea().contains(target);}
  function setReadingPause(value){if(value!==over){over=value;schedule();}}
  register.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse') return;
    pointerX=e.clientX; pointerY=e.clientY;
    setReadingPause(overReading(e.target));
  },{passive:true});
  register.addEventListener('pointerout',e=>{
    if(e.pointerType==='mouse' && over && !overReading(e.relatedTarget)) setReadingPause(false);
  },{passive:true});
  register.addEventListener('pointerleave',e=>{
    if(e.pointerType==='mouse') setReadingPause(false);
  },{passive:true});
  // Pointer focus, particularly Safari's synthetic focus after a tap, must not latch the
  // carousel forever. Actual keyboard focus remains a reading pause until it leaves.
  let lastPointer = -Infinity;
  register.addEventListener('pointerdown',()=>{lastPointer=performance.now();focus=false;schedule();});
  document.addEventListener('keydown',()=>{lastPointer=-Infinity;if(register.contains(document.activeElement)){focus=true;schedule();}},true);
  register.addEventListener('focusin',()=>{focus=(performance.now()-lastPointer)>900;schedule();});
  register.addEventListener('focusout',e=>{focus=focus&&register.contains(e.relatedTarget);schedule();});
  document.addEventListener('visibilitychange',schedule);
  if(reduce.addEventListener) reduce.addEventListener('change',()=>{showTransport();schedule();});
  else if(reduce.addListener) reduce.addListener(()=>{showTransport();schedule();});
  function refreshVisibility() {
    // The folio grid reserves the tallest card's track. Gate that stable reader,
    // rather than recalculating eligibility from each changing quote's height.
    const box=folio.getBoundingClientRect(), viewport=window.innerHeight;
    const shown=Math.max(0,Math.min(viewport,box.bottom)-Math.max(0,box.top));
    const need=Math.min(132,box.height*.45,viewport*.24);
    const value=box.height>0 && viewport>0 && shown>=need;
    if(over && pointerX!==null && typeof document.elementFromPoint==='function' &&
      !overReading(document.elementFromPoint(pointerX,pointerY))) setReadingPause(false);
    if(value!==onscreen){onscreen=value;schedule();}
  }
  if(hasObserver){
    const visibility = new IntersectionObserver(()=>refreshVisibility(),{threshold:[0,.12,.24,.36,.48,.56,.64,.8,1]});
    visibility.observe(folio);
    // This also covers resize/orientation, and movement within the same observer threshold.
    let frame=0;
    const measure=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;refreshVisibility();});};
    window.addEventListener('scroll',measure,{passive:true});
    window.addEventListener('resize',measure,{passive:true});
    window.visualViewport?.addEventListener('resize',measure,{passive:true});
  }

}

