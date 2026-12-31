(() => {
 const main=document.querySelector('main');if(!main)return;
 const lang=()=>document.documentElement.lang==='fa'?'fa':'en';
 const out=(el,en,fa)=>{if(!el)return;el.dataset.en=en;el.dataset.fa=fa;el.textContent=lang()==='fa'?fa:en};
 const text=(select)=>{const o=select?.selectedOptions?.[0];return [o?.dataset.en||o?.textContent||'',o?.dataset.fa||o?.textContent||'']};
 let total=0;
 const sum=n=>{total=Math.max(0,n);const e=main.querySelector('[data-p-cart]');if(e)e.textContent='$'+total};
 main.addEventListener('click',async event=>{
  const control=event.target.closest('button');if(!control)return;
  if(control.hasAttribute('data-p-choice')){
   const box=control.closest('[data-p-filterbox]');if(!box)return;const id=control.dataset.pChoice;
   box.querySelectorAll('[data-p-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b===control)));
   box.querySelectorAll('[data-p-category]').forEach(card=>{card.hidden=id!=='all'&&card.dataset.pCategory!==id});
  }
  if(control.hasAttribute('data-p-tab')){
   const box=control.closest('[data-p-tabset]');if(!box)return;box.querySelectorAll('[data-p-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b===control)));
   box.querySelectorAll('[data-p-pane]').forEach(p=>p.hidden=p.dataset.pPane!==control.dataset.pTab);
  }
  if(control.hasAttribute('data-p-add'))sum(total+Number(control.dataset.pAdd));
  if(control.hasAttribute('data-p-cart-clear'))sum(0);
  if(control.hasAttribute('data-p-lesson')||control.hasAttribute('data-p-save')){
   const attr=control.hasAttribute('data-p-lesson')?'data-p-lesson':'data-p-save';
   const state=control.getAttribute('aria-pressed')!=='true';control.setAttribute('aria-pressed',String(state));
   const all=main.querySelectorAll('['+attr+']'),n=[...all].filter(b=>b.getAttribute('aria-pressed')==='true').length;
   if(attr==='data-p-lesson'){const x=main.querySelector('[data-p-progress]'),y=main.querySelector('[data-p-progressbar]');if(x)x.textContent=n+' / '+all.length;if(y)y.value=n}
   else {const x=main.querySelector('[data-p-saved]');if(x)x.textContent=String(n)}
  }
  if(control.hasAttribute('data-p-copy')){
   const code=document.getElementById(control.dataset.pCopy),status=main.querySelector('[data-p-copy-status]');
   try{await navigator.clipboard.writeText(code.textContent);out(status,'Copied.','کپی شد.')}
   catch{out(status,'Clipboard unavailable. Select the text manually.','کلیپ‌بورد در دسترس نیست. متن را دستی انتخاب کنید.')}
  }
 });
 main.addEventListener('change',event=>{
   if(event.target.matches('[data-p-billing]'))main.querySelectorAll('[data-p-price]').forEach(el=>el.textContent='$'+Math.round(Number(el.dataset.pPrice)*(event.target.checked?0.8:1)));
   if(event.target.matches('[data-p-risk]')){const boxes=[...main.querySelectorAll('[data-p-risk]')],n=boxes.filter(x=>x.checked).length;main.querySelector('[data-p-risk-score]').textContent=n+' / '+boxes.length;main.querySelector('[data-p-risk-bar]').value=n}
 });
 main.addEventListener('submit',event=>{
  const form=event.target.closest('[data-p-form]');if(!form)return;event.preventDefault();
  const d=new FormData(form),o=form.querySelector('output'),n=k=>Number(d.get(k));
  const val=k=>text(form.elements[k]);
  switch(form.dataset.pForm){
   case 'finance': {const v=(n('initial')+n('monthly')*n('months')).toLocaleString('en-US',{style:'currency',currency:'USD'});out(o,'Projected contribution total: '+v,'مجموع واریزی پیش‌بینی‌شده: '+v);break;}
   case 'booking':{const [e,f]=val('service');out(o,'Sample slot: '+e+' at '+d.get('time'),'زمان نمونه: '+f+' در '+d.get('time'));break;}
   case 'tracking':{const id=String(d.get('tracking')).trim().toUpperCase(), step=id==='SM-1024'?2:id==='SM-2048'?4:0;
     main.querySelectorAll('[data-p-timeline]>div').forEach((x,i)=>x.dataset.active=String(i<step));out(o,step?'Sample shipment '+id+': '+(step===2?'in transit':'delivered'):'No sample found.',step?'محموله نمونه '+id+': '+(step===2?'در مسیر':'تحویل شده'):'نمونه‌ای پیدا نشد.');break;}
   case 'tickets':{const v=n('rate')*n('quantity');out(o,'Sample total: $'+v,'جمع نمونه: '+v+' دلار');break;}
   case 'travel':{const [e,f]=val('destination');out(o,n('days')+' days · '+e,n('days')+' روز · '+f);break;}
   case 'brief':{const [e,f]=val('scope');out(o,'Brief preview: '+e+' / '+n('weeks')+' weeks','پیش‌نمایش خلاصه: '+f+' / '+n('weeks')+' هفته');break;}
   case 'loadout':{const [e,f]=val('style');out(o,'Selected demo role: '+e,'نقش انتخاب‌شده نمایشی: '+f);break;}
  }
 });
})();
