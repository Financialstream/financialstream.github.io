/* R15 / one observer, no timers on page load. HTML remains the source of truth. */
(() => {
 'use strict';
 const root=document.querySelector('body.fs-about-r15 main.fs-about');
 if(!root||typeof IntersectionObserver==='undefined')return;
 const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
 if(mq.matches)return;
 const running=new Map();
 let observer;
 function settle(){
   observer?.disconnect();
   for(const [n,r] of running){cancelAnimationFrame(r.id);n.textContent=r.value;}
   running.clear();
 }
 function animateMetric(dt){
   const n=dt.querySelector('.r15-value');
   if(!n)return;
   const value=n.textContent.trim(), target=Number(value);
   if(!Number.isFinite(target)) return;
   const rec={value,id:0};running.set(n,rec);const start=performance.now();
   const tick=(time)=>{
     if(!running.has(n))return;
     const t=Math.max(0,Math.min(1,(time-start)/920));
     n.textContent=String(Math.round(target*(1-Math.pow(1-t,2.45))));
     if(t<1&&!mq.matches)rec.id=requestAnimationFrame(tick);
     else{n.textContent=value;running.delete(n);}
   };
   rec.id=requestAnimationFrame(tick);
 }
 observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
     if(!entry.isIntersecting||entry.intersectionRatio<.22||mq.matches)continue;
     const el=entry.target;observer.unobserve(el);
     if(el.matches('dt'))animateMetric(el);else el.classList.add('r15-in');
   }
 },{threshold:[0,.22],rootMargin:'0px 0px -4% 0px'});
 root.querySelectorAll('.fs-photo,.fs-letter,.fs-numbers dt,.fs-audiences li,.fs-steps li,.fs-services li').forEach((el)=>{
   if(el.matches('.fs-audiences li,.fs-services li')){
     const i=[...el.parentElement.children].indexOf(el);
     el.style.setProperty('--r15-seq',i%2===1?'76ms':'0ms');
   }
   observer.observe(el);
 });
 const reduce=e=>{if(e.matches)settle();};
 if(mq.addEventListener)mq.addEventListener('change',reduce);else mq.addListener?.(reduce);
 // Safari bfcache may resume while the OS motion preference has changed.
 window.addEventListener('pageshow',()=>{if(mq.matches)settle();});
})();
