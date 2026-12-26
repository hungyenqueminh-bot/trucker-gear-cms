import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {catalogHandler,uploadHandler,imageHandler,validateCatalog} from '../netlify/lib/core.mjs';
import seed from '../netlify/lib/seed.mjs';

class MemoryStore{
 data=new Map();n=0;
 async getWithMetadata(key){const entry=this.data.get(key);return entry?{data:structuredClone(entry.value),etag:entry.etag}:null}
 async getMetadata(key){const entry=this.data.get(key);return entry?{etag:entry.etag,metadata:{}}:null}
 async setJSON(key,value,conditions){return this.set(key,value,conditions)}
 async set(key,value,conditions={}){const old=this.data.get(key);if(conditions.onlyIfNew&&old||conditions.onlyIfMatch&&old?.etag!==conditions.onlyIfMatch)return{modified:false};const etag='"'+String(++this.n)+'"';this.data.set(key,{etag,value:structuredClone(value)});return{modified:true,etag}}
 async get(key){return this.data.get(key)?.value??null}
}
const pwd='TestOnly-strong-passphrase-1234';
const auth={'Authorization':'Bearer '+pwd};
const make=(path,method='GET',headers={},body)=>new Request('https://example.netlify.app'+path,{method,headers,body});
const get=(store,admin=false,password=pwd)=>catalogHandler(make('/api/catalog'+(admin?'?admin=1':''),'GET',admin?auth:{}),store,password);
const put=(store,revision,catalog,headers=auth)=>catalogHandler(make('/api/catalog','PUT',{'Content-Type':'application/json',...headers},JSON.stringify({revision,catalog})),store,pwd);

test('seed public, admin protected, configuration required',async()=>{
 const store=new MemoryStore();let r=await get(store);assert.equal(r.status,200);assert.equal((await r.json()).products.length,6);
 r=await catalogHandler(make('/api/catalog?admin=1'),store,pwd);assert.equal(r.status,401);
 r=await get(store,true,'');assert.equal(r.status,503);
 r=await get(store,true);assert.equal(r.status,200);assert.equal((await r.json()).revision,'seed');
 r=await put(store,'seed',seed,{});assert.equal(r.status,401);
});
test('uploaded real image; add, modify link, hide, reorder, delete and persistent settings',async()=>{
 const store=new MemoryStore();
 const bytes=await readFile(new URL('../public/assets/gear-1.webp',import.meta.url));
 let r=await uploadHandler(make('/api/upload','POST',{'Content-Type':'image/webp'},bytes),store,pwd);assert.equal(r.status,401);
 r=await uploadHandler(make('/api/upload','POST',{'Content-Type':'image/webp',...auth},bytes),store,pwd);assert.equal(r.status,201);
 const {image}=await r.json();assert.match(image,/^\/api\/image\/[a-f0-9]{64}\.webp$/);
 r=await imageHandler(make(image),store,image.split('/').pop());assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert.deepEqual(Buffer.from(await r.arrayBuffer()),bytes);
 let snap=await (await get(store,true)).json();snap.catalog.products.unshift({id:'additional-1',name:'Work light',category:'Accessories',description:'Portable lamp for work.',query:'work light',affiliateUrl:'https://amzn.to/example',image,alt:'Work light',enabled:true});
 snap.catalog.settings.trackingId='example-20';snap.catalog.settings.hero=image;snap.catalog.settings.youtube='https://www.youtube.com/@trucker';
 r=await put(store,snap.revision,snap.catalog);assert.equal(r.status,200);let next=await r.json();
 assert.equal((await (await get(store)).json()).products.length,7);assert.equal(next.catalog.products[0].affiliateUrl,'https://amzn.to/example');
 r=await put(store,'seed',snap.catalog);assert.equal(r.status,409);
 next.catalog.products[0].name='Updated work light';next.catalog.products[0].affiliateUrl='https://www.amazon.com/dp/B000000000?tag=example-20';
 next.catalog.products[0].enabled=false;
 r=await put(store,next.revision,next.catalog);assert.equal(r.status,200);next=await r.json();
 const live=await (await get(store)).json();assert.equal(live.products.length,6);assert.equal(live.settings.hero,image);
 assert.equal(next.catalog.products[0].name,'Updated work light');
 next.catalog.products=next.catalog.products.filter(x=>x.id!=='additional-1');next.catalog.products.reverse();
 r=await put(store,next.revision,next.catalog);assert.equal(r.status,200);
 const final=await(await get(store)).json();assert.equal(final.products.length,6);assert.equal(final.products[0].id,'gear-6');assert.equal(final.settings.trackingId,'example-20');
});
test('reject unsafe data and invalid image types, allow an empty catalog',async()=>{
 const store=new MemoryStore();
 let next=structuredClone(seed);next.products[0].affiliateUrl='javascript:alert(1)';let r=await put(store,'seed',next);assert.equal(r.status,400);
 next=structuredClone(seed);next.products[0].image='/api/image/'+'a'.repeat(64)+'.jpg';r=await put(store,'seed',next);assert.equal(r.status,400);
 r=await uploadHandler(make('/api/upload','POST',{'Content-Type':'image/svg+xml',...auth},'<svg/>'),store,pwd);assert.equal(r.status,415);
 r=await uploadHandler(make('/api/upload','POST',{'Content-Type':'image/png',...auth},new Uint8Array(2*1024*1024+1)),store,pwd);assert.equal(r.status,413);
 r=await imageHandler(make('/api/image/foo.svg'),store,'foo.svg');assert.equal(r.status,404);
 const empty=structuredClone(seed);empty.products=[];r=await put(store,'seed',empty);assert.equal(r.status,200);assert.equal((await(await get(store)).json()).products.length,0);
});
