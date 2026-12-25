/* Independent, one-shot print-to-motion treatment of the LOWER chapters.
 * Never observes the sticky hero, report controls, buttons, FAQ content or checked values.
 * Text is visible even before first paint. No scroll listeners, layout writes or timers. */
(()=>{
 'use strict';
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches||!('IntersectionObserver'in window)||!Element.prototype.animate)return;
 const main=document.querySelector('main');
 if(!main)return;
 const scene=main.querySelector('.fsm5-plate');
 if(!scene)return;
 const ink=new WeakMap(), running=new Map(), small=window.matchMedia('(max-width:700px)');
 const ease='cubic-bezier(.16,.8,.23,1)';
 const register=(selector,route,group)=>{
  main.querySelectorAll(selector).forEach((el,n)=>{
   if(!ink.has(el))ink.set(el,{route:typeof route==='function'?route(n):route,group});
   io.observe(el);
  });
 };
 const endFor=target=>{
  for(const [el,fx]of running)if(el===target||el.contains(target)||target.contains(el)){fx.cancel();running.delete(el)}
 };
 const play=(el,frames,options)=>{
  const fx=el.animate(frames,{easing:ease,duration:530,...options});
  running.set(el,fx);
  const done=()=>{if(running.get(el)===fx)running.delete(el)};
  fx.addEventListener('finish',done,{once:true});fx.addEventListener('cancel',done,{once:true});
 };
 const moves={left:[-29,0],right:[29,0],rise:[0,25],leaf:[0,14],lift:[-10,19]};
 const io=new IntersectionObserver(events=>{
  const tally=new Map();
  events.forEach(e=>{
   if(!e.isIntersecting)return;
   const el=e.target;io.unobserve(el);
   if(reduced.matches||el.matches(':focus-within')||e.boundingClientRect.bottom<=0)return;
   const {route,group}=ink.get(el);
   let rank=tally.get(group)||0;tally.set(group,rank+1);
   const delay=Math.min(rank,2)*85;
   if(route==='drawing'){
    el.classList.add('fsm5-in');
    const art=el.querySelector('.fsm5-scene');
    if(art)play(art,[{transform:'translateY('+(small.matches?8:18)+'px) scale(1.09)',opacity:.62,clipPath:'inset(5% 0 8% 0)'},{transform:'none',opacity:1,clipPath:'inset(0 0 0 0)'}],{duration:730,fill:'backwards'});
    return;
   }
   const v=moves[route]||moves.rise,k=small.matches?.43:1;
   const start={transform:'translate3d('+v[0]*k+'px,'+v[1]*k+'px,0)',opacity:.57};
   play(el,[start,{transform:'translate3d(0,0,0)',opacity:1}],{duration:530,delay,fill:'backwards'});
   if(group==='directoryRow'){
    const art=el.querySelector('.fsm5-dir-visual img');
    if(art)play(art,[{transform:'scale(1.055)',clipPath:'inset(0 0 8% 0)'},{transform:'none',clipPath:'inset(0 0 0 0)'}],{duration:650,delay,fill:'backwards'});
   }
  });
 },{threshold:0,rootMargin:'0px 0px -5% 0px'});
 const fromSides=n=>n%2?'right':'left';
 const alternatingRise=n=>n%3===0?'rise':n%3===1?'left':'right';
 register('.fsm5-plate','drawing','plate');
 // Directory: a lead-in enters first, followed by the links; material references read as an index.
 register('.r4-directory-group .r4-dir-intro','left','directoryIntro');
 register('.r4-dir-links>.r4-directory-link','rise','directoryRow');
 register('#related-materials .r4-related-list>li','right','reading');
 register('#what-to-gather .r4-deck','left','gather');
 register('#what-to-gather .r4-note','rise','gather');
 // Formation: routes slide from the binding; the working file resolves in order.
 // Returns: alternation distinguishes separate payroll and state streams.
 const tax=scene.classList.contains('fsm5-plate--tax-returns');
 register('.fsa-routes .fsa-ed details',tax?fromSides:'right','records');
 register('.fsa-dark .fsa-entries>.fsa-entry',tax?'rise':'left','intake');
 register('.fsa-read .fsa-ed a',tax?'left':'rise','fieldNotes');
 // QuickBooks: compare the routes, receive a report, walk through the short preparatory list.
 register('.q-choose .q-services>article','right','qbRoutes');
 register('.q-outcomes .q-results>div','left','qbReport');
 register('.q-prepare .q-steps>li','rise','qbSteps');
 register('.q-more>div>h2',fromSides,'qbFurther');
 // For the two existing evidence scenes only animate the separate reading index below the artwork.
 const pay=scene.classList.contains('fsm5-plate--payroll-li-quarterly');
 register('.sb-atlas-list>article',pay?'rise':alternatingRise,'recordsIndex');
 register('.sb-guide dl>div',pay?'left':'right','preparation');
 register('.sb-carry','right','handoff');
 register('.sb-referral>article',fromSides,'routes');
 register('.sb-boundary','rise','boundary');
 register('.sb-links .sb-link-grid>div>h3',fromSides,'linksHeading');
 register('.sb-links .sb-link-grid>div>a','leaf','references');
 main.addEventListener('focusin',e=>endFor(e.target));
 const stop=()=>{if(reduced.matches){io.disconnect();for(const a of running.values())a.cancel();running.clear()}};
 if(reduced.addEventListener)reduced.addEventListener('change',stop);else reduced.addListener(stop);
})();
