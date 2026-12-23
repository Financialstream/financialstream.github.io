// Financial Stream: one bounded manual orbit, local touch guidance and six standard links.
const languageCopy = {
  ru: {
    group:'Услуги на композиции', title:'Направления работы Financial Stream',
    labels:['Регистрация бизнеса','Учёт в QuickBooks','Отчётность по налогу с продаж','Payroll и квартальные отчёты L&I','Налоговые декларации','Финансовые консультации'],
    detail:'Подробнее',
    surface:'Интерактивная 3D-композиция Financial Stream',
    help:'Стрелки влево и вправо поворачивают композицию. Когда отпускаете клавишу, ракурс возвращается сам. Home или Escape возвращают исходный ракурс сразу.'
  },
  en: {
    group:'Services on the sculpture', title:'Financial Stream services',
    labels:['Business setup','QuickBooks bookkeeping','Sales tax reporting','Payroll and quarterly L&I reporting','Tax return preparation','Financial consulting'],
    detail:'Learn more',
    surface:'Interactive Financial Stream 3D sculpture',
    help:'Use Left and Right to turn the sculpture. Release the arrow to return to center. Home or Escape returns to center immediately.'
  }
};
const slugs=['company-formation','quickbooks-bookkeeping','sales-tax-dor-reporting','payroll-li-quarterly','tax-returns','financial-consulting'];
export const sceneServiceHref=(lang,i)=>slugs[i] ? 'https://financialstreamllc.com/'+(lang==='ru'?'ru/':'')+'services/'+slugs[i]+'.html' : null;
export const angleLimit=pointerType=>pointerType==='touch'?23:23;
const clamp=(v,limit)=>Math.max(-limit,Math.min(limit,v));
const RADIANS=Math.PI/180;
export const RETURN_MS=480;
export const RELEASE_HOLD_MS=240;
export const HOVER_GRACE_MS=300;
export const SELECTION_MOTION_MS=150;
export const CTA_RIM_GAP=8;

// R17 optical registration. The two real neutral posters are 361×285 and 789×532.
 // Keep that reference eye/target fixed. Camera zoom reproduces object-fit:contain,
 // including centered letterboxing when the live art is wider or shorter.
export function registeredLens(width,height,compact=matchMedia('(max-width:519px)').matches){
  const reference=compact?361/285:789/532, aspect=width/height;
  return {distance:Math.max(10.75,16.8/reference), zoom:Math.min(1,aspect/reference),compact};
}
// A fixed neutral camera projects the original bottom dais, not its soft shadow.
// It matches the exact resting V10 render and is never recomputed per hover/drag.
export function projectedBaseBottom(hero,width,height) {
  const rim=hero.base?.children[0], vertices=rim?.geometry?.getAttribute('position');
  if(!vertices||!width||!height)return height;
  const camera=hero.camera.clone(), aspect=width/height;
  const {distance,zoom}=registeredLens(width,height),angle=.037;camera.zoom=zoom;
  camera.aspect=aspect;camera.updateProjectionMatrix();
  camera.position.set(Math.sin(angle)*distance,2.6,Math.cos(angle)*distance);
  camera.lookAt(0,-.25,.13);camera.updateMatrixWorld(true);
  const vertex=rim.position.clone();
  let bottom=0;
  for(let i=0;i<vertices.count;i++){
    vertex.fromBufferAttribute(vertices,i);rim.localToWorld(vertex);vertex.project(camera);
    bottom=Math.max(bottom,(1-vertex.y)*height/2);
  }
  return Math.min(height,bottom);
}
export function returningYaw(from,elapsed){
  if(elapsed>=RETURN_MS)return 0;
  const t=Math.max(0,elapsed)/RETURN_MS;
  return from*(1-t*t*(3-2*t));
}

// Skip diagonals and preserve the native vertical-scrolling/pinch path at all times.
export function gestureAxis(dx,dy) {
  const x=Math.abs(dx), y=Math.abs(dy);
  if(Math.max(x,y)<9)return 'pending';
  if(x>=9 && x>y*1.25)return 'turn';
  if(y>=9 && y>=x*1.1)return 'native';
  return Math.max(x,y)>=22?'native':'pending';
}
export function rotationAfterDrag(from,dx,pointerType) {
  const rate=pointerType==='touch'?.27:.16;
  return clamp(from-Math.sign(dx)*Math.max(0,Math.abs(dx)-9)*rate,angleLimit(pointerType));
}

