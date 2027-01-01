import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../public/registry-demo.js',import.meta.url),'utf8');
function node(dataset={},props={}){
 const classes=new Set(),attributes={},handlers={},styles={};
 return {dataset,tagName:'BUTTON',checked:false,value:'',hidden:false,textContent:'',handlers,styles,classes,attributes,
 classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),toggle:(k,b)=>b?classes.add(k):classes.delete(k)},
 style:{setProperty:(k,v)=>styles[k]=v,removeProperty:k=>delete styles[k]},
 setAttribute(k,v){attributes[k]=v},getAttribute:k=>attributes[k]??null,hasAttribute:k=>k in attributes,
 addEventListener:(k,f)=>handlers[k]=f,closest(){return this},focus(){this.focused=true},...props};
}
function setup(map={},lang='en',reduce=false){
 const status=node(),demo=node({}, {closest:()=>null,querySelector:k=>k==='[data-r-status]'?status:(Array.isArray(map[k])?map[k][0]:map[k]),querySelectorAll:k=>Array.isArray(map[k])?map[k]:map[k]?[map[k]]:[]});
 vm.runInNewContext(source,{document:{documentElement:{lang},querySelectorAll:()=>[demo]},matchMedia:()=>({matches:reduce})});
 return {demo,status,click:target=>demo.handlers.click({target}),input:target=>demo.handlers.input({target})};
}
test('registry toggles, segment selection, metric periods and dashboard filtering',()=>{
 const a=node({rAction:'toggle'}),value=node(),segment1=node({rAction:'segment',index:'0'}),segment2=node({rAction:'segment',index:'1'}),panel1=node({rPanel:'0'}),panel2=node({rPanel:'1'}),active=node({rState:'active'}),paused=node({rState:'paused'});
 const s=setup({'[data-r-metric-value]':value,'[data-r-action="segment"]':[segment1,segment2],'[data-r-panel]':[panel1,panel2],'[data-r-state]':[active,paused]});
 s.click(a);assert.equal(a.getAttribute('aria-pressed'),'true');s.click(a);assert.equal(a.getAttribute('aria-pressed'),'false');
 s.click(segment2);assert.equal(panel1.hidden,true);assert.equal(panel2.hidden,false);assert.equal(segment2.getAttribute('aria-pressed'),'true');
 s.input(node({rAction:'metric'},{value:'30'}));assert.equal(value.textContent,'5.13%');
 s.input(node({rAction:'dashboard'},{value:'paused'}));assert.equal(active.hidden,true);assert.equal(paused.hidden,false);
});
test('registry validation, command filtering, dialog close, charts and bilingual statuses',()=>{
 const form=node({}, {reportValidity:()=>true}),cmd1=node({rAction:'command',search:'settings تنظیمات'},{querySelector:()=>node({en:'Settings',fa:'تنظیمات'})}),cmd2=node({rAction:'command',search:'open'}),dialog=node({}, {showModal(){this.open=true}}),opener=node({rAction:'open-dialog'}),bar=node({rAction:'bar',value:'34'}),bar2=node({rAction:'bar',value:'88'});
 const s=setup({'[data-r-form]':form,'[data-r-action="command"]':[cmd1,cmd2],dialog,'[data-r-action="open-dialog"]':opener,'[data-r-action="bar"]':[bar,bar2]},'fa');
 let prevent=false;form.handlers.submit({target:form,preventDefault:()=>prevent=true});assert.ok(prevent);assert.match(s.status.textContent,/چیزی ارسال نشد/);
 const search=node({},{value:'تنظیمات'});search.attributes['data-r-command-search']='';s.input(search);assert.equal(cmd1.hidden,false);assert.equal(cmd2.hidden,true);s.click(cmd1);assert.match(s.status.textContent,/تنظیمات/);
 s.click(opener);assert.equal(dialog.open,true);dialog.handlers.close({target:{returnValue:'confirm'}});assert.ok(opener.focused);assert.match(s.status.textContent,/تایید/);
 s.click(bar);assert.equal(bar.getAttribute('aria-pressed'),'true');assert.equal(bar2.getAttribute('aria-pressed'),'false');assert.match(s.status.textContent,/34/);
});
test('registry pricing, notification, token contrast and reduced motion',()=>{
 const price=node(),period=node(),toast=node(),toastButton=node({rAction:'toast'}),word=node({},{querySelector:()=>span}),span=node({en:'Imagine.',fa:'تصور کن.'});
 const map={'[data-r-price]':price,'[data-r-period]':period,'.r-toast-box':toast,'[data-r-action="toast"]':toastButton,'[data-r-words]':word};
 const s=setup(map,'fa',true);
 s.input(node({rAction:'pricing'},{checked:true}));assert.equal(price.textContent,'$120');assert.match(period.textContent,/سال/);
 s.click(toastButton);assert.equal(toast.hidden,false);s.click(node({rAction:'dismiss'}));assert.equal(toast.hidden,true);assert.ok(toastButton.focused);
 s.input(node({rAction:'color'},{value:'#ffffff'}));assert.equal(s.demo.styles['--r-contrast'],'#111111');s.input(node({rAction:'color'},{value:'#000000'}));assert.equal(s.demo.styles['--r-contrast'],'#ffffff');
 s.input(node({rAction:'density'},{checked:true}));assert.ok(s.demo.classes.has('r-compact'));
 s.click(node({rAction:'word'}));assert.equal(span.textContent,'طراحی کن.');assert.ok(!s.demo.classes.has('r-playing'));
 s.click(node({rAction:'replay'}));assert.match(s.status.textContent,/غیرفعال/);
 const motion=setup();motion.click(node({rAction:'replay'}));assert.ok(motion.demo.classes.has('r-playing'));
});
