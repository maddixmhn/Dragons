import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const source=await readFile(new URL('../public/premium-c.js',import.meta.url),'utf8');
function node(attrs={}){return{dataset:{...attrs},hidden:false,checked:false,textContent:'',value:0,attributes:{},hasAttribute(k){return k in this.attributes},getAttribute(k){return this.attributes[k]??null},setAttribute(k,v){this.attributes[k]=String(v)},matches(k){return this.hasAttribute(k.slice(1,-1))},closest(){return this}}}
function setup(selectors={},lang='en'){
 const handlers={};
 const main={querySelector:key=>Array.isArray(selectors[key])?selectors[key][0]:selectors[key],querySelectorAll:key=>Array.isArray(selectors[key])?selectors[key]:selectors[key]?[selectors[key]]:[],addEventListener:(name,fn)=>handlers[name]=fn};
 const ctx={document:{documentElement:{lang},querySelector:key=>key==='main'?main:null,getElementById:()=>null},FormData:class{constructor(f){this.data=f.data}get(k){return this.data[k]}},Number,Math};
 vm.runInNewContext(source,ctx);
 return handlers;
}
function form(data,options={}){const output=node();return{data,elements:Object.fromEntries(Object.entries(options).map(([k,v])=>[k,{selectedOptions:[{dataset:{en:v[0],fa:v[1]}}]}])),dataset:{pForm:data.kind},querySelector:()=>output,closest(){return this},output}}
test('seven category forms produce local and localized demo results',()=>{
 const tests=[['finance',{initial:2500,monthly:250,months:36},{},'11,500'],['booking',{service:'general',time:'09:00'},{service:['General','عمومی']},'09:00'],['tracking',{tracking:'SM-1024'},{},'در مسیر'],['tickets',{rate:85,quantity:2},{},'170'],['travel',{destination:'city',days:3},{destination:['City','شهر']},'شهر'],['brief',{scope:'digital',weeks:6},{scope:['Digital','دیجیتال']},'دیجیتال'],['loadout',{style:'explorer'},{style:['Explorer','کاوشگر']},'کاوشگر']];
 for(const [kind,data,options,expected] of tests){const f=form({kind,...data},options);let prevented=false;setup({},'fa').submit({target:f,preventDefault:()=>prevented=true});assert.ok(prevented);assert.ok(f.output.textContent.includes(expected),kind+' '+f.output.textContent);assert.ok(f.output.dataset.fa);assert.ok(f.output.dataset.en)}
});
test('category controls compute state and show matches without network',async()=>{
 const a=node({pChoice:'all'}),b=node({pChoice:'city'}),r=node({pCategory:'city'}),q=node({pCategory:'weather'});for(const x of[a,b])x.attributes['data-p-choice']='';
 const box={querySelectorAll:key=>key==='[data-p-choice]'?[a,b]:[r,q]};b.closest=key=>key==='[data-p-filterbox]'?box:b;
 await setup().click({target:b});assert.equal(r.hidden,false);assert.equal(q.hidden,true);assert.equal(b.getAttribute('aria-pressed'),'true');
 const x=node({pTab:'one'}),y=node({pTab:'two'}),p1=node({pPane:'one'}),p2=node({pPane:'two'});x.attributes['data-p-tab']='';y.attributes['data-p-tab']='';
 const tabbox={querySelectorAll:key=>key==='[data-p-tab]'?[x,y]:[p1,p2]};y.closest=key=>key==='[data-p-tabset]'?tabbox:y;
 await setup().click({target:y});assert.equal(p1.hidden,true);assert.equal(p2.hidden,false);
 const add=node({pAdd:'12'}),clear=node();add.attributes['data-p-add']='';clear.attributes['data-p-cart-clear']='';const cart=node();const hs=setup({'[data-p-cart]':cart});await hs.click({target:add});await hs.click({target:add});assert.equal(cart.textContent,'$24');await hs.click({target:clear});assert.equal(cart.textContent,'$0');
 const risk=node(),risk2=node(),score=node(),bar=node();risk.attributes['data-p-risk']='';risk2.attributes['data-p-risk']='';risk.checked=true;setup({'[data-p-risk]':[risk,risk2],'[data-p-risk-score]':score,'[data-p-risk-bar]':bar}).change({target:risk});assert.equal(score.textContent,'1 / 2');assert.equal(bar.value,1);
 const bill=node(),price=node({pPrice:'100'});bill.attributes['data-p-billing']='';bill.checked=true;setup({'[data-p-price]':[price]}).change({target:bill});assert.equal(price.textContent,'$80');
 const les=node(),pr=node(),prog=node();les.attributes['data-p-lesson']='';les.attributes['aria-pressed']='false';await setup({'[data-p-lesson]':[les],'[data-p-progress]':pr,'[data-p-progressbar]':prog}).click({target:les});assert.equal(pr.textContent,'1 / 1');assert.equal(prog.value,1);
});
test('25 original local art assets and multilingual alt metadata exist',async()=>{
 const manifest=JSON.parse(await readFile(new URL('../public/art/manifest.json',import.meta.url),'utf8'));
 assert.equal(Object.keys(manifest).length,25);
 for(const [slug,alt] of Object.entries(manifest)){assert.ok(alt.en&&alt.fa);const svg=await readFile(new URL('../dist/art/'+slug+'.svg',import.meta.url),'utf8');assert.match(svg,/<svg\b/);assert.match(svg,/viewBox="0 0 800 560"/);assert.ok(!/<script|<foreignObject|(?:href|src)="https?:/i.test(svg));}
});
