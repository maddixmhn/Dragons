import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {createHash, randomUUID} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Completely original, synthetic demonstration. Never point this adapter at real data.
const PRODUCTS = [
  {sku:'demo-grid-kit', name:'Grid UI Kit (Demo)', priceCents:1900, stock:8},
  {sku:'demo-color-pack', name:'Color Pack (Demo)', priceCents:900, stock:12},
  {sku:'demo-layout-kit', name:'Layout Kit (Demo)', priceCents:2900, stock:4},
];
const MAX_BODY_BYTES=8192;
const MAX_LINES=12;
const MAX_QUANTITY=10;
const SKU=/^[a-z0-9][a-z0-9-]{0,63}$/;
const KEY=/^[a-zA-Z0-9_-]{16,80}$/;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const HEADERS={
  'Content-Type':'application/json; charset=utf-8',
  'Cache-Control':'no-store',
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
  'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",
  'Cross-Origin-Resource-Policy':'same-origin',
};
class ApiError extends Error {
  constructor(status, code){super(code);this.status=status;this.code=code;}
}
function fail(status,code){throw new ApiError(status,code);}
function objectWithKeys(value,keys){
  return value!==null && typeof value==='object' && !Array.isArray(value)
    && Object.keys(value).length===keys.length
    && keys.every(k=>Object.hasOwn(value,k));
}
function normalizeCart(body){
  if(!objectWithKeys(body,['items']) || !Array.isArray(body.items)
    || body.items.length===0 || body.items.length>MAX_LINES)
    fail(400,'invalid_cart');
  const seen=new Set();
  const items=body.items.map(item=>{
    if(!objectWithKeys(item,['sku','quantity']) || typeof item.sku!=='string'
      || !SKU.test(item.sku) || !Number.isInteger(item.quantity)
      || item.quantity<1 || item.quantity>MAX_QUANTITY || seen.has(item.sku))
      fail(400,'invalid_cart_item');
    seen.add(item.sku);
    return {sku:item.sku,quantity:item.quantity};
  });
  return items.sort((a,b)=>a.sku.localeCompare(b.sku,'en'));
}
function digest(items){
  return createHash('sha256').update(JSON.stringify(items)).digest('hex');
}
function send(res,status,body,headers={}){
  if(res.destroyed || res.writableEnded) return;
  res.writeHead(status,{...HEADERS,...headers});
  res.end(JSON.stringify(body));
}
function readJson(req){
  if(typeof req.headers['content-type']!=='string'
    || !/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers['content-type']))
    fail(415,'json_required');
  if(req.headers['content-encoding'] && req.headers['content-encoding']!=='identity')
    fail(415,'content_encoding_not_supported');
  if(req.headers['content-length'] &&
    (!/^\d+$/.test(req.headers['content-length']) ||
      Number(req.headers['content-length'])>MAX_BODY_BYTES)){
    req.resume();fail(413,'body_too_large');
  }
  return new Promise((resolve,reject)=>{
    const chunks=[];let bytes=0,over=false;
    req.on('data',chunk=>{
      if(over)return;
      bytes+=chunk.length;
      if(bytes>MAX_BODY_BYTES){
        over=true;chunks.length=0;reject(new ApiError(413,'body_too_large'));
        return;
      }
      chunks.push(chunk);
    });
    req.once('aborted',()=>reject(new ApiError(400,'request_incomplete')));
    req.once('error',()=>reject(new ApiError(400,'request_incomplete')));
    req.once('end',()=>{
      if(over)return;
      try{resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))}
      catch{reject(new ApiError(400,'invalid_json'))}
    });
  });
}

