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
