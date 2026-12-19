/* Direct support for a one-time 3D entrance. The poster is always first paint. */
const locale = new URLSearchParams(location.search).get('lang') === 'ru' ? 'ru' : 'en';
const isRu = locale==='ru';
document.documentElement.lang = locale;
document.title = isRu ? 'Направления работы Financial Stream' : 'Financial Stream services';
const image = document.getElementById('poster');
document.getElementById('poster-compact').srcset='./assets/fs-v8-pose-'+locale+'-mobile.webp';
image.src='./assets/fs-v8-pose-'+locale+'.webp';
image.alt=isRu?'Эмблема Financial Stream и шесть направлений услуг на стеклянных крыльях.':'The Financial Stream emblem and six service plaques connected by glass wings.';
{
 let sent=false;
 const start=()=>{if(sent)return;sent=true;import('./engine.js?v=10').catch(()=>{document.body.dataset.mode='still'});};
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();start()}},{rootMargin:'120px'});
  observer.observe(document.getElementById('scene'));
 }else start();
}
