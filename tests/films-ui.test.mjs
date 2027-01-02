import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import seed from '../netlify/lib/film-seed.mjs';
class Element{
 constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.textContent='';this.hidden=false}
 append(...x){this.children.push(...x)}
 replaceChildren(...x){this.children=x}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,f){this[k]=f}
}
async function run(view,data){
 const ids=view==='home'?['rigFilters','typeFilters','rigArticleGrid','rigArticleStatus']:['articleView','articleStatus','storyCrumb','storyBrand','storyTitle','storyExcerpt','storyTime','storyImage','storyImageNote','storyBody','storySources','storySourceList','storyAffiliate','storyDisclosure','storyRelatedGrid','storyRelatedSection'];
 const els=Object.fromEntries(ids.map(id=>[id,new Element('div')]));
 const d={getElementById:id=>els[id]||null,createElement:t=>new Element(t),querySelector:()=>null,title:''};
 const ctx=vm.createContext({document:d,URL,URLSearchParams,location:{protocol:'https:',search:'?id=film-smokey'},window:{},fetch:async()=>({ok:true,json:async()=>data})});
 vm.runInContext(await readFile(new URL('../public/assets/films.js',import.meta.url),'utf8'),ctx);await new Promise(r=>setImmediate(r));return els;
}
test('journal filters articles by brand, renders clickable cards and ignores drafts',async()=>{
 const data=structuredClone(seed);data.push({...data[0],id:'draft',enabled:false});
 const els=await run('home',{articles:data});
 assert.equal(els.rigArticleGrid.children.length,9);
 assert.equal(els.rigArticleGrid.children[0].href,'article.html?id=film-smokey');
 els.rigFilters.children.find(x=>x.textContent==='Convoy').click();
 assert.equal(els.rigArticleGrid.children.length,3);assert.match(els.rigArticleGrid.children[0].href,/film-convoy/);
});
test('article shows headings, paragraphs, bullets, sources, image, affiliate disclosure, related stories',async()=>{
 const a={...seed[0],body:'## A heading\nA paragraph with <b>raw text</b>.\n\n- One\n- Two\n\n### Small heading',affiliateUrl:'https://amzn.to/example'};
 const els=await run('article',{article:a,related:seed.slice(1,3)});
 assert.equal(els.articleView.hidden,false);assert.equal(els.storyTitle.textContent,a.title);
 assert.equal(els.storyImage.src,a.image);
 assert.deepEqual(els.storyBody.children.map(x=>x.tag),['h2','p','ul','h3']);
 assert.equal(els.storyBody.children[1].textContent,'A paragraph with <b>raw text</b>.');
 assert.equal(els.storySourceList.children.length,1);
 assert.equal(els.storyAffiliate.href,a.affiliateUrl);assert.equal(els.storyDisclosure.hidden,false);
 assert.equal(els.storyRelatedGrid.children.length,2);
});

test('movie cards link to articles; type filters work',async()=>{
 const html=await readFile(new URL('../public/index.html',import.meta.url),'utf8');
 for(const id of ['film-smokey','film-convoy','film-dukes'])assert.ok(html.includes('href="article.html?id='+id+'&amp;film='));
 const els=await run('home',{articles:seed});els.rigFilters.children.find(x=>x.textContent==='Convoy').click();els.typeFilters.children.find(x=>x.textContent==='Vehicles').click();assert.equal(els.rigArticleGrid.children.length,1);assert.match(els.rigArticleGrid.children[0].href,/vehicle-convoy/);
});