/** In-memory only by default. Do not pass a production database. */
export function openCommerceDemoDatabase(path=':memory:'){
  const db=new DatabaseSync(path);
  db.exec(`
    PRAGMA foreign_keys=ON;
    PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS demo_products (
      sku TEXT PRIMARY KEY, name TEXT NOT NULL,
      price_cents INTEGER NOT NULL CHECK(price_cents BETWEEN 0 AND 1000000),
      stock INTEGER NOT NULL CHECK(stock>=0)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS demo_orders (
      receipt_id TEXT PRIMARY KEY, idempotency_key TEXT NOT NULL UNIQUE,
      cart_hash TEXT NOT NULL, total_cents INTEGER NOT NULL CHECK(total_cents>=0)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS demo_order_items (
      receipt_id TEXT NOT NULL REFERENCES demo_orders(receipt_id),
      sku TEXT NOT NULL REFERENCES demo_products(sku),
      name TEXT NOT NULL, quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 10),
      price_cents INTEGER NOT NULL CHECK(price_cents>=0),
      PRIMARY KEY(receipt_id, sku)
    ) STRICT;
  `);
  const seed=db.prepare('INSERT OR IGNORE INTO demo_products(sku,name,price_cents,stock) VALUES(?,?,?,?)');
  for(const p of PRODUCTS) seed.run(p.sku,p.name,p.priceCents,p.stock);
  return db;
}
function isLoopback(address){
  return address==='127.0.0.1' || address==='::1' || address==='::ffff:127.0.0.1';
}
function localHostValue(host){
  return typeof host==='string' && /^(?:127\.0\.0\.1|localhost|\[::1\])(?::[0-9]{1,5})?$/.test(host);
}
/** Safe isolated handler; can be mounted inside a loopback-only local demo server. */
export function createCommerceDemoHandler({db,rateLimit=120,rateWindowMs=60_000,now=Date.now}={}){
  if(!db) throw new TypeError('Demo database required');
  if(!Number.isInteger(rateLimit)||rateLimit<1||rateLimit>10000
    ||!Number.isSafeInteger(rateWindowMs)||rateWindowMs<100)
    throw new RangeError('Invalid rate limit settings');
  let windowStart=now(),hits=0;
  const find=db.prepare('SELECT sku,name,price_cents,stock FROM demo_products WHERE sku=?');
  const list=db.prepare('SELECT sku,name,price_cents AS priceCents,stock FROM demo_products ORDER BY sku');
  const byId=db.prepare('SELECT receipt_id, total_cents FROM demo_orders WHERE receipt_id=?');
  const byKey=db.prepare('SELECT receipt_id,cart_hash FROM demo_orders WHERE idempotency_key=?');
  const lineRows=db.prepare('SELECT sku,name,quantity,price_cents AS unitPriceCents FROM demo_order_items WHERE receipt_id=? ORDER BY sku');
  const saveOrder=db.prepare('INSERT INTO demo_orders(receipt_id,idempotency_key,cart_hash,total_cents) VALUES(?,?,?,?)');
  const saveLine=db.prepare('INSERT INTO demo_order_items(receipt_id,sku,name,quantity,price_cents) VALUES(?,?,?,?,?)');
  const take=db.prepare('UPDATE demo_products SET stock=stock-? WHERE sku=? AND stock>=?');
  const envelope=(data)=>({demo:true,currency:'USD',...data});
  function quote(items){
    let totalCents=0;
    const lines=items.map(i=>{
      const p=find.get(i.sku);
      if(!p)fail(404,'unknown_product');
      if(i.quantity>p.stock)fail(409,'insufficient_demo_stock');
      const lineTotalCents=i.quantity*p.price_cents;
      totalCents+=lineTotalCents;
      if(!Number.isSafeInteger(totalCents))fail(400,'total_overflow');
      return {sku:p.sku,name:p.name,quantity:i.quantity,unitPriceCents:p.price_cents,lineTotalCents};
    });
    return envelope({lines,totalCents});
  }
  function receipt(id){
    const order=byId.get(id);
    if(!order)return null;
    return envelope({receiptId:order.receipt_id,state:'demo-only',totalCents:order.total_cents,
      lines:lineRows.all(id).map(l=>({...l,lineTotalCents:l.quantity*l.unitPriceCents}))});
  }
  function order(items,key){
    const hash=digest(items);
    db.exec('BEGIN IMMEDIATE');
    let committed=false;
    try{
      const replay=byKey.get(key);
      if(replay){
        if(replay.cart_hash!==hash)fail(409,'idempotency_key_conflict');
        const result=receipt(replay.receipt_id);
        db.exec('COMMIT');committed=true;
        return {status:200,body:{...result,replayed:true}};
      }
      const snapshot=quote(items), id=randomUUID();
      saveOrder.run(id,key,hash,snapshot.totalCents);
      for(const l of snapshot.lines){
        if(take.run(l.quantity,l.sku,l.quantity).changes!==1)
          fail(409,'insufficient_demo_stock');
        saveLine.run(id,l.sku,l.name,l.quantity,l.unitPriceCents);
      }
      const result=receipt(id);
      db.exec('COMMIT');committed=true;
      return {status:201,body:{...result,replayed:false}};
    }finally{
      if(!committed)db.exec('ROLLBACK');
    }
  }
  return async (req,res)=>{
    try{
      // No proxy trust, no remote services, no DNS-rebinding hostnames.
      if(!isLoopback(req.socket.remoteAddress)||!isLoopback(req.socket.localAddress)||!localHostValue(req.headers.host))
        fail(403,'loopback_only');
      if(req.headers.origin && req.headers.origin!=='http://'+req.headers.host)
        fail(403,'origin_not_allowed');
      const tick=now();
      if(tick<windowStart||tick-windowStart>=rateWindowMs){windowStart=tick;hits=0;}
      if(++hits>rateLimit)
        return send(res,429,{demo:true,error:'rate_limit'},{'Retry-After':String(Math.max(1,Math.ceil((rateWindowMs-(tick-windowStart))/1000)))});
      if(typeof req.url!=='string'||!req.url.startsWith('/')||req.url.startsWith('//'))fail(400,'invalid_url');
      const url=new URL(req.url,'http://127.0.0.1');
      if(url.search||url.hash)fail(400,'query_not_supported');
      const path=url.pathname;
      if(path==='/api/commerce/products'){
        if(req.method!=='GET')return send(res,405,{demo:true,error:'method_not_allowed'},{Allow:'GET'});
        return send(res,200,envelope({products:list.all()}));
      }
      if(path==='/api/commerce/quote'||path==='/api/commerce/orders'){
        if(req.method!=='POST')return send(res,405,{demo:true,error:'method_not_allowed'},{Allow:'POST'});
        const key=req.headers['idempotency-key'];
        if(path.endsWith('/orders')&&(typeof key!=='string'||!KEY.test(key)))
          fail(400,'invalid_idempotency_key');
        const cart=normalizeCart(await readJson(req));
        if(path.endsWith('/quote'))return send(res,200,quote(cart));
        const result=order(cart,key);
        return send(res,result.status,result.body);
      }
      if(path.startsWith('/api/commerce/receipts/')){
        if(req.method!=='GET')return send(res,405,{demo:true,error:'method_not_allowed'},{Allow:'GET'});
        const id=path.slice('/api/commerce/receipts/'.length);
        if(!UUID.test(id))fail(400,'invalid_receipt_id');
        const row=receipt(id);
        return row?send(res,200,row):send(res,404,{demo:true,error:'receipt_not_found'});
      }
      fail(404,'not_found');
    }catch(error){
      if(!req.complete)req.resume();
      if(error instanceof ApiError)return send(res,error.status,{demo:true,error:error.code});
      return send(res,500,{demo:true,error:'demo_service_error'});
    }
  };
}
export async function startCommerceDemo({port=3035,dbPath=':memory:',rateLimit,rateWindowMs,now}={}){
  if(!Number.isInteger(port)||port<0||port>65535)throw new RangeError('Invalid local port');
  const db=openCommerceDemoDatabase(dbPath);
  let server;
  try{
    server=createServer({requestTimeout:10_000,headersTimeout:5_000,maxHeaderSize:8192},
      createCommerceDemoHandler({db,rateLimit,rateWindowMs,now}));
    server.maxHeadersCount=40;
    server.maxRequestsPerSocket=100;
    await new Promise((ok,err)=>{server.once('error',err);server.listen(port,'127.0.0.1',ok);});
  }catch(error){db.close();throw error;}
  const close=()=>new Promise((ok,err)=>{
    server.close(error=>{
      try{db.close()}catch(e){error??=e;}
      return error?err(error):ok();
    });
  });
  return {server,url:'http://127.0.0.1:'+server.address().port,close};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const port=Number(process.env.ARX_COMMERCE_PORT??3035);
  const demo=await startCommerceDemo({port});
  console.log('ARX Studio synthetic commerce demo: '+demo.url+' (in-memory only; no real payments/accounts/orders)');
  const stop=()=>demo.close().catch(()=>{process.exitCode=1});
  process.once('SIGINT',stop);process.once('SIGTERM',stop);
}
