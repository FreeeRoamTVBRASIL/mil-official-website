(() => {
  const html = document.documentElement;
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const language = document.querySelector('#language');
  const options = [...language.options];
  if (document.body.hasAttribute('data-default') && !location.hash && !new URLSearchParams(location.search).has('lang')) {
    const match = (read('mil-site-language') ? [read('mil-site-language')] : navigator.languages).map(value => options.find(o => o.lang === value || o.lang.split('-')[0] === value.split('-')[0])).find(Boolean);
    if (match && match.lang !== html.lang) location.replace(match.value);
  }
  language.addEventListener('change', () => {
    save('mil-site-language', options[language.selectedIndex].lang);
    location.assign(language.value + location.hash);
  });
  document.querySelectorAll('.footer-languages a').forEach(a => a.addEventListener('click', () => save('mil-site-language', a.lang)));

  const menu = document.querySelector('#chapter-menu');
  const menuToggle = document.querySelector('.menu-toggle');
  menuToggle.addEventListener('click', () => { menu.showModal(); menuToggle.setAttribute('aria-expanded','true'); });
  document.querySelector('[data-menu-close]').addEventListener('click', () => menu.close());
  menu.addEventListener('close', () => { menuToggle.setAttribute('aria-expanded','false'); menuToggle.focus({preventScroll:true}); });
  menu.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => menu.close()));

  // A single frame is scheduled per scroll/resize. Only intersecting scenes are measured.
  // There are no perpetual RAF loops, wheel interception or full-page image canvases.
  const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const lowResource = navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  let choice = read('mil-site-motion');
  let reduced = false;
  let frame = 0;
  const active = new Set();
  const header = document.querySelector('.site-header');
  const motionButton = document.querySelector('button[data-motion]');
  const clamp = n => Math.max(0,Math.min(1,n));
  const render = () => {
    frame = 0;
    header.classList.toggle('scrolled', window.scrollY > 40);
    if (reduced || document.hidden) return;
    const vh = window.innerHeight;
    const updates = [...active].map(el => {
      const r = el.getBoundingClientRect();
      return [el, clamp(-r.top/Math.max(1,r.height-vh)), clamp((vh-r.top)/(r.height+vh))];
    });
    for (const [el,p,q] of updates) {
      el.style.setProperty('--p',p.toFixed(4));
      el.style.setProperty('--q',q.toFixed(4));
    }
  };
  const request = () => { if (!frame) frame = requestAnimationFrame(render); };
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) entry.isIntersecting ? active.add(entry.target) : active.delete(entry.target);
    request();
  },{rootMargin:'15% 0px'});
  document.querySelectorAll('.scroll-scene').forEach(el => observer.observe(el));
  const setMotion = () => {
    reduced = choice === 'reduce' || (choice !== 'full' && (reducedQuery.matches || lowResource));
    html.dataset.motion = reduced ? 'reduce' : 'full';
    motionButton.setAttribute('aria-pressed',String(reduced));
    motionButton.textContent = reduced ? motionButton.dataset.fullMotion : motionButton.dataset.reduce;
    request();
  };
  motionButton.addEventListener('click', () => { choice = reduced ? 'full' : 'reduce'; save('mil-site-motion',choice); setMotion(); });
  reducedQuery.addEventListener('change',setMotion);
  setMotion();
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',request,{passive:true});
  window.addEventListener('pageshow',request);
  document.addEventListener('visibilitychange',request);

  const tabs = [...document.querySelectorAll('[data-mode]')];
  const panels = [...document.querySelectorAll('.mode-panel')];
  const select = index => {
    tabs.forEach((tab,i) => { tab.setAttribute('aria-selected',String(i===index)); tab.tabIndex = i===index ? 0 : -1; });
    panels.forEach((panel,i) => panel.hidden = i!==index);
    request();
  };
  tabs.forEach((tab,index) => {
    tab.addEventListener('click',() => select(index));
    tab.addEventListener('keydown',event => {
      let next;
      if(event.key==='ArrowRight') next=(index+1)%tabs.length;
      if(event.key==='ArrowLeft') next=(index+tabs.length-1)%tabs.length;
      if(event.key==='Home') next=0;
      if(event.key==='End') next=tabs.length-1;
      if(next!==undefined){event.preventDefault();select(next);tabs[next].focus({preventScroll:true});}
    });
  });

  const viewer = document.querySelector('#viewer');
  const picture = viewer.querySelector('img');
  const caption = viewer.querySelector('#viewer-caption');
  const previous = viewer.querySelector('[data-prev]');
  const next = viewer.querySelector('[data-next]');
  const close = viewer.querySelector('[data-close]');
  const gallery = [...document.querySelectorAll('[data-gallery]')];
  let index = -1, opener, touchStart;
  const show = button => { picture.src = button.dataset.full; picture.alt = caption.textContent = button.dataset.title; };
  const step = delta => { if(index<0)return;index=(index+delta+gallery.length)%gallery.length;show(gallery[index]); };
  document.querySelectorAll('[data-full]').forEach(button => button.addEventListener('click',() => {
    opener=button;index=gallery.indexOf(button);previous.hidden=next.hidden=index<0;show(button);viewer.showModal();close.focus();
  }));
  close.addEventListener('click',()=>viewer.close());
  previous.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
  viewer.addEventListener('close',()=>{picture.removeAttribute('src');opener?.focus({preventScroll:true});});
  viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close();});
  viewer.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();step(event.key==='ArrowLeft'?-1:1);}});
  picture.addEventListener('touchstart',event=>{touchStart=event.changedTouches[0];},{passive:true});
  picture.addEventListener('touchend',event=>{if(!touchStart)return;const end=event.changedTouches[0],delta=end.clientX-touchStart.clientX;if(Math.abs(delta)>55&&Math.abs(delta)>Math.abs(end.clientY-touchStart.clientY))step(delta<0?1:-1);touchStart=null;},{passive:true});
})();
