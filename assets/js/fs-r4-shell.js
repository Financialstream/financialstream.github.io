(() => {
  const header=document.querySelector('[data-fs-shared-header]'); if(!header)return;
  const menus=[...header.querySelectorAll('.fs-r4-nav-service details')];
  const close=(except)=>menus.forEach(m=>{if(m!==except)m.open=false});
  menus.forEach(m=>m.addEventListener('toggle',()=>{if(m.open)close(m)}));
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.fs-r4-nav-service'))close()});
  header.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    const open=menus.find(m=>m.open&&m.contains(document.activeElement));
    if(open){e.stopImmediatePropagation();open.open=false;open.querySelector('summary').focus()}
  },true)
  matchMedia('(max-width:1024px)').addEventListener('change',()=>close());
})();
