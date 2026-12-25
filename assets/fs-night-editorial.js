/* Progressive enhancement only. No storage, analytics, submissions, or network. */
(()=>{'use strict';
for(const box of document.querySelectorAll('[data-fsx-check]')){
  const inputs=[...box.querySelectorAll('input[type="checkbox"]')], status=box.querySelector('.fsx-check-status');
  if(!inputs.length||!status)continue;
  const refresh=()=>{const n=inputs.filter(x=>x.checked).length;status.querySelector('output').textContent=n+' / '+inputs.length;status.querySelector('progress').value=n;status.dataset.ready='';};
  box.addEventListener('change',refresh);refresh();
}
const hub=document.querySelector('.fsx-hub');if(!hub)return;
const bar=hub.querySelector('.blog-filter-bar'), library=hub.querySelector('[data-blog-library]'), out=hub.querySelector('[data-fsx-results]');
if(!bar||!library)return;
const buttons=[...bar.querySelectorAll('[data-blog-filter]')], cards=[...library.querySelectorAll('.blog-article-card[data-topic]')], local=document.documentElement.lang==='ru';
const report=()=>{if(!out)return;const n=cards.filter(x=>!x.classList.contains('is-hidden')).length;out.textContent=local?'Показано материалов: '+n:'Showing '+n+(n===1?' resource':' resources');};
const buttonFor=key=>buttons.find(b=>b.dataset.blogFilter===key);
let syncing=false;
const sync=key=>{const b=buttonFor(key);if(!b)return;syncing=true;try{if(b.getAttribute('aria-pressed')!=='true')b.click();}finally{syncing=false;}report();};
const path=key=>location.pathname+location.search+'#topic-'+key;
const commit=key=>{if(buttonFor(key)&&location.hash!=='#topic-'+key)history.pushState(null,'',path(key));};
hub.querySelectorAll('[data-fsx-topic]').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const key=a.dataset.fsxTopic,b=buttonFor(key);if(!b)return;e.preventDefault();sync(key);commit(key);b.focus({preventScroll:true});bar.scrollIntoView({block:'center',behavior:'instant'});}));
bar.addEventListener('click',e=>{const b=e.target.closest('[data-blog-filter]');if(!b)return;if(!syncing)commit(b.dataset.blogFilter);queueMicrotask(report);});
const restore=()=>{const key=location.hash.startsWith('#topic-')?location.hash.slice(7):'all';if(buttonFor(key))sync(key);else report();};
if(document.readyState==='complete')restore();else window.addEventListener('load',restore,{once:true});
window.addEventListener('hashchange',restore);window.addEventListener('popstate',restore);
})();
