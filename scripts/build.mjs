import {mkdir,writeFile,cp,rm,readFile,access} from 'node:fs/promises';
import {catalog} from '../src/catalog.mjs';
import {brands,navs} from '../src/premium-brands.mjs';
import {h,esc,tr} from '../src/premium-helpers.mjs';
import {groupA} from '../src/premium-group-a.mjs';
import {groupB} from '../src/premium-group-b.mjs';
import {groupC} from '../src/premium-group-c.mjs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {registry} from '../src/registry.mjs';
import {registryHome,registryDetail,standalone,registryManifest} from '../src/registry-pages.mjs';
const artAlt=JSON.parse(await readFile(new URL('../public/art/manifest.json',import.meta.url),'utf8'));
const root=fileURLToPath(new URL('../',import.meta.url)),dist=join(root,'dist');
const renderers={...groupA,...groupB,...groupC};
const attrs=d=>`style="--accent:${d.accent};--dark:${d.dark}" data-pattern="${d.pattern}"`;
function page({title,faTitle,body,extra='',d=null}){
 const own=Boolean(d&&groupA[d.slug]), nav=navs[d?.slug];
 const menu=d&&!own?`<nav class="site-menu" aria-label="Site navigation"><a href="#features">${tr('Explore','بررسی')}</a>${nav&&nav[0]!=='features'?`<a href="#${nav[0]}">${tr(nav[1],nav[2])}</a>`:''}<a href="#page-footer">${tr('Information','اطلاعات')}</a></nav>`:'';
 const brand=d&&!own?tr(d.brand,d.faBrand):'ARX STUDIO';
 const isRegistry=extra==='registry-page';
 const logo=d&&!own?'#main':'/';
 return `<!doctype html>
<html lang="en" dir="ltr" data-theme="light" data-title-en="${esc(title)}" data-title-fa="${esc(faTitle)}" ${d?attrs(d):''}>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(d?.subtitle||(isRegistry?'Original UI component, background and motion registry with 25 commercial templates.':'25 commercial bilingual website starter concepts.'))}"><title>${esc(title)}</title><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/premium.css">${d?`<link rel="stylesheet" href="/premium-a.css"><link rel="stylesheet" href="/premium-b.css">`:''}<script src="/app.js" defer></script>${isRegistry?'<link rel="stylesheet" href="/registry.css"><link rel="stylesheet" href="/registry-demo.css"><script src="/registry-demo.js" defer></script><script src="/registry.js" defer></script>':''}${d?`<script src="/premium-a.js" defer></script><script src="/premium-b.js" defer></script><script src="/premium-c.js" defer></script>`:''}</head>
<body class="${extra}"><a class="skip" href="#main">${tr('Skip to content','پرش به محتوا')}</a>
<header><div class="shell nav"><a class="mark" href="${logo}"><i aria-hidden="true"></i><span>${brand}</span></a>${menu}<div class="actions">${!d?`<a class="site-link" href="/registry/">${tr('UI library','کتابخانه رابط')}</a><a class="site-link" href="/gallery/">${tr('Templates','قالب‌ها')}</a>`:''}${d?`<a class="site-link" href="/gallery/">${tr('All templates','همه قالب‌ها')}</a>`:''}<button data-theme-toggle aria-label="Toggle theme" aria-pressed="false">☾ Dark</button><button data-lang-toggle aria-label="Change language to Persian">فارسی</button></div></div></header>
<main id="main" class="shell">${body}</main>
<footer id="page-footer"><div class="shell"><a href="/gallery/">← ${tr('All 25 templates · ARX Studio','همه ۲۵ قالب · استودیو ARX')}</a>${tr('Original independent design · demo content','طراحی مستقل و اصیل · محتوای نمونه')}${d?`<small>${tr('Template codename','نام شاخه قالب')}: ${esc(d.slug)}</small>`:''}</div></footer></body></html>`;
}
const list=catalog.map(d=>({...d,brand:brands[d.slug][0],faBrand:brands[d.slug][1]}));
const card=(d,i)=>`<a class="template-card" data-search="${esc([d.dragon,d.faDragon,d.category,d.faCategory,d.brand,d.faBrand].join(' ').toLowerCase())}" href="/templates/${d.slug}/"><div class="preview-window"><div class="preview-chrome" aria-hidden="true"><i></i><i></i><i></i></div><img src="/art/${d.slug}.svg" width="800" height="560" loading="lazy" decoding="async" alt="${esc(artAlt[d.slug].en)}" data-alt-en="${esc(artAlt[d.slug].en)}" data-alt-fa="${esc(artAlt[d.slug].fa)}"></div><div class="card-info"><div><span class="card-index">${String(i+1).padStart(2,'0')} / ${tr(d.category,d.faCategory)}</span><h3>${tr(d.brand,d.faBrand)}</h3><p>${tr('Branch','شاخه')}: ${esc(d.slug)} </p></div><span aria-hidden="true">↗</span></div></a>`;
const gallery=page({title:'ARX Studio · 25 commercial templates',faTitle:'استودیو ARX · ۲۵ قالب تجاری',extra:'studio-gallery',body:`<section class="intro"><div><p class="p-kicker">${tr('Open source design collection','مجموعه طراحی متن‌باز')}</p><h1>${tr('Build something remarkable.','چیزی چشمگیر بسازید.')}</h1><p>${tr('Twenty-five distinct website concepts. One shared engineering foundation. Every template includes Persian RTL and a dedicated dark appearance.','بیست‌وپنج مفهوم وب‌سایت متمایز. یک زیرساخت مهندسی مشترک. هر قالب شامل راست‌به‌چپ فارسی و حالت تیره اختصاصی است.')}</p></div><div class="intro-aside"><div class="counter" aria-hidden="true">25.</div><p>${tr('From a studio portfolio to an industrial service platform. Choose a foundation, then build your own brand.','از پورتفولیوی استودیو تا بستر خدمات صنعتی. زیرساخت را انتخاب و برند خود را توسعه دهید.')}</p></div></section><div class="filterbar"><label for="filter">${tr('Find a template','یافتن قالب')}</label><input id="filter" type="search" placeholder="Search category or brand…" data-placeholder-en="Search category or brand…" data-placeholder-fa="جست‌وجوی دسته یا برند…"><span id="count" aria-live="polite">25 templates</span></div><section class="gallery" aria-label="Template collection">${list.map(card).join('')}</section>`});
function detail(d){if(!renderers[d.slug])throw Error('No renderer: '+d.slug);return page({title:`${d.brand} · ${d.category}`,faTitle:`${d.faBrand} · ${d.faCategory}`,extra:'premium premium-'+d.slug,d,body:renderers[d.slug](d,h)});}
if(Object.keys(renderers).length!==25)throw Error('Expected 25 renderers');
await rm(dist,{recursive:true,force:true});await mkdir(dist,{recursive:true});await cp(join(root,'public'),dist,{recursive:true});
let selected='';try{selected=(await readFile(join(root,'.dragon'),'utf8')).trim()}catch(e){if(e.code!=='ENOENT')throw e}
const selectedIndex=list.findIndex(d=>d.slug===selected);if(selected&&selectedIndex===-1)throw Error('Unknown selected dragon '+selected);
const registryIndex=page({title:'ARX Studio · Original UI registry',faTitle:'استودیو ARX · کتابخانه رابط اصیل',extra:'registry-page',body:registryHome()});
const registryCss=await readFile(join(root,'public','registry-demo.css'),'utf8');
const registryJs=await readFile(join(root,'public','registry-demo.js'),'utf8');
const registryLicense=await readFile(join(root,'LICENSE'),'utf8');
await mkdir(join(dist,'registry','source'),{recursive:true});
await writeFile(join(dist,'registry','index.html'),registryIndex);
await writeFile(join(dist,'registry','manifest.json'),JSON.stringify(registryManifest(),null,2));
for(const asset of registry){
 const source=standalone(asset,registryCss,registryJs,registryLicense),dir=join(dist,'registry',asset.slug);
 await mkdir(dir);
 await writeFile(join(dir,'index.html'),page({title:asset.en+' · ARX Studio',faTitle:asset.fa+' · استودیو ARX',extra:'registry-page',body:registryDetail(asset,source)}));
 await writeFile(join(dist,'registry','source',asset.slug+'.html'),source);
}
await mkdir(join(dist,'gallery'));await writeFile(join(dist,'gallery','index.html'),gallery);
await writeFile(join(dist,'index.html'),selected?detail(list[selectedIndex]):registryIndex);
await mkdir(join(dist,'templates'));
for(const d of list){await access(join(dist,'art',d.slug+'.svg'));const dir=join(dist,'templates',d.slug);await mkdir(dir);await writeFile(join(dir,'index.html'),detail(d))}
await writeFile(join(dist,'catalog.json'),JSON.stringify(list,null,2));
await writeFile(join(dist,'404.html'),page({title:'Not found | ARX Studio',faTitle:'یافت نشد | استودیو ARX',extra:'studio-gallery',body:`<section class="intro"><div><h1>404</h1><p>${tr('This template was not found.','این قالب یافت نشد.')}</p><a class="p-btn" href="/gallery/">${tr('Return to gallery','بازگشت به گالری')}</a></div></section>`}));
console.log(`Built ${list.length} commercial templates, ARX Studio gallery and ${registry.length} registry assets`);
