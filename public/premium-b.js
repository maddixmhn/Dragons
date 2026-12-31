// Original local interactions; no payments, appointments, network requests or personal data.
(() => {
 const root=document.querySelector('.b-root');if(!root)return;
 const mode=root.dataset.bDemo;
 const qs=(s)=>root.querySelector(s),all=(s)=>[...root.querySelectorAll(s)];
 const isFa=()=>document.documentElement.lang==='fa';
 const localized=(en,fa)=>isFa()?fa:en;
 const number=(n)=>new Intl.NumberFormat(isFa()?'fa-IR':'en-US').format(n);
 const faNum=(n)=>new Intl.NumberFormat('fa-IR').format(n);
 function text(el,en,fa){
   if(!el)return;let span=el.querySelector('span[data-en][data-fa]');
   if(!span){span=document.createElement('span');el.replaceChildren(span)}
   span.dataset.en=en;span.dataset.fa=fa;span.textContent=localized(en,fa);
 }
 function press(selector,selected){all(selector).forEach(el=>el.setAttribute('aria-pressed',String(el===selected)))}
 function filter(button,buttons,items,value,key){
   press(buttons,button);
   all(items).forEach(el=>el.hidden=value!=='all'&&el.dataset[key]!==value);
 }
 const cart=new Map();let selectedMetal='gold',selectedTrack='strength',selectedSession=null,selectedRitual='glow',selectedSlot=null,booking=false;
 const jewelry=new Set(),savedLooks=new Set();
 const metalNames={gold:['Yellow gold','طلای زرد'],silver:['Silver','نقره'],rose:['Rose gold','طلای رز']};
 const getButton=(selector,key,value)=>all(selector).find(el=>el.dataset[key]===value);
 function renderCart(){
   const list=qs('[data-b-cart]');if(!list)return;
   let count=0,total=0;const fragment=document.createDocumentFragment();
   for(const [id,item] of cart){
     count+=item.qty;total+=item.qty*item.price;
     const li=document.createElement('li'),name=document.createElement('div'),strong=document.createElement('strong'),small=document.createElement('small'),remove=document.createElement('button');
     name.className='b-cart-row-title';text(strong,item.en,item.fa);text(small,item.qty+' × $'+item.price,faNum(item.qty)+' × $'+item.price);
     name.append(strong,small);remove.type='button';remove.className='b-cart-remove';remove.dataset.bRemove=id;text(remove,'Remove one','حذف یک مورد');
     remove.setAttribute('aria-label',localized('Remove one '+item.en,'حذف یک '+item.fa));li.append(name,remove);fragment.append(li);
   }
   list.replaceChildren(fragment);all('[data-b-count]').forEach(el=>el.textContent=number(count));qs('[data-b-total]').textContent='$'+total.toFixed(2);
   text(qs('[data-b-bag-status]'),count?count+' item(s) in your bag.':'Nothing in your bag yet.',count?faNum(count)+' مورد در سبد شماست.':'سبد شما هنوز خالی است.');
   const clear=qs('[data-b-clear]');if(clear)clear.disabled=count===0;
 }
 function renderJewelry(){
   const labels=metalNames[selectedMetal];qs('.b-jewel-view').dataset.bMetal=selectedMetal;
   press('[data-b-metal-select]',getButton('[data-b-metal-select]','bMetalSelect',selectedMetal));
   text(qs('[data-b-metal-status]'),labels[0]+' selected',labels[1]+' انتخاب شد');
   const kept=jewelry.has(selectedMetal),save=qs('[data-b-jewel-save]');save.setAttribute('aria-pressed',String(kept));text(save,kept?'Remove from shortlist':'Save to shortlist',kept?'حذف از فهرست':'ذخیره در فهرست');
   text(qs('[data-b-jewel-status]'),kept?'This finish is in your shortlist.':'This finish is not in your shortlist.',kept?'این جنس در فهرست شماست.':'این جنس در فهرست شما نیست.');
 }
 function renderFitness(){
   const track=getButton('[data-b-track]','bTrack',selectedTrack);
   if(track){press('[data-b-track]',track);text(qs('[data-b-track-status]'),track.dataset.nameEn+' track selected', 'مسیر '+track.dataset.nameFa+' انتخاب شد')}
   const session=getButton('[data-b-session]','bSession',selectedSession);press('[data-b-session]',session);
   all('[data-b-session]').forEach(el=>text(el,el===session?'Cancel selection':'Select',el===session?'لغو انتخاب':'انتخاب'));
   text(qs('[data-b-session-status]'),session?'Sample class selected: '+session.dataset.nameEn+'. No booking made.':'No sample class selected.',session?'کلاس نمونه انتخاب شد: '+session.dataset.nameFa+'. هیچ رزروی انجام نشد.':'کلاس نمونه‌ای انتخاب نشده است.');
 }
 function renderLooks(){
   all('[data-b-save-look]').forEach(el=>{
     const kept=savedLooks.has(el.dataset.bSaveLook);el.setAttribute('aria-pressed',String(kept));
     const name=el.closest('article')?.querySelector('h3 span[data-en]')?.dataset;
     el.setAttribute('aria-label',localized((kept?'Remove saved look':'Save look')+(name?': '+name.en:''),(kept?'حذف استایل ذخیره‌شده':'ذخیره استایل')+(name?': '+name.fa:'')));
   });
   text(qs('[data-b-saved-count]'),savedLooks.size+' saved looks',faNum(savedLooks.size)+' استایل ذخیره‌شده');
   const clear=qs('[data-b-clear-looks]');if(clear)clear.disabled=!savedLooks.size;
 }
 function renderRitual(){
   const ritual=getButton('[data-b-ritual]','bRitual',selectedRitual);
   if(!ritual)return;press('[data-b-ritual]',ritual);press('[data-b-slot]',getButton('[data-b-slot]','bSlot',selectedSlot));
   all('[data-b-ritual]').forEach(x=>text(x,x===ritual?'Selected ritual':'Choose ritual',x===ritual?'آیین انتخاب شده':'انتخاب آیین'));
   text(qs('[data-b-ritual-status]'),ritual.dataset.nameEn+' selected',ritual.dataset.nameFa+' انتخاب شد');
   let en='Select an example time slot.',fa='یک زمان نمونه انتخاب کنید.';
   if(booking&&selectedSlot){en='Preview: '+ritual.dataset.nameEn+' · '+selectedSlot+'. No reservation was made.';fa='پیش‌نمایش: '+ritual.dataset.nameFa+' · '+selectedSlot+'. هیچ رزروی انجام نشد.'}
   else if(selectedSlot){en='Sample time selected: '+selectedSlot+'.';fa='زمان نمونه انتخاب شد: '+selectedSlot+'.'}
   text(qs('[data-b-book-status]'),en,fa);
   const book=qs('[data-b-book]');if(book)book.disabled=!selectedSlot;
 }
 function render(){
   if(mode==='drogon')renderCart();
   else if(mode==='viserion')renderJewelry();
   else if(mode==='caraxes')renderFitness();
   else if(mode==='meleys')renderLooks();
   else if(mode==='sunfyre')renderRitual();
   all('[role=group][aria-label]').forEach(el=>{
      const options={'Collection categories':'دسته‌های مجموعه','Choose metal':'انتخاب جنس','Look categories':'دسته‌های استایل','Sample times':'زمان‌های نمونه'};
      if(!el.dataset.bAriaEn)el.dataset.bAriaEn=el.getAttribute('aria-label');
      if(options[el.dataset.bAriaEn])el.setAttribute('aria-label',localized(el.dataset.bAriaEn,options[el.dataset.bAriaEn]));
   });
 }
 root.addEventListener('click',event=>{
   const target=event.target.closest('button');if(!target||!root.contains(target))return;
   const ds=target.dataset;
   if(ds.bFilter!==undefined){filter(target,'[data-b-filter]','[data-b-category]',ds.bFilter,'bCategory');return}
   if(ds.bLookFilter!==undefined){filter(target,'[data-b-look-filter]','[data-b-look-category]',ds.bLookFilter,'bLookCategory');return}
   if(ds.bAdd!==undefined){const price=Number(ds.price);if(!Number.isFinite(price)||price<0)return;
     const item=cart.get(ds.bAdd)||{qty:0,price,en:ds.nameEn,fa:ds.nameFa};item.qty=Math.min(99,item.qty+1);cart.set(ds.bAdd,item);renderCart();return}
   if(ds.bRemove!==undefined){const item=cart.get(ds.bRemove);if(item&&--item.qty<=0)cart.delete(ds.bRemove);renderCart();const replacement=getButton('[data-b-remove]','bRemove',ds.bRemove);(replacement||qs('[data-b-clear]')||qs('[data-b-add]'))?.focus();return}
   if(ds.bClear!==undefined){cart.clear();renderCart();qs('[data-b-add]')?.focus();return}
   if(ds.bMetalSelect!==undefined&&Object.hasOwn(metalNames,ds.bMetalSelect)){selectedMetal=ds.bMetalSelect;renderJewelry();return}
   if(ds.bJewelSave!==undefined){jewelry.has(selectedMetal)?jewelry.delete(selectedMetal):jewelry.add(selectedMetal);renderJewelry();return}
   if(ds.bTrack!==undefined){selectedTrack=ds.bTrack;renderFitness();return}
   if(ds.bSession!==undefined){selectedSession=selectedSession===ds.bSession?null:ds.bSession;renderFitness();return}
   if(ds.bSaveLook!==undefined){savedLooks.has(ds.bSaveLook)?savedLooks.delete(ds.bSaveLook):savedLooks.add(ds.bSaveLook);renderLooks();return}
   if(ds.bClearLooks!==undefined){savedLooks.clear();renderLooks();qs('[data-b-save-look]')?.focus();return}
   if(ds.bRitual!==undefined){selectedRitual=ds.bRitual;booking=false;renderRitual();return}
   if(ds.bSlot!==undefined){selectedSlot=selectedSlot===ds.bSlot?null:ds.bSlot;booking=false;renderRitual();return}
   if(ds.bBook!==undefined){if(selectedSlot){booking=true;renderRitual()}return}
 });
 document.addEventListener('dragons:language',render);
 render();
})();
