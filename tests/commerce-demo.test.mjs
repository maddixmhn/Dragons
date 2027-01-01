import test from 'node:test';
import assert from 'node:assert/strict';
import {request,createServer} from 'node:http';
import {createCommerceDemoHandler,openCommerceDemoDatabase,startCommerceDemo} from '../server/commerce-demo.mjs';

const ROOT='/api/commerce';
const item=(sku='demo-grid-kit',quantity=1)=>({sku,quantity});
const cart=(...items)=>({items});
const key='demo-idempotency-key-0001';
async function fixture(t,options={}){
  const demo=await startCommerceDemo({port:0,...options});
  t.after(()=>demo.close());
  assert.equal(demo.server.address().address,'127.0.0.1');
  return demo;
}
async function call(d,path,body,headers={}){
  const opts=body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)};
  const r=await fetch(d.url+ROOT+path,opts);
  return {status:r.status,body:await r.json(),headers:r.headers};
}
async function stock(d,sku='demo-grid-kit'){
  const products=await call(d,'/products');
  assert.equal(products.status,200);
  return products.body.products.find(p=>p.sku===sku).stock;
}
function raw(d,path,headers,method='GET',body){
  return new Promise((resolve,reject)=>{
    const req=request(d.url+ROOT+path,{headers,method},res=>{
      let data='';
      res.setEncoding('utf8');
      res.on('data',chunk=>data+=chunk);
      res.on('end',()=>resolve({status:res.statusCode,body:JSON.parse(data),headers:res.headers}));
    });
    req.on('error',reject);req.end(body);
  });
}
test('localhost synthetic catalog, server-priced integer cents and quote never mutates inventory',async t=>{
  const d=await fixture(t);
  const p=await call(d,'/products');
  assert.equal(p.status,200);assert.equal(p.body.demo,true);
  assert.equal(p.body.currency,'USD');assert.equal(p.body.products.length,3);
  assert.equal(p.headers.get('cache-control'),'no-store');
  const before=await stock(d);
  const q=await call(d,'/quote',cart(item('demo-grid-kit',3),item('demo-color-pack',2)));
  assert.equal(q.status,200);assert.equal(q.body.totalCents,7500);
  assert.equal(q.body.lines[0].lineTotalCents,1800);
  assert.equal(q.body.lines[1].lineTotalCents,5700);
  assert.equal(await stock(d),before);
});
test('strict validation rejects quantity, duplicate SKU, prices and PII',async t=>{
  const d=await fixture(t);
  for(const bad of [
    {items:[]}, {items:[item('demo-grid-kit',0)]}, {items:[item('demo-grid-kit',1.5)]},
    {items:[item('demo-grid-kit',11)]}, {items:[item(),item()]},
    {items:[{...item(),priceCents:1}]}, {items:[item()],email:'synthetic@example.invalid'},
    {items:[{sku:'../../bad',quantity:1}]}, {items:'not-array'}, null,
  ]){
    assert.equal((await call(d,'/quote',bad)).status,400);
  }
  assert.equal((await call(d,'/quote',cart(item('demo-no-product')))).status,404);
  assert.equal(await stock(d),8);
  assert.equal((await call(d,'/orders',cart(item()))).status,400);
});
test('transactional creation, receipt lookup, repeat idempotency after stock changes',async t=>{
  const d=await fixture(t),c=cart(item('demo-grid-kit',8));
  const first=await call(d,'/orders',c,{'Idempotency-Key':key});
  assert.equal(first.status,201);assert.equal(first.body.replayed,false);
  assert.equal(first.body.totalCents,15200);assert.equal(first.body.state,'demo-only');
  assert.equal(await stock(d),0);
  const again=await call(d,'/orders',c,{'Idempotency-Key':key});
  assert.equal(again.status,200);assert.equal(again.body.replayed,true);
  assert.equal(again.body.receiptId,first.body.receiptId);
  assert.equal(await stock(d),0);
  const collision=await call(d,'/orders',cart(item('demo-color-pack',1)),{'Idempotency-Key':key});
  assert.equal(collision.status,409);assert.equal(collision.body.error,'idempotency_key_conflict');
  const receipt=await call(d,'/receipts/'+first.body.receiptId);
  assert.equal(receipt.status,200);assert.equal(receipt.body.totalCents,15200);
  assert.ok(!Object.hasOwn(receipt.body,'replayed'));
  assert.ok(!Object.hasOwn(receipt.body,'idempotencyKey'));
  const edit=await raw(d,'/receipts/'+first.body.receiptId,{},'DELETE');
  assert.equal(edit.status,405);assert.equal(edit.headers.allow,'GET');
  assert.equal((await call(d,'/receipts/invalid')).status,400);
  assert.equal((await call(d,'/receipts/00000000-0000-4000-8000-000000000000')).status,404);
});
test('concurrent identical key is exactly once; canonical SKU ordering replay',async t=>{
  const d=await fixture(t);
  const a=cart(item('demo-grid-kit',2),item('demo-color-pack',1));
  const b=cart(item('demo-color-pack',1),item('demo-grid-kit',2));
  const out=await Promise.all([call(d,'/orders',a,{'Idempotency-Key':key}),call(d,'/orders',b,{'Idempotency-Key':key})]);
  assert.deepEqual(out.map(x=>x.status).sort(),[200,201]);
  assert.equal(out[0].body.receiptId,out[1].body.receiptId);
  assert.equal(await stock(d,'demo-grid-kit'),6);
  assert.equal(await stock(d,'demo-color-pack'),11);
});
test('insufficient stock is rejected and no partial order stock change',async t=>{
  const d=await fixture(t);
  const result=await call(d,'/orders',cart(item('demo-grid-kit',2),item('demo-layout-kit',5)),{'Idempotency-Key':key});
  assert.equal(result.status,409);
  assert.equal(await stock(d),8);
  assert.equal(await stock(d,'demo-layout-kit'),4);
  const retry=await call(d,'/orders',cart(item('demo-grid-kit',2)),{'Idempotency-Key':key});
  assert.equal(retry.status,201); // no idempotency record left on failure
});
test('database exception midway rolls back both stock decrements and receipt row',async t=>{
  const db=openCommerceDemoDatabase();
  // Synthetic failure injection, proves transaction rollback after a successful first line.
  db.exec("CREATE TRIGGER demo_failure BEFORE INSERT ON demo_order_items WHEN NEW.sku='demo-grid-kit' BEGIN SELECT RAISE(ABORT,'injected'); END");
  const server=createServer(createCommerceDemoHandler({db}));
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  t.after(async()=>{await new Promise(ok=>server.close(ok));db.close();});
  const d={url:'http://127.0.0.1:'+server.address().port};
  const result=await call(d,'/orders',cart(item('demo-color-pack',2),item('demo-grid-kit',1)),{'Idempotency-Key':key});
  assert.equal(result.status,500);assert.equal(await stock(d,'demo-color-pack'),12);assert.equal(await stock(d),8);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM demo_orders').get().n,0);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM demo_order_items').get().n,0);
});
test('malformed JSON, unsupported media/encoding, excessive body and external origin/Host rejected',async t=>{
  const d=await fixture(t);
  assert.equal((await raw(d,'/quote',{'Content-Type':'application/json'},'POST','{broken')).status,400);
  assert.equal((await raw(d,'/quote',{'Content-Type':'text/plain'},'POST','{}')).status,415);
  assert.equal((await raw(d,'/quote',{'Content-Type':'application/json','Content-Encoding':'gzip'},'POST','{}')).status,415);
  const payload='x'.repeat(9000);
  assert.equal((await raw(d,'/quote',{'Content-Type':'application/json','Content-Length':Buffer.byteLength(payload)},'POST',payload)).status,413);
  assert.equal((await raw(d,'/quote',{'Content-Type':'application/json','Transfer-Encoding':'chunked'},'POST',payload)).status,413);
  assert.equal((await raw(d,'/products',{Host:'attacker.invalid'})).status,403);
  assert.equal((await raw(d,'/products',{Origin:'https://attacker.invalid'})).status,403);
  assert.equal((await raw(d,'/products',{Origin:'null'})).status,403);
  assert.equal((await raw(d,'/products',{Origin:d.url})).status,200);
  assert.equal((await raw(d,'/products?any=1',{})).status,400);
  assert.equal((await raw(d,'/products',{},'POST')).status,405);
});
test('bounded rate window rejects after budget and resets; forwarded headers are ignored',async t=>{
  let clock=1000;
  const d=await fixture(t,{rateLimit:2,rateWindowMs:1000,now:()=>clock});
  assert.equal((await raw(d,'/products',{'X-Forwarded-For':'1.2.3.4'})).status,200);
  assert.equal((await raw(d,'/products',{'X-Forwarded-For':'5.6.7.8'})).status,200);
  const limited=await call(d,'/products');
  assert.equal(limited.status,429);assert.equal(limited.headers.get('retry-after'),'1');
  clock+=1000;
  assert.equal((await call(d,'/products')).status,200);
});
