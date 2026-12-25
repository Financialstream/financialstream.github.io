/* Financial Stream reading room — progressive enhancement only.
   No network, no storage, no automated decisions, no actual document handling. */
(()=>{
'use strict';
const root=document.querySelector('.fsx-journal, .fsx-hub');
if(!root)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const arm=(nodes)=>{if(!('IntersectionObserver' in window)||reduced.matches)return;const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){e.target.classList.add('fsr4-seen');io.unobserve(e.target);}}},{threshold:.13,rootMargin:'0px 0px -7% 0px'});nodes.forEach(node=>io.observe(node));};
if(root.classList.contains('fsx-hub')){arm([...root.querySelectorAll('.blog-library-section .blog-article-card')]);return;}
const article=root.querySelector('.article-content'),bar=root.querySelector('.fs-r4-progress'),head=document.querySelector('.site-header'),progress=bar?.querySelector('i');
if(!article||!progress)return;
const nav=[...root.querySelectorAll('.fsx-index ol a[href^="#"]')].map(a=>({a,h:document.getElementById(a.hash.slice(1))})).filter(x=>x.h);
const chapters=[...article.querySelectorAll('h2[data-fsx-chapter]')];
arm(chapters);
let pending=false,active=null,cachedHead=-1;
const tick=()=>{
 pending=false;
 const header=head?Math.max(0,Math.min(innerHeight,head.getBoundingClientRect().bottom)):0;
 if(Math.abs(cachedHead-header)>1){root.style.setProperty('--fs-r4-header-offset',header+'px');cachedHead=header;}
 const rect=article.getBoundingClientRect(),line=header+10;
 const available=Math.max(1,rect.height-(innerHeight-header)*.78);
 const percent=Math.max(0,Math.min(1,(line-rect.top)/available));
 bar.toggleAttribute('data-active',rect.bottom>header+30&&rect.top<header+innerHeight*.38);
 progress.style.transform='scaleX('+percent.toFixed(4)+')';
 let current=null;
 const readingLine=header+Math.min(160,Math.max(75,(innerHeight-header)*.23));
 for(const item of nav){if(item.h.getBoundingClientRect().top<=readingLine){current=item.a;}}
 if(current!==active){active?.removeAttribute('aria-current');current?.setAttribute('aria-current','location');active=current;}
};
const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(tick);}};
bar.dataset.ready='';
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule,{passive:true});
window.addEventListener('load',schedule,{once:true});
if('ResizeObserver' in window){const resize=new ResizeObserver(schedule);resize.observe(article);}
schedule();
})();
