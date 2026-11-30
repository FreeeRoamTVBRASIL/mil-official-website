(() => {
  const language = document.querySelector('#language');
  const current = document.documentElement.lang;
  const options = [...language.options];
  const storageKey = 'mil-site-language';
  const store = value => { try { localStorage.setItem(storageKey, value); } catch {} };
  const saved = () => { try { return localStorage.getItem(storageKey); } catch { return null; } };
  if (document.body.hasAttribute('data-default') && !location.hash && !new URLSearchParams(location.search).has('lang')) {
    const match = (saved() ? [saved()] : navigator.languages).map(value =>
      options.find(option => option.lang === value || option.lang.split('-')[0] === value.split('-')[0])
    ).find(Boolean);
    if (match && match.lang !== current) location.replace(match.value);
  }
  language.addEventListener('change', () => {
    store(options[language.selectedIndex].lang);
    location.assign(language.value + location.hash);
  });
  const menu = document.querySelector('.mobile-nav');
  menu.addEventListener('click', event => { if (event.target.closest('a')) menu.open = false; });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  const picker = document.querySelector('.mode-picker');
  const modeButtons = [...picker.querySelectorAll('button')];
  const modePanels = [...document.querySelectorAll('.mode')];
  const selectMode = selected => {
    modeButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === selected)));
    modePanels.forEach((panel, index) => panel.hidden = index !== selected);
  };
  modeButtons.forEach((button, index) => button.addEventListener('click', () => selectMode(index)));
  selectMode(0);
  picker.hidden = false;

  const viewer = document.querySelector('#viewer');
  const picture = viewer.querySelector('img');
  const caption = viewer.querySelector('#viewer-caption');
  const previous = viewer.querySelector('[data-prev]');
  const next = viewer.querySelector('[data-next]');
  const close = viewer.querySelector('[data-close]');
  const gallery = [...document.querySelectorAll('[data-gallery]')];
  let index = -1;
  let opener;
  let touchStart;
  const show = button => {
    picture.src = button.dataset.full;
    picture.alt = caption.textContent = button.dataset.title;
  };
  const step = delta => {
    if (index < 0) return;
    index = (index + delta + gallery.length) % gallery.length;
    show(gallery[index]);
  };
  document.querySelectorAll('.zoom').forEach(button => button.addEventListener('click', () => {
    opener = button;
    index = gallery.indexOf(button);
    previous.hidden = next.hidden = index < 0;
    show(button);
    viewer.showModal();
    close.focus();
  }));
  close.addEventListener('click', () => viewer.close());
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  viewer.addEventListener('close', () => {
    picture.removeAttribute('src');
    opener?.focus();
  });
  viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  picture.addEventListener('touchstart', event => { touchStart = event.changedTouches[0]; }, { passive: true });
  picture.addEventListener('touchend', event => {
    if (!touchStart) return;
    const end = event.changedTouches[0];
    const delta = end.clientX - touchStart.clientX;
    if (Math.abs(delta) > 55 && Math.abs(delta) > Math.abs(end.clientY - touchStart.clientY)) step(delta < 0 ? 1 : -1);
    touchStart = null;
  }, { passive: true });
})();
