'use strict';
(() => {
 if (!document.body?.classList.contains('fs-coherence-r1')) return;
 document.addEventListener('mouseenter', (event) => {
   if (event.target instanceof Element && event.target.matches('[data-situation-trigger]')) event.stopImmediatePropagation();
 }, {capture:true});
 document.addEventListener('click', (event) => {
   const trigger=event.target instanceof Element && event.target.closest('[data-answer-trigger]');
   const desk=trigger && trigger.closest('[data-answer-desk]');
   if (!desk) return;
   const panel=desk.querySelector('[data-answer-panel]');
   if (trigger.getAttribute('aria-expanded')!=='true'){
     if(panel)panel.hidden=false;
     return;
   }
   event.stopImmediatePropagation();
   const item=trigger.closest('[data-answer-item]');
   item?.classList.remove('is-active');
   trigger.setAttribute('aria-expanded','false');
   const content=item?.querySelector('[data-answer-content]');
   if(content) content.hidden=true;
   const status=item?.querySelector('[data-answer-state]');
   if(status)status.textContent=desk.getAttribute('data-answer-label')||'Answer';
   if(panel){panel.hidden=true;panel.classList.remove('is-switching');}
 }, {capture:true});
})();
