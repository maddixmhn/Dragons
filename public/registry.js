/* Catalog-only controls. No third party scripts or external requests. */
(() => {
 const lang=()=>document.documentElement.lang==='fa'?'fa':'en';
 const text=(e,f)=>lang()==='fa'?f:e;
 const search=document.querySelector('[data-registry-search]');
 let active='all';
 function filter(){
  const q=(search?.value||'').trim().toLocaleLowerCase();
  let count=0;
  document.querySelectorAll('.registry-card').forEach(card=>{const show=(active==='all'||card.dataset.type===active)&&card.dataset.search.includes(q);card.hidden=!show;if(show)count++;});
  const result=document.querySelector('[data-registry-count]');if(result)result.textContent=text(count+' assets',count+' دارایی');
  const empty=document.querySelector('[data-registry-empty]');if(empty)empty.hidden=count!==0;
 }
 search?.addEventListener('input',filter);
 document.querySelectorAll('[data-registry-filter]').forEach(button=>button.addEventListener('click',()=>{
  active=button.dataset.registryFilter;
  document.querySelectorAll('[data-registry-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));filter();
 }));
 document.querySelectorAll('[data-registry-collection]').forEach(a=>a.addEventListener('click',()=>document.querySelector('[data-registry-filter="'+a.dataset.registryCollection+'"]')?.click()));
 document.addEventListener('dragons:language',filter);
 document.querySelectorAll('[data-registry-width]').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('[data-registry-width]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));document.querySelector('.registry-frame').classList.toggle('registry-phone',button.dataset.registryWidth==='phone');
 }));
 const copy=document.querySelector('[data-registry-copy]');
 copy?.addEventListener('click',async()=>{
  const source=document.querySelector('[data-registry-code]'),status=document.querySelector('[data-registry-copy-status]');
  try {await navigator.clipboard.writeText(source.textContent);status.textContent=text('Source copied','سورس کپی شد');}
  catch {source.closest('details').open=true;const range=document.createRange();range.selectNodeContents(source);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent=text('Clipboard unavailable; source selected. Use your copy shortcut.','کلیپ‌بورد در دسترس نیست؛ سورس انتخاب شد. آن را کپی کنید.');}
 });
 const accent=document.querySelector('[data-registry-accent]');
 accent?.addEventListener('input',()=>{
  const demo=document.querySelector('.registry-frame .r-demo'),rgb=accent.value.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  const luminance=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
  demo?.style.setProperty('--r-accent',accent.value);demo?.style.setProperty('--r-contrast',luminance>.179?'#111111':'#ffffff');
 });
 filter();
})();
