import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {workstreams} from '../src/category-enhancements.mjs';
const script=await readFile(new URL('../public/premium-a.js',import.meta.url),'utf8');
const read=p=>readFile(new URL('../dist/'+p,import.meta.url),'utf8');
function node(dataset={},opts={}){
 const attrs={},events={};return {dataset,hidden:false,textContent:'',value:'',attrs,events,focused:false,
 addEventListener:(k,f)=>events[k]=f,setAttribute:(k,v)=>attrs[k]=v,getAttribute:k=>attrs[k],focus(){this.focused=true},setCustomValidity(message){this.validity=message},validity:'',...opts};
}
function tree(map,opts={}){return node({}, {querySelector:key=>Array.isArray(map[key])?map[key][0]:map[key],querySelectorAll:key=>Array.isArray(map[key])?map[key]:map[key]?[map[key]]:[],...opts})}
function runtime(nodes,lang='en'){
 const events={};const document={documentElement:{lang,dir:lang==='fa'?'rtl':'ltr'},querySelector:k=>nodes[k],addEventListener:(k,f)=>events[k]=f};
 vm.runInNewContext(script,{document,Intl,Number,Math});
 return {document,events};
}
function workbench(lang='en'){
 const search=node(),filter=node({}, {value:'all'}),sort=node({}, {value:'id'}),reset=node(),summary=node(),en=node(),fa=node(),stage=node(),counts=['all','draft','review','ready'].map(k=>node({aWorkCount:k}));
 const editor=tree({'[data-a-work-en]':en,'[data-a-work-fa]':fa,'[data-a-work-edit-stage]':stage},{reportValidity:()=>!en.validity&&!fa.validity});
 const dialog=node({}, {open:false,showModal(){this.open=true},close(){this.open=false;this.events.close?.()}});
 const rows=workstreams.map(w=>{const title=node(),badge=tree({'span':node()}),row=tree({'[data-a-work-title] span':title,'[data-a-work-badge]':badge},{dataset:{aWorkRow:w.id,titleEn:w.title,titleFa:w.faTitle,kindEn:w.kind,kindFa:w.faKind,stage:w.stage},title,badge});return row;});
 const order=[];const tbody={append(row){const i=order.indexOf(row);if(i>=0)order.splice(i,1);order.push(row)}};
 const board=tree({'[data-a-work-row]':rows,'tbody':tbody,'[data-a-work-search]':search,'[data-a-work-stage]':filter,'[data-a-work-sort]':sort,'dialog':dialog,'[data-a-work-editor]':editor,'[data-a-work-status]':summary,'[data-a-work-reset]':reset,'[data-a-work-count]':counts});
 const rt=runtime({'[data-a-workbench]':board},lang);
 const click=row=>{const button=node({aWorkEdit:row.dataset.aWorkRow},{closest:key=>key==='[data-a-work-edit]'?button:key==='tr'?row:null});board.events.click({target:button});return button};
 return {rt,rows,order,counts,search,filter,sort,reset,summary,en,fa,stage,editor,dialog,board,click};
}
test('new category sections are distinct bilingual synthetic demos and preserve original routes',async()=>{
 const balerion=await read('templates/balerion/index.html'),dreamfyre=await read('templates/dreamfyre/index.html'),gallery=await read('gallery/index.html');
 assert.match(balerion,/id="a-workbench"/);assert.match(balerion,/href="#a-workbench"/);assert.equal((balerion.match(/data-a-work-row="/g)||[]).length,5);
 assert.match(balerion,/Nothing is published/);assert.match(balerion,/<dialog class="a-work-dialog" aria-labelledby="a-work-editor-title"/);
 assert.match(dreamfyre,/id="a-casebook"/);assert.equal((dreamfyre.match(/data-a-case-slide="/g)||[]).length,3);assert.equal((dreamfyre.match(/data-a-case-controls hidden/g)||[]).length,1);
 assert.ok(!/data-a-case-slide="\d+"[^>]*hidden/.test(dreamfyre),'no-JS all studies visible');
 assert.equal((gallery.match(/class="template-card"/g)||[]).length,25);
});
test('enterprise workflow search, stage, title sort, editing, counts, reset and bilingual status',()=>{
 const s=workbench('en');assert.equal(s.counts[0].textContent,'5');assert.equal(s.counts[1].textContent,'2');assert.match(s.summary.textContent,/5 records/);
 s.search.value='recovery';s.search.events.input();assert.equal(s.rows.filter(r=>!r.hidden).length,1);
 s.search.value='';s.filter.value='review';s.filter.events.input();assert.equal(s.rows.filter(r=>!r.hidden).length,2);
 s.sort.value='title';s.sort.events.input();assert.equal(s.order[0].dataset.titleEn,'Accessibility notes');
 const r=s.rows[0],b=s.click(r);assert.ok(s.dialog.open);assert.equal(s.en.value,r.dataset.titleEn);
 s.en.value='  ';s.fa.value='نمونه';s.editor.events.submit({preventDefault(){}});assert.ok(s.dialog.open);assert.equal(r.dataset.titleEn,'Platform overview');
 s.en.value='<img src=x onerror=alert(1)>';s.fa.value='عنوان آزمایشی';s.stage.value='ready';s.editor.events.submit({preventDefault(){}});
 assert.equal(r.title.textContent,'<img src=x onerror=alert(1)>');assert.equal(r.dataset.stage,'ready');assert.equal(s.counts[2].textContent,'1');assert.equal(s.counts[3].textContent,'2');assert.ok(r.hidden);assert.ok(s.search.focused);assert.ok(!b.focused);assert.equal(s.dialog.open,false);
 s.rt.document.documentElement.lang='fa';s.rt.events['dragons:language']();assert.equal(r.title.textContent,'عنوان آزمایشی');assert.match(s.summary.textContent,/رکورد نمایش داده شد/);
 s.reset.events.click();assert.equal(r.dataset.titleEn,'Platform overview');assert.equal(r.dataset.stage,'review');assert.equal(s.rows.filter(x=>!x.hidden).length,5);
});
test('casebook uses manual switching, wraps, keeps accessible selection and localized announcement',()=>{
 const slides=[0,1,2].map(i=>node({aCaseSlide:String(i)})),buttons=[0,1,2].map(i=>node({aCaseIndex:String(i)},{closest:k=>k==='[data-a-case-index]'?buttons[i]:null})),control=node({}, {hidden:true}),announcement=node();
 const book=tree({'[data-a-case-slide]':slides,'[data-a-case-index]':buttons,'[data-a-case-controls]':control,'[data-a-case-announcement]':announcement});
 runtime({'[data-a-casebook]':book},'fa');assert.equal(control.hidden,false);assert.deepEqual(slides.map(x=>x.hidden),[false,true,true]);
 const prev=node({aCaseStep:'-1'},{closest:key=>key==='[data-a-case-step]'?prev:null});book.events.click({target:prev});
 assert.deepEqual(slides.map(x=>x.hidden),[true,true,false]);assert.equal(buttons[2].getAttribute('aria-pressed'),'true');assert.match(announcement.textContent,/مطالعه ۳ از ۳/);
 book.events.click({target:buttons[1]});assert.deepEqual(slides.map(x=>x.hidden),[true,false,true]);assert.equal(buttons[1].getAttribute('aria-pressed'),'true');
});
