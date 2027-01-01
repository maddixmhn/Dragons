import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {catalog} from '../src/catalog.mjs';

export const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');

// Only absence of the selector means the main gallery build. If present, it
// must name an actual catalog category; an empty or malformed selection fails.
export function parseCategorySelection(raw){
 const slug=raw.trim();
 assert.ok(catalog.some(d=>d.slug===slug),'Unknown or empty .dragon category selector');
 return slug;
}
export async function selectedCategory(){
 let contents;
 try{contents=await read('.dragon');}
 catch(error){if(error.code==='ENOENT')return null;throw error;}
 return parseCategorySelection(contents);
}
export async function expectedRoot(selected,registryHome){
 return selected===null ? registryHome : read('dist/templates/'+selected+'/index.html');
}
