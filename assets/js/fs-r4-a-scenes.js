/* Visual-only staged movement. Native input and disclosure states are never changed. */
(()=>{"use strict";
const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
if(!("IntersectionObserver" in window)||preference.matches)return;
const active=new Set();
let frame=0;
const update=()=>{frame=0;if(preference.matches)return;const height=window.innerHeight;for(const scene of active){const top=scene.getBoundingClientRect().top;const p=Math.max(0,Math.min(1,(height*.9-top)/(height*.65)));scene.style.setProperty("--r4-p",p.toFixed(3));scene.classList.add("r4-flowing");}};
const enqueue=()=>{if(!frame&&active.size)frame=requestAnimationFrame(update)};
const observer=new IntersectionObserver(entries=>{for(const entry of entries){const scene=entry.target;if(entry.isIntersecting){scene.classList.add("r4-seen"); active.add(scene)}else{active.delete(scene);scene.classList.remove("r4-flowing");scene.style.removeProperty("--r4-p")}}enqueue()},{threshold:0,rootMargin:"0px 0px 0px 0px"});
document.querySelectorAll(".r4-scroll-scene").forEach(scene=>observer.observe(scene));
window.addEventListener("scroll",enqueue,{passive:true});window.addEventListener("resize",enqueue,{passive:true});
if(preference.addEventListener)preference.addEventListener("change",event=>{if(event.matches){for(const scene of active){scene.classList.remove("r4-flowing");scene.style.removeProperty("--r4-p")}active.clear();observer.disconnect();window.removeEventListener("scroll",enqueue);window.removeEventListener("resize",enqueue);if(frame)cancelAnimationFrame(frame);frame=0}});
})();
