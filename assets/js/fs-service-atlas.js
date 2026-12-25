(() => {
  const root=document.querySelector('.fsa');
  if(!root)return;
  const buttons=[...root.querySelectorAll('[data-fsa-select]')], cases=[...root.querySelectorAll('[data-fsa-case]')];
  if(buttons.length!==cases.length)return;
  const select=i=>{
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    cases.forEach((el,n)=>{el.hidden=n!==i;el.classList.toggle('is-entering',n===i);});
  };
  buttons.forEach((b,i)=>{b.hidden=false;b.addEventListener('click',()=>select(i))});
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const obs=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('fsa-in');obs.unobserve(target)}}),{threshold:.08});
    root.querySelectorAll('[data-fsa-entrance]').forEach(el=>obs.observe(el));
  }
})();
