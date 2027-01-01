import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { esc } from "../src/premium-helpers.mjs";
import { brands } from "../src/premium-brands.mjs";
import { catalog } from "../src/catalog.mjs";
import { database, app } from "../server/index.mjs";
test("25 unique bilingual categories, slugs and validated themes",()=>{
 assert.equal(catalog.length,25);
 for(const key of ["slug","dragon","category","faCategory","title"])assert.equal(new Set(catalog.map(d=>d[key])).size,25);
 for(const d of catalog){assert.match(d.slug,/^[a-z]+(?:-[a-z]+)*$/);assert.match(d.accent,/^#[0-9a-f]{6}$/i);assert.match(d.dark,/^#[0-9a-f]{6}$/i);assert.equal(d.items.length,3);assert.equal(d.faItems.length,3);for(const key of ["faTitle","faDragon","faCategory","faSubtitle","faCta"])assert.match(d[key],/[\u0600-\u06ff]/);}
 assert.equal(new Set(catalog.map(d=>d.layout)).size,6);
 assert.equal(new Set(catalog.map(d=>d.pattern)).size,7);
});
test("gallery links all routes and route content is bilingual, local, properly structured",async()=>{
 const gallery=await readFile(new URL("../dist/gallery/index.html",import.meta.url),"utf8");
 assert.equal((gallery.match(/class="template-card"/g)||[]).length,25);
 for(const d of catalog){
  assert.ok(gallery.includes('href="/templates/'+d.slug+'/"'));
  const html=await readFile(new URL("../dist/templates/"+d.slug+"/index.html",import.meta.url),"utf8");
  assert.ok(html.includes('data-title-fa=')&&html.includes('data-theme="light"')&&html.includes('lang="en" dir="ltr"'));
  assert.ok(html.includes(esc(brands[d.slug][0]))&&html.includes(esc(brands[d.slug][1])),d.slug+" professional brand");
  assert.ok(html.includes('href="/gallery/"'));
  assert.ok((html.match(/<section\b/g)||[]).length>=3,d.slug+" sections");
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,d.slug+" duplicate ID");
  for(const a of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(a[1]),d.slug+" missing anchor "+a[1]);
  assert.ok(/data-(?:a|b|p)-/.test(html),d.slug+" interaction");
  assert.equal((html.match(/<h1(?:\s[^>]*)?>/g)||[]).length,1);
  assert.ok(!/<script[^>]*src="https?:/i.test(html));
 }
});
test("SQLite default and API serve catalog and local static routes",async t=>{
 const db=database(":memory:");t.after(()=>db.close());
 const server=app({db});await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base="http://127.0.0.1:"+server.address().port;
 const health=await fetch(base+"/api/health");assert.equal(health.status,200);assert.deepEqual(await health.json(),{status:"ok",database:"sqlite",templates:25});
 assert.equal((await (await fetch(base+"/api/templates")).json()).length,25);
 assert.equal((await (await fetch(base+"/api/templates/balerion")).json()).slug,"balerion");
 assert.equal((await fetch(base+"/api/templates/missing")).status,404);
 assert.equal((await fetch(base+"/api/templates",{method:"POST"})).status,405);
 assert.equal((await fetch(base+"/unknown")).status,404);
 for(const d of catalog){const result=await fetch(base+"/templates/"+d.slug+"/");assert.equal(result.status,200);assert.match(result.headers.get("content-type"),/text\/html/);assert.ok((await result.text()).includes(esc(brands[d.slug][0])));}
 assert.equal((await fetch(base+"/")).status,200);
 assert.equal((await fetch(base+"/gallery/")).status,200);
});
