/* Progressive only: unobserved material is never hidden. */
(()=>{if(!('IntersectionObserver'in window)||!window.matchMedia('(prefers-reduced-motion: no-preference)').matches)return;
 const groups=[['.r5-engraving','up'],['.chain-flow li','up'],['.r5-states li','left'],['.r5-matrix tbody tr','up'],['.e4-calendar li','left'],['.r5-spread','up'],['.e43-steps li','up']];
 const opts=new WeakMap(),obs=new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;const n=e.target;obs.unobserve(n);if(n.contains(document.activeElement))continue;const o=opts.get(n);n.style.setProperty('--r5f-delay',o[1]+'ms');n.setAttribute('data-r5f-in',o[0]);}},{threshold:.12});
 for(const [query,kind] of groups)document.querySelectorAll(query).forEach((n,i)=>{opts.set(n,[kind,(i%3)*76]);obs.observe(n)});
})();
