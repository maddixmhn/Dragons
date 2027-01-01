/* Original ARX Studio demo interactions. No remote calls. */
(() => {
 const language=()=>document.documentElement.lang==='fa'?'fa':'en';
 const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const words=[['Imagine.','تصور کن.'],['Design.','طراحی کن.'],['Create.','خلق کن.']];
 const say=(demo,en,fa)=>{ const out=demo.querySelector('[data-r-status]');if(out){out.dataset.en=en;out.dataset.fa=fa;out.textContent=language()==='fa'?fa:en;} };
 const replay=demo=>{ demo.classList.remove('r-playing'); if(!reduced()){ void demo.offsetWidth;demo.classList.add('r-playing'); } };
 function init(demo){
  if(demo.closest('[inert]'))return;
  demo.addEventListener('click',event=>{
   const btn=event.target.closest('[data-r-action]'); if(!btn||btn.tagName!=='BUTTON')return;
   switch(btn.dataset.rAction){
    case 'toggle':btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-pressed')!=='true'));break;
    case 'segment':
     demo.querySelectorAll('[data-r-action="segment"]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));
     demo.querySelectorAll('[data-r-panel]').forEach(x=>x.hidden=x.dataset.rPanel!==btn.dataset.index);break;
    case 'command':{ const caption=btn.querySelector('[data-en]'); say(demo,'Selected: '+caption.dataset.en,'انتخاب: '+caption.dataset.fa);break; }
    case 'open-dialog':{const modal=demo.querySelector('dialog');if(modal&&!modal.open)modal.showModal();break;}
    case 'bar':demo.querySelectorAll('[data-r-action="bar"]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));say(demo,btn.dataset.value+' units',btn.dataset.value+' واحد');break;
    case 'toast':demo.querySelector('.r-toast-box').hidden=false;say(demo,'Notification shown','اعلان نمایش داده شد');break;
    case 'dismiss':demo.querySelector('.r-toast-box').hidden=true;demo.querySelector('[data-r-action="toast"]').focus();say(demo,'Notification dismissed','اعلان بسته شد');break;
    case 'replay': replay(demo);say(demo,reduced()?'Motion disabled by preference':'Preview replayed',reduced()?'حرکت غیرفعال است':'پیش‌نمایش دوباره اجرا شد');break;
    case 'magnet':say(demo,'Action selected','عملیات انتخاب شد');break;
    case 'word':{const el=demo.querySelector('[data-r-words]');const i=(Number(el.dataset.index||0)+1)%words.length;el.dataset.index=i;const span=el.querySelector('[data-en]');span.dataset.en=words[i][0];span.dataset.fa=words[i][1];span.textContent=words[i][language()==='fa'?1:0];replay(demo);say(demo,words[i][0],words[i][1]);break;}
   }
  });
  demo.addEventListener('input',event=>{
   const el=event.target;
   if(el.hasAttribute('data-r-command-search')){
    const q=el.value.toLocaleLowerCase().trim(); demo.querySelectorAll('[data-r-action="command"]').forEach(x=>x.hidden=!x.dataset.search.includes(q));return;
   }
   switch(el.dataset.rAction){
    case 'metric':demo.querySelector('[data-r-metric-value]').textContent=({'7':'4.28%','30':'5.13%','90':'4.91%'})[el.value];break;
    case 'dashboard':demo.querySelectorAll('[data-r-state]').forEach(x=>x.hidden=el.value!=='all'&&el.value!==x.dataset.rState);break;
    case 'pricing':demo.querySelector('[data-r-price]').textContent=el.checked?'$120':'$12';{const period=demo.querySelector('[data-r-period]');period.dataset.en=el.checked?'/ year':'/ month';period.dataset.fa=el.checked?'/ سال':'/ ماه';period.textContent=language()==='fa'?period.dataset.fa:period.dataset.en;}break;
    case 'color':{ const rgb=el.value.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);demo.style.setProperty('--r-local',el.value);demo.style.setProperty('--r-contrast',.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]>.179?'#111111':'#ffffff');break; }
    case 'density':demo.classList.toggle('r-compact',el.checked);break;
   }
  });
  demo.querySelector('[data-r-form]')?.addEventListener('submit',event=>{event.preventDefault();if(event.target.reportValidity()){say(demo,'Valid preview; nothing sent.','پیش‌نمایش معتبر؛ چیزی ارسال نشد.');}});
  demo.querySelector('dialog')?.addEventListener('close',event=>{say(demo,event.target.returnValue==='confirm'?'Confirmed locally':'Cancelled',event.target.returnValue==='confirm'?'تایید محلی شد':'لغو شد');demo.querySelector('[data-r-action="open-dialog"]').focus();});
  const magnet=demo.querySelector('[data-r-action="magnet"]');
  magnet?.parentElement.addEventListener('pointermove',event=>{if(reduced()||event.pointerType==='touch')return;const r=magnet.getBoundingClientRect();magnet.style.transform='translate('+Math.max(-18,Math.min(18,(event.clientX-r.left-r.width/2)*.16))+'px,'+Math.max(-12,Math.min(12,(event.clientY-r.top-r.height/2)*.16))+'px)';});
  magnet?.parentElement.addEventListener('pointerleave',()=>magnet.style.transform='');
  const depth=demo.querySelector('[data-r-parallax]');
  depth?.addEventListener('pointermove',event=>{if(reduced()||event.pointerType==='touch')return;const r=depth.getBoundingClientRect();depth.style.setProperty('--px',((event.clientX-r.left)/r.width-.5)*28+'px');depth.style.setProperty('--py',((event.clientY-r.top)/r.height-.5)*18+'px');});
  depth?.addEventListener('pointerleave',()=>{depth.style.removeProperty('--px');depth.style.removeProperty('--py');});
  if(demo.dataset.asset==='scroll-reveal'&&typeof IntersectionObserver==='function'&&!reduced()){
   const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){replay(demo);observer.disconnect();}},{threshold:.4});observer.observe(demo);
  }
 }
 document.querySelectorAll('.r-demo').forEach(init);
})();
