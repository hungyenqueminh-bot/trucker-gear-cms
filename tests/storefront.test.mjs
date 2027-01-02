import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import seed from '../netlify/lib/seed.mjs';
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.style={};this.attrs={};this.value='';this.dataset={};this.textContent='';this.className='';this.classList={toggle:(n)=>this.className.includes(n)?(this.className=this.className.replace(n,''),false):(this.className+=' '+n,true),remove:(n)=>{this.className=this.className.replace(n,'')}}}
 append(...xs){this.children.push(...xs)}
 replaceChildren(...xs){this.children=xs}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,f){this[k]=f}
 querySelectorAll(){return [new Element('a')]}
}
const source=await readFile(new URL('../public/assets/storefront.js',import.meta.url),'utf8');
function setup(fetcher){
 const ids=Object.fromEntries(['.filters','.movie-filters','#products','#search','#resultCount','#catalogError','.hero-photo','#banditImage','#convoyImage','#dukesImage','#socials','#menuBtn','#navlinks','#year','#clearFilters'].map(id=>[id,new Element('div')]));
 const shortcut=new Element('a');shortcut.dataset.movie='Convoy';
 const document={querySelector:s=>ids[s],querySelectorAll:s=>s==='[data-movie]'?[shortcut]:[],createElement:t=>new Element(t)};
 const ctx=vm.createContext({document,URL,Date,console,window:{OG_SEED:seed},location:{protocol:'https:'},fetch:fetcher});
 vm.runInContext(source,ctx);
 return {ids,shortcut};
}
test('storefront live products, affiliate links, movie/category filters, search and reset',async()=>{
 const data=structuredClone(seed);data.settings.trackingId='example-20';data.settings.youtube='https://www.youtube.com/@example';data.products[0].affiliateUrl='https://amzn.to/example';data.products[8].enabled=false;
 const {ids,shortcut}=setup(async()=>({ok:true,json:async()=>data}));
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(ids['#products'].children.length,8);
 assert.equal(ids['#products'].children[0].children[0].href,'product.html?id=gear-1');
 assert.equal(ids['#products'].children[0].children[1].children[1].children[0].href,'product.html?id=gear-1');
 assert.equal(ids['#products'].children[0].children[1].children[4].href,'https://amzn.to/example');
 assert.match(ids['#products'].children[1].children[1].children[4].href,/tag=example-20/);
 assert.equal(ids['#socials'].children[0].href,data.settings.youtube);
 shortcut.click();assert.equal(ids['#products'].children.length,2);
 ids['.filters'].children.find(x=>x.textContent==='Diecast & collectibles').click();assert.equal(ids['#products'].children.length,1);
 ids['#clearFilters'].click();assert.equal(ids['#products'].children.length,8);
 ids['#search'].value='CB radio';ids['#search'].input();assert.equal(ids['#products'].children.length,1);
 ids['#menuBtn'].click();assert.equal(ids['#menuBtn'].attrs['aria-expanded'],'true');
});
test('unavailable API displays clearly labeled starter collection',async()=>{
 const {ids}=setup(async()=>({ok:false}));
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(ids['#products'].children.length,9);
 assert.match(ids['#catalogError'].textContent,/temporarily unavailable/);
});
