import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import '../public/assets/shopping-core.js';
const C=globalThis.TG6;
test('nine film-specific product groups and legacy matching',()=>{
 const cases=[['Smokey and the Bandit','Diecast & collectibles','Trans Am diecast','Diecast Cars & Trucks'],['Smokey and the Bandit','Movie night','Smokey Blu-ray','Movies & Box Sets'],['The Dukes of Hazzard','Diecast & collectibles','General Lee diecast','General Lee Models'],['The Dukes of Hazzard','Movie night','Complete series DVD','TV Seasons & Box Sets'],['Convoy','Garage & decor','Angry Duck hood ornament','Rubber Duck Hood Ornaments'],['Convoy','Movie night','Convoy 4K UHD','Blu-ray & 4K']];
 for(const [movie,category,name,type] of cases){assert.ok(C.filmTypes(movie).includes(type));assert.equal(C.filmType({movie,category,name}),type);assert.equal(C.filmType({movie,subcategory:type}),type)}
 assert.equal(C.filmType({movie:'Convoy',name:'Classic CB radio',category:'CB radios & gear'}),'');
 assert.equal(C.filmType({movie:'The Dukes of Hazzard',name:'Generic Dodge Charger diecast',category:'Diecast & collectibles'}),'');
});
test('shop first, new branding and old storage namespace retained',()=>{
 const html=readFileSync('public/index.html','utf8');assert.ok(html.indexOf('id="shop"')<html.indexOf('class="hero"'));assert.match(html,/CB<span> REWIND/);assert.match(html,/film-type-filters/);
 for(const f of ['catalog','articles','upload','image','video','video-upload','admin-session'])assert.match(readFileSync('netlify/functions/'+f+'.mjs','utf8'),/outlaw-gear-content-v1/);
});

test('Apparel appears for all three films and matches existing apparel without changing other groups',()=>{
 for(const movie of ['Smokey and the Bandit','The Dukes of Hazzard','Convoy']){
  assert.equal(C.filmTypes(movie).length,3);
  assert.equal(C.filmTypes(movie)[2],'Apparel');
  for(const subcategory of ['T-Shirts','Hoodies','Hats','Apparel'])assert.equal(C.filmType({movie,category:'Vintage apparel',subcategory,name:'Film merchandise'}),'Apparel');
  assert.equal(C.filmType({movie,category:'Garage & decor',name:'Poster'}),'');
 }
 assert.equal(C.filmType({movie:'The Dukes of Hazzard',category:'Vintage apparel',name:'General Lee model graphic T-shirt'}),'Apparel');
 assert.equal(C.filmType({movie:'Convoy',category:'Vintage apparel',name:'Angry Duck hood ornament graphic hoodie'}),'Apparel');
 assert.equal(C.filmType({movie:'Other',category:'Vintage apparel',name:'T-shirt'}),'');
});
