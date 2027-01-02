'use strict';
const seed=window.OG_SEED,C=window.TG6;
const sub=document.querySelector('#subFilter'),brand=document.querySelector('#brandFilter'),budget=document.querySelector('#budgetFilter'),sort=document.querySelector('#sortFilter');
function options(node,values,label){if(!node)return;const old=node.value;node.replaceChildren();for(const v of ['',...values]){const o=document.createElement('option');o.value=v;o.textContent=v||label;node.append(o)}node.value=values.includes(old)?old:'';}
function countClick(id){try{const m=new Map(JSON.parse(sessionStorage.getItem('og-clicks')||'[]'));m.set(id,(m.get(id)||0)+1);sessionStorage.setItem('og-clicks',JSON.stringify([...m]))}catch{}}
const filters=document.querySelector('.filters'),movieFilters=document.querySelector('.movie-filters'),products=document.querySelector('#products'),search=document.querySelector('#search');
const status=document.querySelector('#resultCount'),error=document.querySelector('#catalogError');
let gear=[],settings=seed.settings,current='All gear',movie='All movies',filmType='';
const collectionTitle=document.querySelector('#collectionTitle');
const filmTypeFilters=document.querySelector('.film-type-filters');
const defaultCategories=['Diecast & collectibles','Vintage apparel','Garage & decor','CB radios & gear','Movie night','Model kits'];
const defaultMovies=['Smokey and the Bandit','Convoy','The Dukes of Hazzard','Classic road culture'];
function asset(path){return location.protocol==='file:'&&path.startsWith('/assets/')?path.slice(1):path}
function amazonLink(item){
 if(item.affiliateUrl)return item.affiliateUrl;
 const url=new URL('https://www.amazon.com/s');
 url.searchParams.set('k',item.query||item.name);
 if(settings.trackingId)url.searchParams.set('tag',settings.trackingId);
 return url.href;
}
function applyCatalog(data){
 if(collectionTitle){
  settings=data.settings;
  C.applyTaxonomy(settings.taxonomy);
  gear=data.products.filter(p=>p.enabled!==false);
  renderCollectionPage();
  return;
 }
 if(C){const film=new URLSearchParams(location.search).get('film');if(film)movie=film;}settings=data.settings;C?.applyTaxonomy(settings.taxonomy);gear=data.products.filter(p=>p.enabled!==false);
 document.querySelector('.hero-photo').style.backgroundImage='url("'+asset(settings.hero)+'")';
 for(const name of ['bandit','convoy','dukes'])document.querySelector('#'+name+'Image').src=asset(settings[name]);
 const socials=document.querySelector('#socials');socials.replaceChildren();
 for(const [key,name] of [['youtube','YouTube'],['facebook','Facebook']]){
  if(settings[key]){const link=document.createElement('a');link.href=settings[key];link.target='_blank';link.rel='noopener noreferrer';link.textContent=name+' ↗';socials.append(link)}
 }
 socials.hidden=!socials.children.length;
 render();
}
function reset(){filmType='';movie='All movies';current='All gear';search.value='';for(const n of [sub,brand,budget,sort])if(n)n.value=n===sort?'default':'';render()}
function selectCategory(category){filmType='';current=category;if(sub)sub.value='';render()}
function selectMovie(collection){movie=collection;filmType='';current='All gear';for(const n of [sub,brand,budget])if(n)n.value='';render()}
function renderFilters(target,choices,active,select){
 target.replaceChildren();
 for(const c of choices){const b=document.createElement('button');b.type='button';b.className='filter'+(c===active?' active':'');b.textContent=c;b.setAttribute('aria-pressed',String(c===active));b.addEventListener('click',()=>select(c));target.append(b)}
}
function render(){
 const categories=['All gear',...new Set([...(C?C.CATEGORY_ORDER:defaultCategories),...gear.map(g=>g.category)])];
 const movies=['All movies',...new Set([...defaultMovies,...gear.map(g=>g.movie||'Classic road culture')])];
 renderFilters(filters,categories,current,selectCategory);renderFilters(movieFilters,movies,movie,selectMovie);
 if(filmTypeFilters&&C){
  filmTypeFilters.replaceChildren();
  const types=C.filmTypes(movie);
  filmTypeFilters.hidden=!types.length;
  for(const type of types){
   const link=document.createElement('a');
   link.className='filter';link.href=collectionHref(movie,type);link.textContent=type;
   filmTypeFilters.append(link);
  }
 }
 const term=search.value.trim().toLowerCase();
 let list=gear.filter(g=>(current==='All gear'||current===g.category)&&(movie==='All movies'||movie===(g.movie||'Classic road culture'))&& (C||[g.name,g.category,g.movie,g.description,g.query].join(' ').toLowerCase().includes(term)));
 if(C){if(filmType)list=list.filter(g=>C.filmType(g)===filmType);const scope=gear.filter(g=>(movie==='All movies'||g.movie===movie)&&(current==='All gear'||g.category===current)&&(!filmType||C.filmType(g)===filmType));options(sub,[...new Set([...(filmType?[]:(C.TAXONOMY[current]||[])),...scope.map(C.inferSub)])],'All subcategories');options(brand,[...new Set(scope.map(C.brandOf).filter(Boolean))],'All brands');list=C.filterProducts(list,{subcategory:sub?.value,brand:brand?.value,budget:budget?.value,sort:sort?.value,q:search.value});}
 if(C){const area=document.querySelector('#featuredArea'),grid=document.querySelector('#featuredGrid');const picks=gear.filter(p=>p.featured).slice(0,6);area.hidden=!picks.length||current!=='All gear'||movie!=='All movies'||!!term||!!sub.value||!!brand.value||!!budget.value;grid.replaceChildren();for(const p of picks){const a=document.createElement('a');a.className='related-card';a.href='product.html?id='+encodeURIComponent(p.id);const img=document.createElement('img');img.src=asset(p.image);img.alt=p.alt||p.name;const title=document.createElement('strong');title.textContent=C.shortTitle(p);a.append(img,title);grid.append(a)}}
 products.replaceChildren();status.textContent=list.length+' '+(list.length===1?'item':'items')+(movie==='All movies'?'':' · '+movie);
 document.querySelector('#clearFilters').hidden=current==='All gear'&&movie==='All movies'&&!term&&!sub?.value&&!brand?.value&&!budget?.value&&(!sort||sort.value==='default');
 if(!list.length){const empty=document.createElement('div');empty.className='empty';empty.textContent='No matching gear. Choose another film or category, or clear your filters.';products.append(empty);return}
 if(C && !term && !sub?.value && !brand?.value && !budget?.value && (!sort?.value || sort.value==='default')){
  renderCollectionTiles(list);
  return;
 }
 renderProductCards(list);
}
function renderProductCards(list,fromCollection=''){
 for(const g of list){
  const el=document.createElement('article');el.className='product';
  const photo=document.createElement('a');photo.className='product-image';photo.href='product.html?id='+encodeURIComponent(g.id)+fromCollection;photo.setAttribute('aria-label','View details: '+g.name);
  const img=document.createElement('img');img.src=asset(g.image);img.alt=g.alt||g.name;img.loading='lazy';photo.append(img);
  const tag=document.createElement('div');tag.className='tag';tag.textContent=g.category;photo.append(tag);
  const info=document.createElement('div');info.className='product-info';
  const film=document.createElement('div');film.className='product-movie';film.textContent=g.movie||'Classic road culture';
  const h=document.createElement('h3'),title=document.createElement('a');title.href=photo.href;title.textContent=C?C.shortTitle(g):g.name;h.append(title);
  const p=document.createElement('p');p.textContent=g.description;
  const a=document.createElement('a');a.className='product-link';a.href=amazonLink(g);a.target='_blank';a.rel='noopener noreferrer sponsored';a.textContent=C?C.actionLabel(g):(g.affiliateUrl?'Check price on Amazon':'Explore on Amazon');a.addEventListener('click',()=>countClick(g.id));
  const icon=document.createElement('span');icon.textContent='↗';icon.setAttribute('aria-hidden','true');a.append(icon);
  const details=document.createElement('a');details.href=photo.href;details.className='details-link';details.textContent='View product details →';info.append(film,h,p,details,a);if(C&&g.featured){const badge=document.createElement('small');badge.textContent='FEATURED PICK';badge.className='product-movie';info.append(badge)}el.append(photo,info);products.append(el);
 }
}
function groupName(product,film){
 return C.collectionGroup(product,film);
}
function collectionHref(film,group){
 const query=new URLSearchParams({group});
 if(film && film!=='All movies')query.set('film',film);
 return 'collection.html?'+query;
}
function renderCollectionTiles(list){
 const film=movie==='All movies'?'':movie;
 const groups=new Map();
 for(const item of list){
  const name=groupName(item,film);
  if(!groups.has(name))groups.set(name,[]);
  groups.get(name).push(item);
 }
 status.textContent=groups.size+(groups.size===1?' collection':' collections')+(film?' · '+film:'');
 for(const [name,items] of groups){
  const link=document.createElement('a');
  link.className='collection-tile';
  link.href=collectionHref(film,name);
  const image=document.createElement('img');
  image.src=asset(C.collectionCover(settings,film,name));image.alt='';image.loading='lazy';
  const body=document.createElement('div');body.className='collection-caption';
  const h=document.createElement('h3');h.textContent=name;
  const count=document.createElement('span');count.textContent=items.length+(items.length===1?' product':' products');
  const arrow=document.createElement('b');arrow.textContent='→';arrow.setAttribute('aria-hidden','true');
  body.append(h,count,arrow);link.append(image,body);products.append(link);
 }
}
function renderCollectionPage(){
 const query=new URLSearchParams(location.search);
 const film=query.get('film')||'',group=query.get('group')||'';
 collectionTitle.textContent=group||'Shop collections';document.title=collectionTitle.textContent+' | CB Rewind';
 const back=document.querySelector('#collectionBack');
 back.href='index.html'+(film?'?film='+encodeURIComponent(film):'')+'#shop';
 back.textContent=film?'← '+film+' collections':'← All collections';
 const items=gear.filter(p=>(!film||(p.movie||'Classic road culture')===film)&&groupName(p,film)===group);
 const list=C.filterProducts(items,{q:search.value,sort:sort.value});
 products.replaceChildren();
 status.textContent=list.length+(list.length===1?' product':' products')+(film?' · '+film:'');
 if(!list.length){
  const empty=document.createElement('p');empty.className='empty';
  empty.textContent=items.length?'No products match your search.':'No products are listed in this collection yet.';
  products.append(empty);return;
 }
 const context=new URLSearchParams({group});if(film)context.set('film',film);
 renderProductCards(list,'&'+context);
}
if(collectionTitle){
 search.addEventListener('input',renderCollectionPage);sort.addEventListener('change',renderCollectionPage);
}else{
search.addEventListener('input',render);for(const n of [sub,brand,budget,sort])n?.addEventListener('change',render);
document.querySelector('#clearFilters').addEventListener('click',reset);
document.querySelectorAll('[data-reset]').forEach(a=>a.addEventListener('click',reset));
document.querySelectorAll('[data-category]').forEach(a=>a.addEventListener('click',()=>{movie='All movies';search.value='';selectCategory(a.dataset.category)}));
document.querySelectorAll('[data-movie]').forEach(a=>a.addEventListener('click',()=>{current='All gear';search.value='';selectMovie(a.dataset.movie)}));
const menu=document.querySelector('#menuBtn'),links=document.querySelector('#navlinks');
menu.addEventListener('click',()=>{const open=links.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');menu.textContent=open?'×':'☰'});
links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');menu.textContent='☰'}));
document.querySelector('#year').textContent=new Date().getFullYear();
}
(async()=>{
 if(location.protocol==='file:'||window.OG_OFFLINE){applyCatalog(seed);return}
 // Provide visible starter content while the live API loads; never treat fallback as saved data.
 status.textContent='Loading gear…';
 try{const r=await fetch('/api/catalog',{cache:'no-store'});if(!r.ok)throw Error('Catalog unavailable');applyCatalog(await r.json());}
 catch(e){applyCatalog(seed);error.hidden=false;error.textContent='The live catalog is temporarily unavailable. The starter collection is shown below; current saved products may differ.'}
})();
