import { apkUrl } from './site-config.mjs';
const placeholder = document.querySelector('[data-apk-button]');
if (apkUrl && placeholder) {
  try {
    const url = new URL(apkUrl);
    if (url.protocol === 'https:') {
      const link = document.createElement('a');
      link.className = placeholder.className;
      link.href = url.href;
      const soon = placeholder.querySelector('[data-apk-soon]');
      soon.remove();
      link.append(...placeholder.childNodes);
      placeholder.replaceWith(link);
      const copy = document.querySelector('[data-apk-copy]');
      copy.textContent = copy.dataset.ready;
      document.querySelector('.header-android small')?.remove();
      document.querySelector('.header-android > span')?.remove();
    }
  } catch {}
}
