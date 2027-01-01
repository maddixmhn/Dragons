import test from 'node:test';
import assert from 'node:assert/strict';
import {read,selectedCategory,expectedRoot} from './category-root.mjs';
import {registry,categories} from '../src/registry.mjs';
import {demo} from '../src/registry-pages.mjs';
import {esc} from '../src/premium-helpers.mjs';
import {database,app} from '../server/index.mjs';
test('registry has 24 unique original typed assets, bilingual metadata and no external dependency',()=>{
 assert.deepEqual(Object.keys(categories),['component','background','effect']);
 assert.equal(registry.length,24);assert.equal(new Set(registry.map(a=>a.slug)).size,24);
 for (const [type,count] of Object.entries({component:12,background:6,effect:6}))assert.equal(registry.filter(a=>a.type===type).length,count);
 for(const a of registry){assert.match(a.slug,/^[a-z]+(?:-[a-z]+)*$/);assert.match(a.fa,/[؀-ۿ]/);assert.match(a.faDescription,/[؀-ۿ]/);assert.equal(a.license,'MIT');assert.deepEqual(a.dependencies,[]);assert.doesNotMatch(a.markup,/(?:src|href)="https?:|<script/i);}
});
test('all source downloads and visible code are exact, derived from identical demo markup',async()=>{
 const home=await read('dist/registry/index.html'), root=await read('dist/index.html');
 assert.equal(root,await expectedRoot(await selectedCategory(),home));assert.equal((home.match(/class="registry-card"/g)||[]).length,24);
 const manifest=JSON.parse(await read('dist/registry/manifest.json'));assert.equal(manifest.length,24);
 for(const a of registry){
  const html=await read('dist/registry/'+a.slug+'/index.html');
  const source=await read('dist/registry/source/'+a.slug+'.html');
  assert.ok(home.includes('href="/registry/'+a.slug+'/"'));assert.ok(html.includes('download="'+a.slug+'.html"'));
  assert.ok(source.includes(demo(a)));assert.ok(html.includes(demo(a)));
  assert.ok(html.includes('<code data-registry-code>'+esc(source)+'</code>'));
  assert.match(source,/prefers-reduced-motion:reduce/);
  assert.doesNotMatch(source,/<script[^>]*src="https?:/i);
  assert.equal(manifest.find(x=>x.slug===a.slug).source,'/registry/source/'+a.slug+'.html');
 }
});
test('registry routes, assets, manifest and all template routes are served on the local server',async t=>{
 const db=database(':memory:');t.after(()=>db.close());
 const server=app({db});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const base='http://127.0.0.1:'+server.address().port;
 for(const p of ['/registry/','/registry/manifest.json','/registry-demo.js','/registry-demo.css','/registry.js','/registry.css',...registry.flatMap(a=>['/registry/'+a.slug+'/','/registry/source/'+a.slug+'.html'])]){
  const response=await fetch(base+p);assert.equal(response.status,200,p);assert.match(response.headers.get('content-security-policy'),/script-src 'self'/);await response.text();
 }
 assert.equal((await fetch(base+'/registry/not-real/')).status,404);
});
