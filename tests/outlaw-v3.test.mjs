import test from 'node:test';
import assert from 'node:assert/strict';
import seed from '../netlify/lib/seed.mjs';
import {validateCatalog} from '../netlify/lib/core.mjs';
import {buildPlan,HEADERS} from '../public/admin/bulk-core.js';
import '../public/assets/shopping-core.js';
test('Outlaw V3 retains film settings and product movie while adding taxonomy and price',()=>{
 const old=structuredClone(seed);old.settings.taxonomy={'Diecast & collectibles':['Diecast Cars']};old.products[0].price=25;old.products[0].featured=true;
 const saved=validateCatalog(old);assert.equal(saved.settings.bandit,seed.settings.bandit);assert.equal(saved.settings.convoy,seed.settings.convoy);assert.equal(saved.settings.dukes,seed.settings.dukes);assert.equal(saved.products[0].movie,seed.products[0].movie);assert.equal(saved.products[0].price,25);assert.equal(saved.products[0].featured,true);assert.deepEqual(saved.settings.taxonomy,old.settings.taxonomy);
});
test('Bulk update without movie preserves the existing film collection',()=>{
 const old=seed.products[0];const d={...Object.fromEntries(HEADERS.map(h=>[h,''])),sku:old.id,name:old.name,category:old.category,description:old.description,enabled:'TRUE'};
 const [plan]=buildPlan([{number:2,data:d,issues:[]}],new Map(),seed.products,{update:true});assert.equal(plan.status,'ready');assert.equal(plan.item.movie,old.movie);
});
test('Price sorting keeps unpriced items last and supports film taxonomy',()=>{
 const C=globalThis.TG6;const list=[{id:'a',price:20},{id:'b'},{id:'c',price:5}];assert.deepEqual(C.sortProducts(list,'low').map(p=>p.id),['c','a','b']);assert.deepEqual(C.sortProducts(list,'high').map(p=>p.id),['a','c','b']);assert.ok(C.TAXONOMY['Vintage apparel'].includes('Hats'));
});
