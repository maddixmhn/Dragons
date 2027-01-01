/* All interactions are local, fictional demos; nothing is submitted. */
(() => {
 const site=document.querySelector('.a-site');if(!site)return;
 const lang=()=>document.documentElement.lang==='fa'?'fa':'en';
 const fmt=n=>new Intl.NumberFormat('fa-IR').format(n);
 function set(id,en,fa){
   const out=site.querySelector('#'+id);if(!out)return;
   const span=out.querySelector('span')||out;span.dataset.en=en;span.dataset.fa=fa;span.textContent=lang()==='fa'?fa:en;
 }
 function read(id,min,max){const el=site.querySelector('#'+id);if(!el)return null;const n=el.valueAsNumber;if(!Number.isFinite(n)||n<min||n>max){el.reportValidity();return null}return n}
 const details={
   '01':['Monograph — identity study: a restrained typographic system with a repeatable grid.','مونوگراف — مطالعه هویت: سامانه تایپوگرافی ساده با شبکه تکرارپذیر.'],
   '02':['Afterlight — editorial site: a soft visual hierarchy for long-form reading.','افترلایت — وب سردبیری: سلسله‌مراتب بصری نرم برای مطالعه مطالب بلند.'],
   '03':['Soft Orbit — motion study: layered circular forms and intentional pacing.','مدار نرم — مطالعه حرکت: فرم‌های دایره‌ای لایه‌دار و ریتم سنجیده.'],
   '04':['Field Note — visual language: a modular system of colors and shapes.','یادداشت میدانی — زبان بصری: سامانه ماژولار رنگ‌ها و شکل‌ها.']
 };
 const brief={
   platform:['Platform modernization','نوسازی پلتفرم'],security:['Security review','بازبینی امنیت'],delivery:['Software delivery','تحویل نرم‌افزار'],
   short:['2–4 weeks','۲ تا ۴ هفته'],medium:['1–3 months','۱ تا ۳ ماه'],long:['3+ months','بیش از ۳ ماه']
 };
 function chooseUnit(el,focus=false){
   site.querySelectorAll('[data-a-unit]').forEach(x=>{const match=x===el;x.setAttribute('aria-selected',String(match));x.tabIndex=match?0:-1});
   site.querySelectorAll('[data-a-unit-panel]').forEach(x=>x.hidden=x.dataset.aUnitPanel!==el.dataset.aUnit);
   if(focus)el.focus();
 }
 site.addEventListener('click',e=>{
   const filter=e.target.closest('[data-a-filter]');
   if(filter){const group=filter.dataset.aFilter,value=filter.dataset.aValue;site.querySelectorAll('[data-a-filter]').forEach(x=>{if(x.dataset.aFilter===group)x.setAttribute('aria-pressed',String(x===filter))});site.querySelectorAll('[data-a-item]').forEach(x=>{if(x.dataset.aItem===group)x.hidden=value!=='all'&&x.dataset.aKind!==value});return}
   const work=e.target.closest('[data-a-case]');if(work){const item=details[work.dataset.aCase];if(item){set('a-case-result',...item);site.querySelector('#a-notes')?.focus({preventScroll:true});site.querySelector('#a-notes')?.scrollIntoView({block:'center'});}return}
   const unit=e.target.closest('[data-a-unit]');if(unit){chooseUnit(unit);return}
   const act=e.target.closest('[data-a-action]')?.dataset.aAction;
   if(act==='brief'){const goal=brief[site.querySelector('#a-goal').value],window=brief[site.querySelector('#a-window').value];if(goal&&window)set('a-brief-result','Example brief: '+goal[0]+' · '+window[0]+'. Start with a scope and acceptance criteria.','شرح نمونه: '+goal[1]+' · '+window[1]+'. با تعیین محدوده و معیار پذیرش آغاز کنید.')}
   if(act==='reuse'){const m=read('a-material',0,100000),p=read('a-reuse-input',0,100);if(m!==null&&p!==null){const total=Math.round(m*12*p)/100;set('a-reuse-result','Annual reuse target: '+total+' kg','هدف استفاده مجدد سالانه: '+fmt(total)+' کیلوگرم')}}
   if(act==='hours'){const a=read('a-assets',1,100),h=Number(site.querySelector('#a-service').value);if(a!==null&&[2,4,6].includes(h)){const total=a*h;set('a-hours-result','Example planning allowance: '+total+' hours','زمان برنامه‌ریزی نمونه: '+fmt(total)+' ساعت')}}
 });
 site.addEventListener('keydown',e=>{const tab=e.target.closest('[data-a-unit]');if(!tab)return;const tabs=[...site.querySelectorAll('[data-a-unit]')];let index=tabs.indexOf(tab);if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const rtl=document.documentElement.dir==='rtl';index+=(e.key==='ArrowRight'?1:-1)*(rtl?-1:1)}else if(e.key==='Home')index=0;else if(e.key==='End')index=tabs.length-1;else return;e.preventDefault();chooseUnit(tabs[(index+tabs.length)%tabs.length],true)});
})();

