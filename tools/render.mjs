import { readFileSync, writeFileSync, mkdirSync, existsSync, unlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { youtube, siteUrl } from '../js/site-config.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const languages = {'pt-BR':'Português','en':'English','es':'Español','zh-CN':'简体中文'};
const modes = ['Perk_BR','Skull_Island','Perk_Night'];
const escapes = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const e = value => String(value).replace(/[&<>"']/g, character => escapes[character]);
const base = siteUrl ? new URL(siteUrl.endsWith('/') ? siteUrl : siteUrl + '/') : null;
if (base && base.protocol !== 'https:') throw new Error('siteUrl must use HTTPS.');
const permalink = lang => lang === 'pt-BR' ? '' : lang + '/';
const absolute = path => new URL(path, base).href;
const anchors = ['game','modes','arsenal','gallery'];
const android = '<svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="currentColor"><path d="m7.1 7.2-1.5-2.6.9-.5 1.6 2.7a10 10 0 0 1 7.8 0l1.6-2.7.9.5-1.5 2.6A9 9 0 0 1 21 14H3a9 9 0 0 1 4.1-6.8ZM8 10a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm8 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/></svg>';

for (const lang of Object.keys(languages)) {
  const p = lang === 'pt-BR' ? './' : '../';
  const t = JSON.parse(readFileSync(resolve(root,'locales',lang+'.json'),'utf8'));
  const image = (id, alt, sizes, eager = false) => {
    const large = id === 6 || id === 7;
    const candidates = [640,1280,...(large ? [1920] : [])].map(width => p+'assets/images/'+id+'-'+width+'.webp '+width+'w').join(', ');
    return '<img src="'+p+'assets/images/'+id+'-1280.webp" srcset="'+candidates+'" sizes="'+sizes+'" alt="'+e(alt)+'" '+(eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"')+'>';
  };
  const badge = '<img width="359" height="132" src="'+p+'assets/branding/mil-wordmark.webp" alt="PROJECT MIL">';
  const brand = '<a class="brand" href="#top" aria-label="PROJECT MIL">'+badge+'</a>';
  const navigation = t.nav.map((label,i) => '<a href="#'+anchors[i]+'">'+e(label)+'</a>').join('');
  const cta = '<a class="button primary" href="#android">'+android+e(t.download)+'</a>';
  const community = '<a class="button secondary" href="'+e(youtube)+'">'+e(t.community[3])+'</a>';
  const lines = t.modeNames.map((name,i) => {
    const cover = p+'assets/images/'+modes[i]+'-'+lang+'.webp';
    return '<article class="mode" id="brief-'+i+'"><figure><button type="button" class="zoom" data-full="'+cover+'" data-title="'+e(name)+'" aria-label="'+e(t.gallery[2]+': '+name)+'"><img src="'+cover+'" width="1280" height="720" loading="lazy" decoding="async" alt="'+e(t.modes[2]+': '+name)+'"></button></figure><div><h3>'+e(name)+'</h3><p>'+e(t.modeText[i])+'</p></div></article>';
  }).join('');
  const modePicker = t.modeNames.map((name,i) => '<button type="button" data-mode="'+i+'" aria-controls="brief-'+i+'" aria-pressed="'+(i===0)+'">'+e(name)+'</button>').join('');
  const gallery = t.photos.map((name,i) => '<figure><button type="button" class="zoom" data-gallery data-full="'+p+'assets/images/'+(i+1)+'-'+(i>=5?1920:1280)+'.webp" data-title="'+e(name)+'" aria-label="'+e(t.gallery[2]+': '+name)+'">'+image(i+1,name,'(min-width: 980px) 31vw, (min-width: 580px) 48vw, 94vw')+'</button><figcaption>'+e(name)+'</figcaption></figure>').join('');
  const metadata = base ? '<link rel="canonical" href="'+e(absolute(permalink(lang)))+'">'+Object.keys(languages).map(code=>'<link rel="alternate" hreflang="'+code+'" href="'+e(absolute(permalink(code)))+'">').join('')+'<link rel="alternate" hreflang="x-default" href="'+e(absolute(''))+'"><meta property="og:url" content="'+e(absolute(permalink(lang)))+'">' : '';
  const share = base ? absolute('assets/images/share.jpg') : p+'assets/images/share.jpg';
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>PROJECT MIL | Freeroam Entertainment</title>
<meta name="description" content="${e(t.description)}">
<meta name="theme-color" content="#10130f">
<meta property="og:type" content="website">
<meta property="og:site_name" content="PROJECT MIL">
<meta property="og:locale" content="${({'pt-BR':'pt_BR',en:'en_US',es:'es_ES','zh-CN':'zh_CN'})[lang]}">
<meta property="og:title" content="PROJECT MIL | Freeroam Entertainment">
<meta property="og:description" content="${e(t.description)}">
<meta property="og:image" content="${e(share)}">
<meta property="og:image:alt" content="${e(t.heroAlt)}">
<meta name="twitter:card" content="summary_large_image">
${metadata}
<link rel="icon" href="${p}assets/branding/favicon.png" type="image/png">
<link rel="stylesheet" href="${p}css/styles.css">
<script defer src="${p}js/main.js"></script>
<script type="module" src="${p}js/android.mjs"></script>
</head>
<body id="top" data-root="${p}"${lang==='pt-BR'?' data-default=""':''}>
<a class="skip" href="#content">${e(t.skip)}</a>
<header class="site-header"><div class="wrap header-layout">
${brand}
<nav class="desktop-nav" aria-label="${e(t.menu)}">${navigation}<a href="${e(youtube)}">YouTube</a></nav>
<div class="header-actions">
<label class="sr-only" for="language">${e(t.language)}</label>
<select id="language" aria-label="${e(t.language)}">${Object.entries(languages).map(([code,name])=>'<option value="'+p+permalink(code)+'" lang="'+code+'"'+(lang===code?' selected':'')+'>'+name+'</option>').join('')}</select>
<details class="mobile-nav"><summary>${e(t.menu)}</summary><nav aria-label="${e(t.menu)}">${navigation}<a href="${e(youtube)}">YouTube</a><a href="#android">${e(t.download)}</a></nav></details>
<a class="header-download" href="#android">${android} Android</a>
</div></div></header>
<main id="content">
<section class="hero" aria-labelledby="hero-title">
${image(6,t.photos[5],'100vw',true)}
<div class="wrap hero-content"><div class="hero-mark">${badge}<span>MODERN INFANTRY LEAGUE</span></div>
<h1 id="hero-title">${e(t.hero[0])}<br><em>${e(t.hero[1])}</em></h1>
<p>${e(t.hero[2])}</p><div class="actions">${cta}<a class="button secondary" href="#game">${e(t.hero[3])}</a></div>
<span class="status">${e(t.status)}</span></div>
<div class="hero-caption"><div class="wrap"><span>${e(t.photos[5])}</span><span>FREEROAM ENTERTAINMENT</span></div></div>
</section>
<section class="wrap section about" id="game"><div class="section-copy"><p class="kicker">${e(t.about[0])}</p><h2>${e(t.about[1])}</h2><p>${e(t.about[2])}</p></div>
<figure>${image(1,t.photos[0],'(min-width: 850px) 60vw, 100vw')}<figcaption>${e(t.photos[0])}</figcaption></figure></section>
<section class="mode-section" id="modes"><div class="wrap section"><p class="kicker">${e(t.modes[0])}</p><h2>${e(t.modes[1])}</h2><div class="mode-picker" hidden>${modePicker}</div><div class="mode-list">${lines}</div></div></section>
<section class="wrap section" id="arsenal"><div class="section-copy"><p class="kicker">${e(t.arsenal[0])}</p><h2>${e(t.arsenal[1])}</h2><p>${e(t.arsenal[2])}</p></div><div class="weapons">
${[2,3].map((id,i)=>'<figure>'+image(id,t.photos[id-1],'(min-width: 720px) 48vw, 95vw')+'<figcaption><strong>'+ (i ? 'FR (P06)' : 'GM6')+'</strong><span>'+e(t.arsenal[i+3])+'</span></figcaption></figure>').join('')}
</div></section>
<section class="gallery-section" id="gallery"><div class="wrap section"><p class="kicker">${e(t.gallery[0])}</p><h2>${e(t.gallery[1])}</h2><div class="gallery">${gallery}</div></div></section>
<section class="community"><div class="wrap community-layout"><figure class="operator-portrait"><img src="${p}assets/images/operator.webp" width="344" height="456" alt="" loading="lazy" decoding="async"></figure><div class="community-copy"><p class="kicker">${e(t.community[0])}</p><h2>${e(t.community[1])}</h2><p>${e(t.community[2])}</p>${community}</div></div></section>
<section class="android" id="android"><div class="wrap section android-content"><div><p class="kicker">${e(t.android[0])}</p><h2>${e(t.android[1])}</h2><p data-apk-copy data-ready="${e(t.android[4])}">${e(t.android[2])}</p>
<button class="button primary" type="button" data-apk-button disabled>${android}<span>${e(t.download)}<span data-apk-soon> · ${e(t.android[3])}</span></span></button></div><figure class="menu-art"><img src="${p}assets/images/mil-menu.webp" width="1280" height="720" alt="" loading="lazy" decoding="async"></figure></div></section>
</main>
<footer class="wrap footer"><div>${brand}<p>${e(t.footer)}</p></div><nav aria-label="${e(t.menu)}">${navigation}<a href="${e(youtube)}">YouTube</a></nav></footer>
<dialog id="viewer" aria-labelledby="viewer-caption"><div class="viewer-layout"><button type="button" data-close aria-label="${e(t.gallery[5])}">×</button><img alt=""><div class="viewer-controls"><button type="button" data-prev aria-label="${e(t.gallery[3])}">‹</button><p id="viewer-caption"></p><button type="button" data-next aria-label="${e(t.gallery[4])}">›</button></div></div></dialog>
</body></html>`;
  const directory = resolve(root,permalink(lang));
  mkdirSync(directory,{recursive:true});
  writeFileSync(resolve(directory,'index.html'),html);
}
const sitemap = resolve(root,'sitemap.xml');
if (base) {
  writeFileSync(sitemap,'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(languages).map(lang=>'<url><loc>'+e(absolute(permalink(lang)))+'</loc></url>').join('')+'</urlset>\n');
} else if (existsSync(sitemap)) unlinkSync(sitemap);
writeFileSync(resolve(root,'robots.txt'),'User-agent: *\nAllow: /\n'+(base?'Sitemap: '+absolute('sitemap.xml')+'\n':''));
