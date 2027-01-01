import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {catalog} from '../src/catalog.mjs';
import {registry} from '../src/registry.mjs';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
test('canonical documentation preserves all 25 branch guides and no retired preview host in docs',async()=>{
 const canonical='https://studio.maddix.ir',retired='dragons'+'-tau.vercel.app';
 const readme=await read('README.md'),architecture=await read('docs/ARCHITECTURE.md');
 for(const x of [readme,architecture]){assert.ok(x.includes(canonical));assert.ok(!x.includes(retired));}
 assert.ok(readme.includes('24 original')&&readme.includes('docs/CATEGORY-CONSOLIDATION.md'));
 const branches=await readdir(new URL('../docs/branches/',import.meta.url));assert.equal(branches.length,25);
 for(const d of catalog){assert.ok(branches.includes(d.slug+'.md'));const text=await read('docs/branches/'+d.slug+'.md');assert.ok(text.includes(canonical+'/templates/'+d.slug+'/'));assert.ok(!text.includes(retired));}
});
test('integration keeps root and gallery separate, 24 registry assets and both new category sections',async()=>{
 const root=await read('dist/index.html'),gallery=await read('dist/gallery/index.html');
 assert.equal((root.match(/class="registry-card"/g)||[]).length,24);assert.equal(registry.length,24);
 assert.equal((gallery.match(/class="template-card"/g)||[]).length,25);
 assert.match(await read('dist/templates/balerion/index.html'),/id="a-workbench"/);
 assert.match(await read('dist/templates/dreamfyre/index.html'),/id="a-casebook"/);
 const config=JSON.parse(await read('vercel.json'));assert.equal(config.git.deploymentEnabled['feat/studio-integration'],false);
 for(const d of catalog)assert.equal(config.git.deploymentEnabled[d.slug],false);
});
