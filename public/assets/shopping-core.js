(function(root){
'use strict';
const TAXONOMY={'Diecast & collectibles':['Diecast Cars','Diecast Trucks','Figures & Memorabilia'],'Vintage apparel':['T-Shirts','Hoodies','Hats'],'Garage & decor':['Metal Signs','Posters','Garage Accessories'],'CB radios & gear':['CB Radios','Antennas','Accessories'],'Movie night':['Movies & Box Sets','Books'],'Model kits':['Car Kits','Truck Kits','Tools']};
const CATEGORY_ORDER=Object.keys(TAXONOMY);
function applyTaxonomy(t){if(!t)return;for(const k of Object.keys(TAXONOMY))delete TAXONOMY[k];for(const [k,v] of Object.entries(t))Object.defineProperty(TAXONOMY,k,{value:v,writable:true,enumerable:true,configurable:true});CATEGORY_ORDER.splice(0,CATEGORY_ORDER.length,...Object.keys(TAXONOMY));}
const priceOf=p=>p.price!==null&&p.price!==undefined&&String(p.price).trim()!==''&&Number.isFinite(Number(p.price))&&Number(p.price)>=0?Number(p.price):null;
const brandOf=p=>String(p.brand||'').trim();
const normalize=s=>String(s??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const categoryOf=p=>CATEGORY_ORDER.find(c=>normalize(c)===normalize(p.category))||String(p.category||'Other').trim();
function inferSub(p){
 if(p.subcategory?.trim())return p.subcategory.trim();
 const t=normalize([p.name,p.query,p.description].join(' ')), c=categoryOf(p);
 const rules={'Diecast & collectibles':[[/truck|mack|kenworth/,'Diecast Trucks'],[/car|charger|trans am/,'Diecast Cars']],'Vintage apparel':[[/hoodie/,'Hoodies'],[/hat|cap/,'Hats'],[/shirt/,'T-Shirts']],'Garage & decor':[[/sign/,'Metal Signs'],[/poster/,'Posters']],'CB radios & gear':[[/antenna/,'Antennas'],[/radio/,'CB Radios']],'Movie night':[[/book/,'Books'],[/dvd|blu-ray|movie/,'Movies & Box Sets']],'Model kits':[[/truck/,'Truck Kits'],[/car/,'Car Kits']]};
 return (rules[c]||[]).find(([r])=>r.test(t))?.[1]||'Other';
}
const FILM_TYPES={
 'Smokey and the Bandit':['Diecast Cars & Trucks','Movies & Box Sets','Apparel'],
 'The Dukes of Hazzard':['General Lee Models','TV Seasons & Box Sets','Apparel'],
 'Convoy':['Rubber Duck Hood Ornaments','Blu-ray & 4K','Apparel']
};
function filmTypes(movie){return FILM_TYPES[movie]||[]}
function filmType(p){
 const types=filmTypes(p.movie), explicit=types.find(t=>normalize(t)===normalize(p.subcategory));
 if(explicit)return explicit;
 const c=normalize(p.category), t=normalize([p.name,p.query,p.subcategory].join(' '));
 if(types.includes('Apparel')&&['vintage apparel','apparel'].includes(c))return 'Apparel';
 if(p.movie==='Smokey and the Bandit'){
  if(c==='diecast & collectibles'&&/diecast|scale model|miniature/.test(t))return types[0];
  if(c==='movie night'&&/dvd|blu-ray|4k|box set|movie collection/.test(t))return types[1];
 }
 if(p.movie==='The Dukes of Hazzard'){
  if(/general lee/.test(t)&&/diecast|model|kit|scale/.test(t))return types[0];
  if(c==='movie night'&&/dvd|blu-ray|season|series|box set/.test(t))return types[1];
 }
 if(p.movie==='Convoy'){
  if(/duck/.test(t)&&/hood ornament/.test(t))return types[0];
  if(c==='movie night'&&/blu-ray|4k|uhd/.test(t))return types[1];
 }
 return '';
}
function asinFrom(url){
 try{const u=new URL(url);if(!['amazon.com','www.amazon.com','m.amazon.com'].includes(u.hostname.toLowerCase())||u.protocol!=='https:')return '';
 return (u.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([a-z0-9]{10})(?:\/|$)/i)?.[1]||'').toUpperCase()}catch{return ''}
}
function affiliate(p,settings={}){
 if(p.affiliateUrl){try{const u=new URL(p.affiliateUrl);if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port)return u.href}catch{}}
 const u=new URL('https://www.amazon.com/s');u.searchParams.set('k',p.query||p.name);if(settings.trackingId)u.searchParams.set('tag',settings.trackingId);return u.href
}
const isDirect=p=>Boolean(asinFrom(p.affiliateUrl)||(/^https:\/\/(amzn\.to|a\.co)\//i.test(p.affiliateUrl||'')));
function externalProduct(p){
 if(!p.affiliateUrl)return false;
 try{return !['amazon.com','www.amazon.com','amzn.to','a.co'].includes(new URL(p.affiliateUrl).hostname)}catch{return false}
}
const actionLabel=p=>p.affiliateLabel?.trim()||(externalProduct(p)?'Visit website':p.affiliateUrl?'Check price on Amazon':'Find on Amazon');
const shortTitle=p=>p.shortTitle?.trim()||p.name;
const textLines=s=>Array.isArray(s)?s.filter(Boolean).map(String):String(s||'').split(/\r?\n/).map(x=>x.replace(/^\s*[-•]\s*/,'').trim()).filter(Boolean);
function specRows(p){
 if(Array.isArray(p.specs))return p.specs.filter(x=>Array.isArray(x)&&x.length===2);
 const rows=[];for(const line of textLines(p.specs)){const i=line.indexOf(':');if(i>0&&line.slice(i+1).trim())rows.push([line.slice(0,i).trim(),line.slice(i+1).trim()])}
 return rows
}
function sortProducts(items,sort){
 const list=[...items];
 if(sort==='low'||sort==='high')list.sort((a,b)=>priceOf(a)===null?(priceOf(b)===null?0:1):priceOf(b)===null?-1:(priceOf(a)-priceOf(b))*(sort==='low'?1:-1));
 else if(sort==='az')list.sort((a,b)=>shortTitle(a).localeCompare(shortTitle(b),'en'));
 else if(sort==='newest')list.sort((a,b)=>(Date.parse(b.createdAt)||0)-(Date.parse(a.createdAt)||0));
 else if(sort==='featured')list.sort((a,b)=>Number(!!b.featured)-Number(!!a.featured));
 return list;
}
function matches(p,q){
 const hay=normalize([p.name,p.movie,p.brand,p.shortTitle,categoryOf(p),inferSub(p),p.description,p.details,p.query,p.id,p.keyFeatures,p.compatibility,p.bestFor,p.specs,asinFrom(p.affiliateUrl)].flat(Infinity).join(' '));
 return normalize(q).split(/\s+/).filter(Boolean).every(x=>hay.includes(x));
}
function filterProducts(items,opt={},fav=new Set()){
 return sortProducts(items.filter(p=>p.enabled!==false&&(!opt.category||opt.category==='All gear'||categoryOf(p)===opt.category)&&(!opt.subcategory||inferSub(p)===opt.subcategory)&&(!opt.saved||fav.has(p.id))&&(!opt.brand||brandOf(p)===opt.brand)&&(!opt.budget||(priceOf(p)!==null&&priceOf(p)>=Number(opt.budget.split(':')[0])&&priceOf(p)<Number(opt.budget.split(':')[1])))&&matches(p,opt.q)),opt.sort)
}
function routes(hash){
 const raw=String(hash||'').replace(/^#/,'');const [page,query='']=raw.split('?');const p=new URLSearchParams(query);return {page:['gear','product','article','compare'].includes(page)?page:'home',id:p.get('id')||'',category:p.get('category')||'',subcategory:p.get('subcategory')||'',q:p.get('q')||'',sort:['featured','newest','az','default','low','high','popular'].includes(p.get('sort'))?p.get('sort'):'default',brand:p.get('brand')||'',budget:p.get('budget')||'',saved:p.get('saved')==='1'}
}
function hashFor(o){const p=new URLSearchParams();for(const k of ['id','category','subcategory','q','sort','brand','budget'])if(o[k]&&!(k==='sort'&&o[k]==='default'))p.set(k,o[k]);if(o.saved)p.set('saved','1');return '#'+(o.page||'home')+(p.size?'?'+p.toString():'')}
function related(p,items){return items.filter(x=>x.enabled!==false&&x.id!==p.id).sort((a,b)=>{const score=x=>categoryOf(x)===categoryOf(p)?(inferSub(x)===inferSub(p)?2:1):0;return score(b)-score(a)}).filter(x=>categoryOf(x)===categoryOf(p)).slice(0,4)}
function collectionGroup(p,film){return (film && filmType(p)) || categoryOf(p)}
const coverDefaults=new Map([
 ['Diecast & collectibles',1],['Diecast Cars & Trucks',1],['General Lee Models',3],
 ['Apparel',4],['Vintage apparel',4],['Garage & decor',5],['CB radios & gear',6],
 ['Movie night',7],['Movies & Box Sets',7],['TV Seasons & Box Sets',7],['Blu-ray & 4K',7],['Model kits',9]
]);
function collectionCover(settings,film,group){
 const covers=settings.collectionCovers||[];
 const exact=covers.find(c=>c.film===film&&c.group===group);
 if(exact)return exact.image;
 const number=coverDefaults.get(group);
 return number?'/assets/gear-'+number+'.webp':settings.hero;
}
const api={collectionCover,collectionGroup,externalProduct,filmTypes,filmType,applyTaxonomy,priceOf,brandOf,TAXONOMY,CATEGORY_ORDER,categoryOf,inferSub,asinFrom,affiliate,isDirect,actionLabel,shortTitle,textLines,specRows,sortProducts,matches,filterProducts,routes,hashFor,related};
root.TG6=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window)
