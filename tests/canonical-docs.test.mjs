import test from 'node:test';
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {read,selectedCategory,expectedRoot,parseCategorySelection} from './category-root.mjs';
import {catalog} from '../src/catalog.mjs';
import {registry} from '../src/registry.mjs';
test('canonical documentation preserves all 25 branch guides and no retired preview host in docs',async()=>{
 const canonical='https://studio.maddix.ir',retired='dragons'+'-tau.vercel.app';
 const readme=await read('README.md'),architecture=await read('docs/ARCHITECTURE.md');
 for(const x of [readme,architecture]){assert.ok(x.includes(canonical));assert.ok(!x.includes(retired));}
 const selected=await selectedCategory();
 if(selected===null){
  assert.ok(readme.includes('24 original')&&readme.includes('docs/CATEGORY-CONSOLIDATION.md'));
 }else{
  assert.equal(readme,await read('docs/branches/'+selected+'.md'),'category root README must match its canonical guide');
  assert.ok(readme.includes(canonical+'/templates/'+selected+'/'));
 }
 const branches=await readdir(new URL('../docs/branches/',import.meta.url));assert.equal(branches.length,25);
 for(const d of catalog){assert.ok(branches.includes(d.slug+'.md'));const text=await read('docs/branches/'+d.slug+'.md');assert.ok(text.includes(canonical+'/templates/'+d.slug+'/'));assert.ok(!text.includes(retired));}
});
test('integration keeps root and gallery separate, 24 registry assets and both new category sections',async()=>{
 const root=await read('dist/index.html'),gallery=await read('dist/gallery/index.html'),home=await read('dist/registry/index.html'),selected=await selectedCategory();
 assert.equal(root,await expectedRoot(selected,home),'root must exactly match its intended generated page');
 assert.equal((home.match(/class="registry-card"/g)||[]).length,24);assert.equal(registry.length,24);
 if(selected===null)assert.equal((root.match(/class="registry-card"/g)||[]).length,24);
 else assert.ok(root.includes('class="premium premium-'+selected+'"'),'category root must select the named category');
 assert.equal((gallery.match(/class="template-card"/g)||[]).length,25);
 assert.match(await read('dist/templates/balerion/index.html'),/id="a-workbench"/);
 assert.match(await read('dist/templates/dreamfyre/index.html'),/id="a-casebook"/);
 const config=JSON.parse(await read('vercel.json'));assert.equal(config.git.deploymentEnabled['feat/studio-integration'],false);
 for(const d of catalog)assert.equal(config.git.deploymentEnabled[d.slug],false);
});

test('category selector rejects empty, unknown and path-like values',()=>{
 for(const slug of ['','   ','unknown','../balerion','balerion\ndreamfyre'])assert.throws(()=>parseCategorySelection(slug));
 for(const d of catalog)assert.equal(parseCategorySelection(d.slug+'\n'),d.slug);
});
