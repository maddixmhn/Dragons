const root = document.documentElement;
const controls = {theme: document.querySelector("[data-theme-toggle]"), lang: document.querySelector("[data-lang-toggle]")};
const safeStorage = (key, value) => {try {if (value === undefined) return localStorage.getItem(key);localStorage.setItem(key,value)} catch {}};
let theme = safeStorage("dragons-theme") === "dark" ? "dark" : "light";
let lang = safeStorage("dragons-language") === "fa" ? "fa" : "en";
function render() {
  root.dataset.theme = theme;
  root.lang = lang;root.dir = lang==="fa"?"rtl":"ltr";
  controls.theme?.setAttribute("aria-pressed",String(theme==="dark"));
  if(controls.theme) controls.theme.textContent = theme==="dark"?(lang==="fa"?"☀ روشن":"☀ Light"):(lang==="fa"?"☾ تیره":"☾ Dark");
  if(controls.lang)controls.lang.textContent = lang==="fa"?"English":"فارسی";
  controls.theme?.setAttribute("aria-label",lang==="fa"?"تغییر تم":"Toggle theme");controls.lang?.setAttribute("aria-label",lang==="fa"?"English":"Change language to Persian");
  document.querySelectorAll("[data-en][data-fa]").forEach(e=>e.textContent=e.dataset[lang]);
  document.querySelectorAll("[data-placeholder-en]").forEach(e=>e.placeholder=e.dataset[lang==="fa"?"placeholderFa":"placeholderEn"]);
  document.querySelectorAll("[data-alt-en]").forEach(e=>e.alt=e.dataset[lang==="fa"?"altFa":"altEn"]);
  document.title = root.dataset[lang==="fa"?"titleFa":"titleEn"] || document.title;
  filterGallery();
  document.dispatchEvent(new CustomEvent("dragons:language",{detail:{lang,theme}}));
}
controls.theme?.addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";safeStorage("dragons-theme",theme);render()});
controls.lang?.addEventListener("click",()=>{lang=lang==="en"?"fa":"en";safeStorage("dragons-language",lang);render()});
function filterGallery(){
 const query=(document.querySelector("#filter")?.value||"").trim().toLowerCase();
 let count=0;
 document.querySelectorAll(".template-card").forEach(card=>{const match=card.dataset.search.includes(query);card.hidden=!match;if(match)count++});
 const result=document.querySelector("#count"); if(result)result.textContent=lang==="fa"?`${count} قالب`:`${count} templates`;
}
document.querySelector("#filter")?.addEventListener("input",filterGallery);
render();
