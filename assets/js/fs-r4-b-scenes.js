/* Local illustrations only: scroll stages + keyboard/touch buttons. No network, storage or real action. */
(()=>{'use strict';
const lab=document.querySelector('[data-br4-step]');
if(!lab) return;
const rows=[...lab.querySelectorAll('[data-br4-note]')];
const buttons=[...lab.querySelectorAll('[data-br4-choice]')];
const stage=lab.querySelector('.br4-stage');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let manualScroll=null,frame=0;
function activate(i){
 if(!Number.isInteger(i)||i<0||i>=rows.length)return;
 if(lab.dataset.br4Step!==String(i))lab.dataset.br4Step=String(i);
 buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
 rows.forEach((r,k)=>r.toggleAttribute('data-active',i===k));
}
function update(){
 frame=0;
 if(reduced.matches)return;
 if(manualScroll!==null){
  if(Math.abs(window.scrollY-manualScroll)<110)return;
  manualScroll=null;
 }
 const box=lab.getBoundingClientRect();
 if(box.top>innerHeight||box.bottom<0)return;
 const stageBottom=stage.getBoundingClientRect().bottom;
 const focusLine=innerWidth<=850?Math.min(innerHeight-20,Math.max(innerHeight*.65,stageBottom+44)):innerHeight*.54;
 let found=0;
 for(let i=0;i<rows.length;i++)if(rows[i].getBoundingClientRect().top<=focusLine)found=i;
 activate(found);
}
function schedule(){if(!frame)frame=requestAnimationFrame(update)}
buttons.forEach((b,i)=>b.addEventListener('click',()=>{manualScroll=window.scrollY;activate(i)}));
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule,{passive:true});
if(reduced.addEventListener)reduced.addEventListener('change',schedule);else if(reduced.addListener)reduced.addListener(schedule);
activate(0);schedule();
const reveal=[...document.querySelectorAll('[data-br4-reveal]')];
if('IntersectionObserver' in window&&!reduced.matches){
 const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('br4-seen');o.unobserve(e.target)}}),{threshold:.2});
 reveal.forEach(x=>o.observe(x));
}else reveal.forEach(x=>x.classList.add('br4-seen'));
})();
/* Independent secondary illustration: ordinary scrolling selects visible evidence
   states. Manual selection remains available and never initiates a service. */
(()=>{
 const scene=document.querySelector('[data-br4-second-step]'); if(!scene)return;
 const art=scene.querySelector('.br4-second-art');
 const choices=[...scene.querySelectorAll('[data-br4-second-choice]')];
 const panels=[...scene.querySelectorAll('[data-br4-second-panel]')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let manuallyAt=null, frame=0;
 function select(i,announce=false){
  if(!Number.isInteger(i)||i<0||i>=choices.length)return;
  const reading=scene.querySelector('.br4-second-reading');
  if(reading)reading.setAttribute('aria-live',announce?'polite':'off');
  scene.dataset.br4SecondStep=String(i);
  choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  panels.forEach((p,j)=>p.hidden=i!==j);
 }
 function update(){
  frame=0;if(reduced.matches||!art)return;
  if(manuallyAt!==null){
   if(Math.abs(scrollY-manuallyAt)<130)return;
   manuallyAt=null;
  }
  const box=art.getBoundingClientRect();
  if(box.bottom<0||box.top>innerHeight*.86)return;
  // The art stays in view while evidence states progress.
  const fraction=Math.max(0,Math.min(.999,(innerHeight*.76-box.top)/Math.max(1,innerHeight*.64)));
  select(Math.min(choices.length-1,Math.floor(fraction*choices.length)));
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 choices.forEach((button,i)=>button.addEventListener('click',()=>{manuallyAt=scrollY;select(i,true)}));
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
 if(reduced.addEventListener)reduced.addEventListener('change',schedule);else if(reduced.addListener)reduced.addListener(schedule);
 select(0);schedule();
})();