export async function mountFinancialScene(HeroClass, copy, duration) {
  const lang=(new URLSearchParams(location.search).get('lang')||document.documentElement.lang)==='ru'?'ru':'en';
  const t=languageCopy[lang];
  document.documentElement.lang=lang;
  document.title=t.title;
  const scene=document.getElementById('scene'), art=document.getElementById('scene-art'), stage=document.getElementById('stage');
  const layer=document.getElementById('targets'), info=document.getElementById('caption');
  const poster=document.getElementById('poster');
  poster.src='./assets/fs-v8-pose-'+lang+'.webp';poster.alt=copy[lang].aria;layer.setAttribute('aria-label',t.group);
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const coarse=matchMedia('(pointer: coarse)');
  const hero=new HeroClass(stage,{language:lang,playing:!media.matches});
  const controls=document.getElementById('scene-controls');
  const details=document.getElementById('scene-detail');
  document.getElementById('scene-keys').textContent=t.help;
  const targets=[];
  let hover=-1,focus=-1,detailFocus=-1,touchSelection=-1,selected=-2,orientation=0;
  let graceTimer=0,candidateTimer=0,candidate=-1,bridge=null,onAction=false,selectionMotion=null;
  let active=null,blockClick=false,lastPointer=null,controller,returnFrame=0,returnDelay=0;
  // The camera offsets the current authored pose: a deliberate turn is available from first WebGL paint.
  // No touch/tap, turn or release pauses or restarts the authored entrance.
  const canTurn=()=>hero.ready && !hero.failed;
  function applyYaw(degrees) {
    if(degrees===orientation)return;
    orientation=degrees;hero.cameraYaw=orientation*RADIANS;
    hero.invalidate();
  }
  function stopReturn(){
    if(returnFrame)cancelAnimationFrame(returnFrame);
    if(returnDelay)clearTimeout(returnDelay);
    returnFrame=returnDelay=0;
  }
  function returnToCenter({immediate=false}={}){
    stopReturn();
    if(!orientation)return;
    if(immediate||media.matches||document.hidden){applyYaw(0);return;}
    const from=orientation, start=performance.now();
    function sample(now){
      returnFrame=0;
      if(!canTurn())return;
      const yaw=returningYaw(from,now-start);
      applyYaw(yaw);
      if(yaw!==0)returnFrame=requestAnimationFrame(sample);
    }
    returnFrame=requestAnimationFrame(sample);
  }
  function endKeyboardTurn(){
    if(active?.turn||!orientation||returnDelay||returnFrame)return;
    // A discrete key press remains perceptible before returning, even with Reduced Motion.
    returnDelay=setTimeout(()=>returnToCenter(),160);
  }
  function paint(){
    const id=detailFocus>=0?detailFocus:focus>=0?focus:hover>=0?hover:touchSelection;
    if(selected===id)return;
    selected=id;
    details.hidden=id<0;
    selectionMotion?.cancel();selectionMotion=null;
    if(id>=0){
      details.href=sceneServiceHref(lang,id);
      details.textContent=t.detail+' →';
      details.setAttribute('aria-label',t.detail+': '+t.labels[id]);
      if(!media.matches&&typeof details.animate==='function')selectionMotion=details.animate(
        [{opacity:.92,transform:'translateY(2px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:SELECTION_MOTION_MS,easing:'cubic-bezier(.22,.65,.32,1)'});
    } else {
      details.removeAttribute('href');
    }
    hero.serviceGroups.forEach((g,i)=>{
      const on=id===i,a=g.userData;
      a.glow=on?1:0;
      a.panel.material.color.copy(a.idleColor);
      if(on)a.panel.material.color.setHex(0x7da9c5);
      a.outline.visible=!on;a.brightOutline.visible=on;
      a.panel.material.emissive.setHex(on?0x225584:0x000000);
      a.panel.material.emissiveIntensity=on?.22:0;
      a.rail.material.emissive.setHex(on?0x2a82b6:0x000000);
      a.rail.material.emissiveIntensity=on?.78:0;
      a.line.material.emissive.setHex(on?0x317ab0:0x000000);
      a.line.material.emissiveIntensity=on?.76:0;
    });
    info.textContent=id<0?'':t.labels[id];
    hero.invalidate();
    document.body.dataset.selection=id;
  }
  function chooseTouch(i){touchSelection=i;paint();}
  function cancelCandidate(){
    if(candidateTimer)clearTimeout(candidateTimer);
    candidateTimer=0;candidate=-1;
  }
  function cancelGrace(){
    if(graceTimer)clearTimeout(graceTimer);
    graceTimer=0;bridge=null;
  }
  function abandonHover(){
    cancelCandidate();cancelGrace();hover=-1;onAction=false;
  }
  function linkDistance(e){
    const r=details.getBoundingClientRect();
    const x=Math.max(r.left-e.clientX,e.clientX-r.right,0);
    const y=Math.max(r.top-e.clientY,e.clientY-r.bottom,0);
    return Math.hypot(x,y);
  }
  function armGrace(){
    if(graceTimer)clearTimeout(graceTimer);
    graceTimer=setTimeout(()=>{
      abandonHover();paint();
    },HOVER_GRACE_MS);
  }
  function beginBridge(e) {
    if(hover<0||onAction)return;
    bridge={best:linkDistance(e)};armGrace();
  }
  function onBridgeMove(e){
    if(!bridge||e.pointerType==='touch'||active?.turn||onAction)return;
    const distance=linkDistance(e);
    // Refresh only while making measurable progress toward the link, never on
    // jitter, a pause, or movement elsewhere. Safe slow crossing can still click.
    if(distance+2<=bridge.best){
      bridge.best=distance;armGrace();
      if(candidate>=0)dwellOnTile(candidate);
    }
  }
  function dwellOnTile(i){
    cancelCandidate();candidate=i;
    candidateTimer=setTimeout(()=>{
      cancelCandidate();cancelGrace();
      if(!active?.turn&&!onAction){hover=i;paint();}
    },SELECTION_MOTION_MS);
  }
  function enterTile(i){
    cancelCandidate();
    if(hover<0||hover===i){
      cancelGrace();hover=i;paint();return;
    }
    // Preserve the old href during a safe crossing. Keep enough grace for
    // a settled visit to a new plaque even near the old grace deadline.
    if(bridge)armGrace();
    dwellOnTile(i);
  }
  function finish({center=true}={}) {
    if(!active)return;
    const a=active;active=null;
    delete scene.dataset.dragging;
    if(art.hasPointerCapture?.(a.id)){
      try{art.releasePointerCapture(a.id);}catch{/* already released */}
    }
    if(a.turn&&center){
      stopReturn();
      if(document.hidden||media.matches)returnToCenter({immediate:true});
      else returnDelay=setTimeout(()=>returnToCenter(),RELEASE_HOLD_MS);
    }
  }
  function fallback(){
    finish({center:false});stopReturn();abandonHover();selectionMotion?.cancel();controller?.abort();
    stage.removeAttribute('tabindex');
    document.body.dataset.mode='still';
    layer.hidden=true;controls.hidden=true;
    poster.removeAttribute('aria-hidden');
  }
  stage.addEventListener('scenefallback',fallback,{once:true});

  function addLink(i){
    const a=document.createElement('a');
    a.className='hit';a.dataset.index=String(i);a.href=sceneServiceHref(lang,i);a.target='_parent';a.draggable=false;
    a.setAttribute('aria-label',t.labels[i]);
    a.addEventListener('pointerenter', e=>{
      if(e.pointerType!=='touch'&&!e.sourceCapabilities?.firesTouchEvents&&!active?.turn)enterTile(i);
    });
    a.addEventListener('pointerleave',e=>{
      if(candidate===i)cancelCandidate();
      if(hover===i&&e.pointerType!=='touch')beginBridge(e);
    });
    a.addEventListener('focus',()=>{if(a.matches(':focus-visible')){focus=i;paint();}});
    a.addEventListener('blur',e=>{
      if(focus!==i)return;
      if(e.relatedTarget===details){detailFocus=i;focus=-1;paint();return;}
      queueMicrotask(()=>{
        if(focus!==i||document.activeElement===a)return;
        if(document.activeElement===details)detailFocus=i;
        focus=-1;paint();
      });
    });
    a.addEventListener('keydown',e=>{
      if(e.key==='Escape'){abandonHover();focus=detailFocus=-1;chooseTouch(-1);return;}
      const next={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key];
      if(next){e.preventDefault();targets[(i+6+next)%6]?.focus();}
    });
    targets.push(a);layer.append(a);
  }
  let lastProject=0,oldWidth=-1,oldHeight=-1;
  function placeAction(w,h){
    if(w&&h)controls.style.top=(projectedBaseBottom(hero,w,h)+CTA_RIM_GAP).toFixed(1)+'px';
  }
  function positionHits(){
    if(!hero.serviceGroups.length)return;
    const now=performance.now(),w=stage.clientWidth,h=stage.clientHeight;
    if(hero.playing&&w===oldWidth&&h===oldHeight&&now-lastProject<33)return;
    const resized=w!==oldWidth||h!==oldHeight;
    oldWidth=w;oldHeight=h;lastProject=now;
    hero.camera.updateMatrixWorld(true);hero.root.updateMatrixWorld(true);
    if(resized)placeAction(w,h);
    hero.serviceGroups.forEach((g,i)=>{
      const box=targets[i];if(!box)return;
      const project=(x,y)=>{const p=g.position.clone().set(x,y,.09);g.localToWorld(p);p.project(hero.camera);return[(p.x+1)*w/2,(1-p.y)*h/2,p.z];};
      const corners=[project(-1.14,.44),project(1.14,.44),project(-1.14,-.44),project(1.14,-.44)];
      const xs=corners.map(c=>c[0]),ys=corners.map(c=>c[1]);const x=Math.min(...xs),y=Math.min(...ys);
      const sw=Math.max(...xs)-x,sh=Math.max(...ys)-y;
      // Nearer panels win if their hit rectangles meet at the ends of the orbit.
      box.style.zIndex=String(Math.round((1-corners.reduce((n,c)=>n+c[2],0)/4)*100000));
      box.style.left=x.toFixed(1)+'px';box.style.top=(y-(Math.max(25,sh)-sh)*.5).toFixed(1)+'px';
      box.style.width=sw.toFixed(1)+'px';box.style.height=Math.max(25,sh).toFixed(1)+'px';
    });
  }

  function onDown(e) {
    if(e.pointerType==='touch' && e.isPrimary===false) {
      if(active){blockClick=true;touchSelection=-1;chooseTouch(-1);finish();}
      return;
    }
    if(e.button!==0)return;
    blockClick=false;
    lastPointer={type:e.pointerType,time:performance.now()};
    if(!art.contains(e.target) || active)return;
    active={id:e.pointerId,x:e.clientX,y:e.clientY,from:orientation,type:e.pointerType,turn:false};
  }
  function onMove(e){
    if(!active || active.id!==e.pointerId)return;
    if(active.type==='mouse'){
      const {left,top,right,bottom}=art.getBoundingClientRect();
      if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom){blockClick=true;finish();return;}
    }
    const dx=e.clientX-active.x,dy=e.clientY-active.y;
    if(!active.turn){
      const axis=gestureAxis(dx,dy);
      if(axis==='pending')return;
      blockClick=true;
      if(axis==='native'||!canTurn()){finish();return;}
      stopReturn();
      active.from=orientation;
      active.turn=true;
      scene.dataset.dragging='true';
      abandonHover();detailFocus=-1;chooseTouch(-1);
      try{art.setPointerCapture(e.pointerId);}catch{/* pointer released already */}
    }
    // No preventDefault: touch-action expresses native pan-y + pinch-zoom.
    applyYaw(rotationAfterDrag(active.from,dx,active.type));
  }
  function onUp(e){
    if(active?.id===e.pointerId)finish();
  }
  function onCancel(e){
    if(active?.id===e.pointerId){blockClick=true;finish();}
  }
  function onClick(e) {
    // A pointer-generated click after a drag/swipe cannot activate any anchor.
    if(blockClick && e.detail!==0){blockClick=false;e.preventDefault();e.stopImmediatePropagation();return;}
    const tile=e.target.closest?.('a.hit');
    if(!tile || e.detail===0)return; // Native keyboard click always follows the actual link.
    const recent=lastPointer && performance.now()-lastPointer.time<1800;
    const touch=(recent && lastPointer.type==='touch') || e.pointerType==='touch' || e.sourceCapabilities?.firesTouchEvents || (!recent && coarse.matches);
    if(touch){
      e.preventDefault();
      abandonHover();focus=detailFocus=-1;
      chooseTouch(Number(tile.dataset.index));
    }
  }
  function onLeave(e){
    if(active&&active.id===e.pointerId&&active.type==='mouse'){blockClick=true;finish();}
  }
  function enableInput(){
    controller=new AbortController();
    const opts={signal:controller.signal},passive={...opts,passive:true};
    scene.addEventListener('pointerdown',onDown,passive);
    window.addEventListener('pointermove',onMove,passive);
    window.addEventListener('pointerup',onUp,passive);
    window.addEventListener('pointercancel',onCancel,passive);
    // Transfer from a touch's implicit canvas/plaque capture bubbles through art.
    // Only loss of art's *own* capture cancels its active drag. pointercancel is still unconditional.
    art.addEventListener('lostpointercapture',e=>{if(e.target===art)onCancel(e);},passive);
    art.addEventListener('pointerleave',onLeave,passive);
    scene.addEventListener('pointermove',onBridgeMove,passive);
    scene.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'){abandonHover();paint();}},passive);
    details.addEventListener('pointerenter',e=>{
      if(e.pointerType==='touch')return;
      onAction=true;cancelCandidate();cancelGrace();
    },passive);
    details.addEventListener('pointerleave',e=>{
      if(e.pointerType!=='touch'){onAction=false;beginBridge(e);}
    },passive);
    details.addEventListener('focus',()=>{
      if(selected>=0){detailFocus=selected;paint();}
    },opts);
    details.addEventListener('blur',()=>{detailFocus=-1;paint();},opts);
    window.addEventListener('blur',()=>{if(active){blockClick=true;finish();}else endKeyboardTurn();},opts);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){
        if(active){blockClick=true;finish({center:false});}
        returnToCenter({immediate:true});
      }
    },opts);
    media.addEventListener('change',e=>{
      if(e.matches){
        selectionMotion?.cancel();selectionMotion=null;
        if(!active?.turn&&(returnFrame||returnDelay))returnToCenter({immediate:true});
      }
    },opts);
    scene.addEventListener('click',onClick,{...opts,capture:true});
    layer.addEventListener('dragstart',e=>e.preventDefault(),opts);
    stage.tabIndex=0;
    stage.setAttribute('role','group');
    stage.setAttribute('aria-label',t.surface);
    stage.setAttribute('aria-describedby','scene-keys');
    stage.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Home Escape');
    stage.addEventListener('keydown',e=>{
      if(!canTurn()||active?.turn)return;
      if(e.key==='Home'||e.key==='Escape'){e.preventDefault();returnToCenter({immediate:true});return;}
      const dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
      if(dir){e.preventDefault();stopReturn();applyYaw(clamp(orientation-dir*4,angleLimit(coarse.matches?'touch':'mouse')));}
    },opts);
    stage.addEventListener('keyup',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();endKeyboardTurn();}
    },opts);
    stage.addEventListener('blur',endKeyboardTurn,opts);
  }
  try {
    await hero.init();
    if(!hero.ready)throw new Error('Render not ready');
    for(let i=0;i<slugs.length;i++)addLink(i);
    hero.onArtwork=positionHits;hero.onArtwork();
    enableInput();
    document.body.dataset.mode='webgl';layer.hidden=false;controls.hidden=false;poster.setAttribute('aria-hidden','true');
    hero.startLoop();paint();
  } catch {fallback();}
}
