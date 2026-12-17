(function () {
  const body = document.body;
  if (body) {
    body.classList.add('js-enabled');
  }
  const header = document.querySelector('[data-proto-header]');
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobilePanel = header ? header.querySelector('.site-header__panel') : null;
  if (header && body && body.classList.contains('service-page--quickbooks-hero') && document.getElementById('quickbooks-main')) {
  // G6.1 FINAL-AUDIT: only the rebuilt QuickBooks pages use this controller.
  const qbHeaderQuery = window.matchMedia('all');
  const qbMenuQuery = window.matchMedia('(max-width: 1024px)');
  const root = document.documentElement;
  root.classList.add('fs-qb-header-audit');
  const yPosition = () => {
    const scroller = document.scrollingElement || root;
    return Math.max(0, Math.min(scroller.scrollTop, Math.max(0, scroller.scrollHeight - scroller.clientHeight)));
  };
  let low = yPosition(), high = low, queued = false;
  let width = window.innerWidth;
  const originalMenuLabel = menuToggle?.getAttribute('aria-label') || 'Open menu';
  const russian = root.lang.toLowerCase().startsWith('ru');
  const openLabel = russian ? 'Открыть меню' : originalMenuLabel;
  const closeLabel = russian ? 'Закрыть меню' : 'Close menu';
  function keyboardFocusInHeader() {
    const active = document.activeElement;
    return !!active && header.contains(active) && active.matches(':focus-visible');
  }
  function reveal() {
    header.classList.remove('is-hidden-mobile');
    low = high = yPosition();
  }
  function measureHeader() {
    root.style.setProperty('--fs-qb-header-height', `${header.offsetHeight}px`);
  }
  function syncHeader() {
    queued = false;
    const y = yPosition();
    const compact = header.classList.contains('is-scrolled') ? y > 8 : y > 32;
    header.classList.toggle('is-scrolled', compact);
    if (!qbHeaderQuery.matches || header.classList.contains('is-open') || keyboardFocusInHeader() || y < 20) {
      reveal();
      return;
    }
    if (header.classList.contains('is-hidden-mobile')) {
      high = Math.max(high, y);
      if (high - y >= 6) reveal();
    } else {
      low = Math.min(low, y);
      if (y > 96 && y - low >= 24) {
        header.classList.add('is-hidden-mobile');
        high = y;
      }
    }
  }
  function schedule() {
    if (!queued) { queued = true; window.requestAnimationFrame(syncHeader); }
  }
  function setMenu(open, restoreFocus = false) {
    if (!menuToggle) return;
    header.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? closeLabel : openLabel);
    if (mobilePanel) mobilePanel.hidden = !open;
    reveal();
    if (restoreFocus && menuToggle.getClientRects().length) menuToggle.focus({preventScroll: true});
    measureHeader();
  }
  function resetLayout() {
    if (header.classList.contains('is-open')) setMenu(false);
    reveal();
    measureHeader();
    schedule();
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', () => {
    if (window.innerWidth !== width) { width = window.innerWidth; resetLayout(); }
    else measureHeader();
  }, {passive:true});
  window.addEventListener('orientationchange', resetLayout, {passive:true});
  window.addEventListener('pageshow', resetLayout);
  for (const query of [qbHeaderQuery, qbMenuQuery]) {
    if (query.addEventListener) query.addEventListener('change', resetLayout);
    else query.addListener(resetLayout);
  }
  if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
  header.addEventListener('focusin', () => { if (keyboardFocusInHeader()) reveal(); });
  // A touch on page content switches from keyboard navigation to touch navigation.
  // Keep keyboard focus protection, but do not pin the bar during a subsequent swipe.
  document.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && !header.contains(event.target) && !header.classList.contains('is-open') && keyboardFocusInHeader()) {
      document.activeElement.blur();
      reveal();
    }
  }, {passive:true});
  if (menuToggle) {
    setMenu(false);
    menuToggle.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
    header.addEventListener('keydown', event => {
      if (event.key === 'Escape' && header.classList.contains('is-open')) { event.preventDefault(); setMenu(false, true); }
    });
    header.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      if (qbMenuQuery.matches && header.classList.contains('is-open')) setMenu(false);
    }));
  }
  syncHeader();
  measureHeader();
  // Preserve FINAL-AUDIT thresholds, close the overlay if keyboard or touch leaves it.
  const closeOutside = event => {
    if (header.classList.contains('is-open') && !header.contains(event.target)) setMenu(false);
  };
  document.addEventListener('pointerdown', closeOutside, {passive:true});
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('is-open')) setMenu(false,true);
  });
  const cases=[...document.querySelectorAll('.q-case')];
  const offerings=[...document.querySelectorAll('.q-services article')];
  const reset = (choice) => {
    for(const item of offerings) item.classList.toggle('matched', !!choice && item.id === 'pm-'+choice.dataset.match);
  };
  cases.forEach(entry => entry.addEventListener('toggle', () => {
    if(entry.open) {
      cases.forEach(other => { if(other!==entry) other.open=false; });
      reset(entry);
    } else if(!cases.some(other=>other.open)) reset();
  }));
  const allDetails = document.querySelectorAll('.q62 details');
  allDetails.forEach(item=> item.addEventListener('keydown', event=>{
    if(event.key==='Escape'&&item.open){item.open=false;item.querySelector('summary').focus({preventScroll:true})}
  }));
  function openHash(){
    const target=document.getElementById(location.hash.slice(1));
    if(target?.matches('details')) target.open=true;
  }
  addEventListener('hashchange',openHash);openHash();
  if('IntersectionObserver' in window){
    const revealOnce = new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting) {
          entry.target.classList.add('entered');
          revealOnce.unobserve(entry.target);
        }
      });
    },{rootMargin:'0px 0px -10% 0px'});
    document.querySelectorAll('[data-enter]').forEach(el => revealOnce.observe(el));
  }
  const meter=document.querySelector('.q-meter'), boxes=[...document.querySelectorAll('.q-list input')];
  if(meter&&boxes.length){
    const updateMeter=()=>{
      const done=boxes.filter(b=>b.checked).length;
      meter.style.setProperty('--completed',done/boxes.length);
      meter.querySelector('output').textContent=russian?'Готово: '+done+' из '+boxes.length:done+' of '+boxes.length+' ready';
    };
    meter.hidden=false; updateMeter();
    boxes.forEach(el=>el.addEventListener('change',updateMeter));addEventListener('pageshow',updateMeter)
  }


  }
  if (body) {
    body.classList.add('proto-ready');
  }

  (function setupChatbaseWidget() {
    const CHATBOT_ID = 'L9Rqcw-6NJyxiL2AcTbtP';
    const CHATBASE_DOMAIN = 'www.chatbase.co';
    const CHATBASE_SCRIPT_SELECTOR = 'script[data-chatbase-loader="1"]';

    if (document.querySelector('meta[name=fs-offline]') || !CHATBOT_ID || window.__fsChatbaseBootstrapped) return;
    window.__fsChatbaseBootstrapped = true;

    window.embeddedChatbotConfig = {
      chatbotId: CHATBOT_ID,
      domain: CHATBASE_DOMAIN
    };

    window.embeddedChatbotConfigLower = {
      chatbotId: CHATBOT_ID.toLowerCase(),
      domain: CHATBASE_DOMAIN
    };

    function injectChatbaseStyle() {
      if (document.querySelector('style[data-fs-chatbase-style="1"]')) return;
      const style = document.createElement('style');
      style.setAttribute('data-fs-chatbase-style', '1');
      style.textContent = [
        'iframe[src*="chatbase.co"] {',
        '  right: max(14px, calc(env(safe-area-inset-right, 0px) + 12px)) !important;',
        '  bottom: max(14px, calc(env(safe-area-inset-bottom, 0px) + 12px)) !important;',
        '  z-index: 72 !important;',
        '  border-radius: 16px !important;',
        '  box-shadow: 0 14px 30px rgba(13, 34, 53, 0.2) !important;',
        '}',
        '@media (max-width: 760px) {',
        '  iframe[src*="chatbase.co"] {',
        '    right: max(10px, calc(env(safe-area-inset-right, 0px) + 10px)) !important;',
        '    bottom: max(10px, calc(env(safe-area-inset-bottom, 0px) + 10px)) !important;',
        '  }',
        '}'
      ].join('');
      document.head.appendChild(style);
    }

    function applyChatbasePositioning() {
      document.querySelectorAll('iframe[src*="chatbase.co"]').forEach(function (iframe) {
        iframe.style.setProperty('z-index', '72', 'important');
        iframe.style.setProperty('border-radius', '16px', 'important');
      });
    }

    function injectChatbaseScript() {
      if (document.querySelector(CHATBASE_SCRIPT_SELECTOR)) return;
      const script = document.createElement('script');
      script.src = 'https://www.chatbase.co/embed.min.js';
      script.setAttribute('chatbotId', CHATBOT_ID);
      script.setAttribute('chatbotid', CHATBOT_ID);
      script.setAttribute('data-chatbot-id', CHATBOT_ID);
      script.setAttribute('data-chatbotid', CHATBOT_ID);
      script.setAttribute('data-chatbot-id-lower', CHATBOT_ID.toLowerCase());
      script.setAttribute('domain', CHATBASE_DOMAIN);
      script.setAttribute('data-chatbase-loader', '1');
      script.defer = true;
      script.addEventListener('load', applyChatbasePositioning);
      script.addEventListener('error', function () {
        console.warn('Chatbase embed failed to load.');
      });
      document.body.appendChild(script);
    }

    injectChatbaseStyle();
    if (document.readyState === 'complete') {
      injectChatbaseScript();
    } else {
      window.addEventListener('load', injectChatbaseScript, { once: true });
    }

    const observer = new MutationObserver(function () {
      applyChatbasePositioning();
    });

    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }

    window.addEventListener('resize', applyChatbasePositioning, { passive: true });
    window.setTimeout(applyChatbasePositioning, 900);
  })();

})();
