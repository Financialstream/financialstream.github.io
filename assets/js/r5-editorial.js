/* Readable without JavaScript; this observer starts a single visual accent, never a decision or scroll. */
(()=>{const main=document.querySelector('main.fsx-journal');if(!main||!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('r5-visible');io.unobserve(e.target)}},{threshold:0,rootMargin:'0px 0px -8% 0px'});
main.querySelectorAll('[data-r5-appear]').forEach(node=>io.observe(node));})();