/* Original clean-room category workbench and casebook. State is memory-only. */
(() => {
 const lang=()=>document.documentElement.lang==='fa'?'fa':'en';
 const local=(en,fa)=>lang()==='fa'?fa:en;
 const fmt=n=>new Intl.NumberFormat(lang()==='fa'?'fa-IR':'en-US').format(n);
 const status=(el,en,fa)=>{if(el){el.dataset.en=en;el.dataset.fa=fa;el.textContent=local(en,fa)}};
 const board=document.querySelector('[data-a-workbench]');
 if(board){
  const rows=[...board.querySelectorAll('[data-a-work-row]')], body=board.querySelector('tbody'), search=board.querySelector('[data-a-work-search]'), stage=board.querySelector('[data-a-work-stage]'), sort=board.querySelector('[data-a-work-sort]'), dialog=board.querySelector('dialog'), editor=board.querySelector('[data-a-work-editor]');
  const labels={draft:['Draft','پیش‌نویس'],review:['In review','در حال بررسی'],ready:['Ready','آماده']};
  const initial=rows.map(row=>({...row.dataset}));
  let editing=null, opener=null;
  function redraw(message=null){
   const q=search.value.trim().toLocaleLowerCase(), selected=stage.value, order=sort.value;
   const sorted=[...rows].sort((a,b)=>{
    if(order==='title'){const key=lang()==='fa'?'titleFa':'titleEn';return a.dataset[key].localeCompare(b.dataset[key],lang()==='fa'?'fa':'en')||a.dataset.aWorkRow.localeCompare(b.dataset.aWorkRow);}
    if(order==='stage')return Object.keys(labels).indexOf(a.dataset.stage)-Object.keys(labels).indexOf(b.dataset.stage)||a.dataset.aWorkRow.localeCompare(b.dataset.aWorkRow);
    return a.dataset.aWorkRow.localeCompare(b.dataset.aWorkRow);
   });
   let visible=0;
   for(const row of sorted){
    body.append(row);
    const d=row.dataset;const match=(selected==='all'||selected===d.stage)&&[d.aWorkRow,d.titleEn,d.titleFa,d.kindEn,d.kindFa].join(' ').toLocaleLowerCase().includes(q);
    row.hidden=!match;if(match)visible++;
    status(row.querySelector('[data-a-work-title] span'),d.titleEn,d.titleFa);
    const badge=row.querySelector('[data-a-work-badge]');badge.dataset.aWorkBadge=d.stage;status(badge.querySelector('span'),...labels[d.stage]);
   }
   board.querySelectorAll('[data-a-work-count]').forEach(x=>x.textContent=fmt(x.dataset.aWorkCount==='all'?rows.length:rows.filter(r=>r.dataset.stage===x.dataset.aWorkCount).length));
   status(board.querySelector('[data-a-work-status]'),(message?.[0]?message[0]+' · ':'')+visible+' records shown',(message?.[1]?message[1]+' · ':'')+new Intl.NumberFormat('fa-IR').format(visible)+' رکورد نمایش داده شد');
  }
  [search,stage,sort].forEach(el=>el.addEventListener('input',()=>redraw()));
  board.querySelector('[data-a-work-reset]').addEventListener('click',()=>{
   rows.forEach((row,i)=>Object.assign(row.dataset,initial[i]));search.value='';stage.value='all';sort.value='id';redraw(['Sample reset','نمونه بازنشانی شد']);
  });
  board.addEventListener('click',e=>{
   const button=e.target.closest('[data-a-work-edit]');
   if(button){editing=rows.find(r=>r.dataset.aWorkRow===button.dataset.aWorkEdit);if(!editing)return;opener=button;
    editor.querySelector('[data-a-work-en]').value=editing.dataset.titleEn;editor.querySelector('[data-a-work-fa]').value=editing.dataset.titleFa;editor.querySelector('[data-a-work-edit-stage]').value=editing.dataset.stage;
    if(!dialog.open)dialog.showModal();return;
   }
   if(e.target.closest('[data-a-work-cancel]'))dialog.close();
  });
  editor.addEventListener('submit',e=>{
   e.preventDefault();if(!editing)return;
   const en=editor.querySelector('[data-a-work-en]'),fa=editor.querySelector('[data-a-work-fa]'),next=editor.querySelector('[data-a-work-edit-stage]').value;
   en.setCustomValidity(en.value.trim()?'':local('Enter a title','عنوان را وارد کنید'));fa.setCustomValidity(fa.value.trim()?'':local('Enter a title','عنوان را وارد کنید'));
   if(!editor.reportValidity()||!labels[next]||en.value.trim().length>80||fa.value.trim().length>80)return;
   editing.dataset.titleEn=en.value.trim();editing.dataset.titleFa=fa.value.trim();editing.dataset.stage=next;redraw(['Local preview saved','پیش‌نمایش محلی ذخیره شد']);dialog.close();
  });
  editor.addEventListener('input',e=>e.target.setCustomValidity?.(''));
  dialog.addEventListener('close',()=>{if(opener?.closest('tr')?.hidden)search.focus();else opener?.focus();editing=null;opener=null;});
  document.addEventListener('dragons:language',()=>redraw());
  redraw();
 }
 const book=document.querySelector('[data-a-casebook]');
 if(book){
  const slides=[...book.querySelectorAll('[data-a-case-slide]')], buttons=[...book.querySelectorAll('[data-a-case-index]')];let index=0;
  function show(next,announce=true){index=(next+slides.length)%slides.length;slides.forEach((s,i)=>s.hidden=i!==index);buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
   if(announce)status(book.querySelector('[data-a-case-announcement]'),'Study '+(index+1)+' of '+slides.length,'مطالعه '+new Intl.NumberFormat('fa-IR').format(index+1)+' از '+new Intl.NumberFormat('fa-IR').format(slides.length));
  }
  book.querySelector('[data-a-case-controls]').hidden=false;
  book.addEventListener('click',e=>{const step=e.target.closest('[data-a-case-step]'),jump=e.target.closest('[data-a-case-index]');if(step)show(index+Number(step.dataset.aCaseStep));if(jump)show(Number(jump.dataset.aCaseIndex))});
  show(0,false);
 }
})();
