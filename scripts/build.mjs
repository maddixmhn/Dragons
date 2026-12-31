import { mkdir, writeFile, cp, rm, readFile } from "node:fs/promises";
import { catalog } from "../src/catalog.mjs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url)), dist=join(root,"dist");
const esc = s=>String(s).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const tr=(en,fa,tag="span")=>`<${tag} data-en="${esc(en)}" data-fa="${esc(fa)}">${esc(en)}</${tag}>`;
const attrs=(d)=>`style="--accent:${d.accent};--dark:${d.dark}" data-pattern="${d.pattern}"`;
function page({title,faTitle,body,extra="",d=null}) {
return `<!doctype html>
<html lang="en" dir="ltr" data-theme="light" data-title-en="${esc(title)}" data-title-fa="${esc(faTitle)}" ${d?attrs(d):""}>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(d?.subtitle||"25 original, bilingual, open web template concepts.")}"><title>${esc(title)}</title><link rel="stylesheet" href="/style.css"><script src="/app.js" defer></script></head>
<body class="${extra}"><a class="skip" href="#main">${tr("Skip to content","پرش به محتوا")}</a>
<header><div class="shell nav"><a class="mark" href="/gallery/"><i aria-hidden="true"></i><span>DRAGONS</span></a><div class="actions"><button data-theme-toggle aria-label="Toggle theme" aria-pressed="false">☾ Dark</button><button data-lang-toggle aria-label="Change language to Persian">فارسی</button></div></div></header>
<main id="main" class="shell">${body}</main>
<footer><div class="shell"><a href="/gallery/">← ${tr("All 25 templates","همه ۲۵ قالب")}</a>${tr("Original independent design • demo content","طراحی مستقل و اصیل • محتوای نمونه")}</div></footer></body></html>`;
}
const card=(d,i)=>`<a class="template-card" data-search="${esc([d.dragon,d.faDragon,d.category,d.faCategory].join(" ").toLowerCase())}" href="/templates/${d.slug}/"><div class="art card-art" ${attrs(d)}><strong>${esc(d.dragon)}</strong><span class="index">${String(i+1).padStart(2,"0")}</span></div><div class="card-info"><div><h3>${tr(d.category,d.faCategory)}</h3><p>${tr(d.dragon,d.faDragon)}</p></div><span aria-hidden="true">↗</span></div></a>`;
const gallery = page({title:"Dragons · 25 worlds / one foundation",faTitle:"اژدهایان · ۲۵ جهان، یک زیرساخت",body:`<section class="intro"><div><div class="eyebrow">${tr("Open web template collection","مجموعه قالب‌های وب")}</div><h1>${tr("25 worlds. One foundation.","۲۵ جهان. یک زیرساخت.")}</h1><p>${tr("Distinct design directions for 25 industries. Light by default, dragon-inspired dark themes, and a complete Persian interface.","طراحی‌های متمایز برای ۲۵ حوزه. پیش‌فرض روشن، تم‌های تیره الهام‌گرفته از اژدها و رابط کامل فارسی.")}</p></div><div class="counter" aria-hidden="true">XXV</div></section><div class="filterbar"><label for="filter">${tr("Find a template","یافتن قالب")}</label><input id="filter" type="search" placeholder="Search category or dragon…" data-placeholder-en="Search category or dragon…" data-placeholder-fa="جست‌وجوی دسته یا اژدها…"><span id="count" aria-live="polite">25 templates</span></div><section class="gallery" aria-label="Template collection">${catalog.map(card).join("")}</section>`});
function detail(d,i){return page({title:`${d.dragon} · ${d.category} | Dragons`,faTitle:`${d.faDragon} · ${d.faCategory} | اژدهایان`,extra:`layout-${d.layout}`,d,body:`<section class="detail-hero"><div><a class="eyebrow" href="/gallery/">← ${tr("Collection","مجموعه")}</a><p class="eyebrow">${tr(d.category,d.faCategory)} / ${tr(d.dragon,d.faDragon)}</p><h1>${tr(d.title,d.faTitle)}</h1><p>${tr(d.subtitle,d.faSubtitle)}</p><a class="button primary" href="#features">${tr(d.cta,d.faCta)} ↓</a></div><div class="art hero-art" ${attrs(d)}><small>DRAGONS / ${String(i+1).padStart(2,"0")}</small><strong aria-hidden="true">${esc(d.dragon[0])}</strong><span class="badge">${esc(d.dragon.toUpperCase())} · ORIGINAL DESIGN</span></div></section><section id="features" class="content-section"><div class="content-head"><div><div class="eyebrow">${tr("Explore the essentials","دیدن بخش‌های اصلی")}</div><h2>${tr(d.category,d.faCategory)}</h2></div><p>${tr("A flexible starting point for your next project. Replace the demo content with your own.","نقطه شروع منعطف برای پروژه بعدی. محتوای نمونه را با اطلاعات خود جایگزین کنید.")}</p></div><div class="features">${d.items.map((item,j)=>`<article class="feature"><span class="feature-mark" aria-hidden="true"></span><small>0${j+1}</small><h3>${tr(item,d.faItems[j])}</h3></article>`).join("")}</div></section><section class="content-section"><div class="feature-cta"><div><h2>${tr("Make it yours.","آن را از آن خود کنید.")}</h2><p>${tr("This is a demonstration, not a live business or booking service.","این یک نمونه نمایشی است، نه کسب‌وکار یا سرویس رزرو واقعی.")}</p></div><a class="button" href="/gallery/">${tr("Discover the collection","کشف مجموعه")} ↗</a></div></section>`});}
await rm(dist,{recursive:true,force:true});await mkdir(dist,{recursive:true});await cp(join(root,"public"),dist,{recursive:true});
let selected = "";
try { selected=(await readFile(join(root,".dragon"),"utf8")).trim(); } catch (e) { if(e.code!=="ENOENT") throw e; }
const selectedIndex=catalog.findIndex(d=>d.slug===selected);
if(selected && selectedIndex===-1)throw Error("Unknown selected dragon "+selected);
await mkdir(join(dist,"gallery"));
await writeFile(join(dist,"gallery","index.html"),gallery);
await writeFile(join(dist,"index.html"),selected ? detail(catalog[selectedIndex],selectedIndex) : gallery);
await mkdir(join(dist,"templates"));
for(const [i,d] of catalog.entries()){const dir=join(dist,"templates",d.slug);await mkdir(dir);await writeFile(join(dir,"index.html"),detail(d,i));}
await writeFile(join(dist,"catalog.json"),JSON.stringify(catalog,null,2));
await writeFile(join(dist,"404.html"),page({title:"Not found | Dragons",faTitle:"یافت نشد | اژدهایان",body:`<section class="intro"><div><h1>404</h1><p>${tr("This template was not found.","این قالب یافت نشد.")}</p><a class="button" href="/gallery/">${tr("Return to gallery","بازگشت به گالری")}</a></div></section>`}));
console.log(`Built ${catalog.length} template routes and gallery`);
