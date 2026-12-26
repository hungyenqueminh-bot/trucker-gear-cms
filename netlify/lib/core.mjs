import {createHash,timingSafeEqual} from 'node:crypto';
import seed from './seed.mjs';

const SIZE_LIMIT=2*1024*1024;
const IMAGE_PATTERN=/^\/api\/image\/([a-f0-9]{64})\.(jpg|png|webp)$/;
const DEFAULT_IMAGES=new Set(['/assets/hero.webp','/assets/peterbilt.webp','/assets/kenworth.webp',...seed.products.map(p=>p.image)]);
const MIME={'jpg':'image/jpeg','png':'image/png','webp':'image/webp'};
const jsonHeaders={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
export function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:jsonHeaders})}
const err=(message,status=400)=>json({error:message},status);
function fingerprint(s){return createHash('sha256').update(s).digest()}
function passwordReady(password){return typeof password==='string' && /^[!-~]{24,128}$/.test(password)}
function authorize(req,password){
 if(!passwordReady(password))return err('Quản trị chưa được cấu hình. Đặt ADMIN_PASSWORD (24–128 ký tự ASCII, không có khoảng trắng) trong Netlify.',503);
 const token=req.headers.get('authorization')||'';
 if(!token.startsWith('Bearer ') || token.length>160 || !timingSafeEqual(fingerprint(token.slice(7)),fingerprint(password)))return err('Mật khẩu không đúng hoặc phiên đăng nhập đã kết thúc.',401);
 return null;
}
function clean(v,max,required=false){
 if(typeof v!=='string')throw Error('Dữ liệu văn bản không hợp lệ.');
 const s=v.trim();if(s.length>max||(required&&!s))throw Error('Một trường nội dung bị thiếu hoặc quá dài.');return s;
}
function url(value,hosts){
 const s=clean(value,2048);
 if(!s)return '';
 let u;try{u=new URL(s)}catch{throw Error('Đường dẫn HTTPS không hợp lệ.')}
 if(u.protocol!=='https:' || u.username || u.password || u.port || !hosts.includes(u.hostname))throw Error('Tên miền liên kết không được hỗ trợ.');
 return u.href;
}
function imagePath(v){
 if(typeof v!=='string'||(!DEFAULT_IMAGES.has(v)&&!IMAGE_PATTERN.test(v)))throw Error('Hình ảnh chưa được tải lên đúng cách.');
 return v;
}
export function validateCatalog(data){
 if(!data||typeof data!=='object'||!data.settings||!Array.isArray(data.products)||data.products.length>250)throw Error('Danh mục không hợp lệ (tối đa 250 sản phẩm).');
 const s=data.settings;
 const trackingId=clean(s.trackingId??'',64);
 if(trackingId&&!/^[a-zA-Z0-9-]+$/.test(trackingId))throw Error('Tracking ID chỉ được chứa chữ, số và dấu gạch nối.');
 const settings={trackingId,hero:imagePath(s.hero),peterbilt:imagePath(s.peterbilt),kenworth:imagePath(s.kenworth),
  youtube:url(s.youtube??'',['youtube.com','www.youtube.com','youtu.be','m.youtube.com']),
  facebook:url(s.facebook??'',['facebook.com','www.facebook.com','fb.com','m.facebook.com'])};
 const ids=new Set();
 const products=data.products.map(p=>{
  if(!p||typeof p!=='object')throw Error('Sản phẩm không hợp lệ.');
  const id=clean(p.id,80,true);
  if(!/^[a-zA-Z0-9-]+$/.test(id)||ids.has(id))throw Error('Mã sản phẩm trùng hoặc không hợp lệ.');
  ids.add(id);
  const name=clean(p.name,120,true);
  const category=clean(p.category,50,true);
  if(category.toLowerCase()==='all gear')throw Error('All gear là danh mục hệ thống, vui lòng chọn tên khác.');
  return {id,name,category,description:clean(p.description,700,true),query:clean(p.query??'',200)||name,
   affiliateUrl:url(p.affiliateUrl??'',['amazon.com','www.amazon.com','amzn.to','a.co']),
   image:imagePath(p.image),alt:clean(p.alt??'',200)||name,enabled:p.enabled!==false};
 });
 return {settings,products};
}
function publicData(catalog){return{settings:catalog.settings,products:catalog.products.filter(p=>p.enabled)}}
async function snapshot(store){
 const entry=await store.getWithMetadata('catalog',{type:'json',consistency:'strong'});
 return entry?{catalog:entry.data,revision:entry.etag}:{catalog:structuredClone(seed),revision:'seed'};
}
export async function catalogHandler(req,store,password){
 const method=req.method;
 const isAdmin=new URL(req.url).searchParams.get('admin')==='1';
 if(method==='GET'){
  if(isAdmin){const denied=authorize(req,password);if(denied)return denied;}
  const s=await snapshot(store);
  return json(isAdmin?s:publicData(s.catalog));
 }
 if(method!=='PUT')return err('Method not allowed',405);
 const denied=authorize(req,password);if(denied)return denied;
 if(!req.headers.get('content-type')?.startsWith('application/json'))return err('Dữ liệu phải là JSON.',415);
 if(Number(req.headers.get('content-length')||0)>1024*1024)return err('Danh mục quá lớn.',413);
 let body;
 try{
  const raw=await req.text();if(raw.length>1024*1024)return err('Danh mục quá lớn.',413);
  body=JSON.parse(raw);
 }catch{return err('Dữ liệu JSON không hợp lệ.')}
 const current=await snapshot(store);
 if(!body||body.revision!==current.revision)return err('Dữ liệu đã thay đổi ở nơi khác. Hãy tải lại trang trước khi lưu.',409);
 let catalog;try{catalog=validateCatalog(body.catalog)}catch(e){return err(e.message)}
 // Confirm all uploaded image references exist before publishing the catalog.
 const images=new Set([catalog.settings.hero,catalog.settings.peterbilt,catalog.settings.kenworth,...catalog.products.map(p=>p.image)]);
 for(const img of images){
  const match=IMAGE_PATTERN.exec(img);
  if(match&&!(await store.getMetadata('images/'+match[1]+'.'+match[2],{consistency:'strong'})))return err('Một ảnh tải lên không còn tồn tại.');
 }
 const condition=current.revision==='seed'?{onlyIfNew:true}:{onlyIfMatch:current.revision};
 const result=await store.setJSON('catalog',catalog,condition);
 if(!result.modified)return err('Dữ liệu vừa thay đổi. Hãy tải lại và thử lại.',409);
 // Read the authoritative revision after a conditional write.
 return json(await snapshot(store));
}
function detectImage(bytes){
 if(bytes.length>=4&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255&&bytes[bytes.length-2]===255&&bytes[bytes.length-1]===217)return 'jpg';
 if(bytes.length>=24&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&bytes.toString('ascii',12,16)==='IHDR')return 'png';
 if(bytes.length>=16&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP')return 'webp';
 return null;
}
export async function uploadHandler(req,store,password){
 if(req.method!=='POST')return err('Method not allowed',405);
 const denied=authorize(req,password);if(denied)return denied;
 if(Number(req.headers.get('content-length')||0)>SIZE_LIMIT)return err('Ảnh quá 2 MB.',413);
 const bytes=Buffer.from(await req.arrayBuffer());
 if(!bytes.length||bytes.length>SIZE_LIMIT)return err('Ảnh phải nhỏ hơn 2 MB.',413);
 const ext=detectImage(bytes);
 if(!ext||req.headers.get('content-type')?.split(';')[0]!==MIME[ext])return err('Chỉ nhận ảnh JPG, PNG hoặc WebP hợp lệ.',415);
 const id=createHash('sha256').update(bytes).digest('hex')+'.'+ext;
 const key='images/'+id;
 await store.set(key,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),{onlyIfNew:true});
 return json({image:'/api/image/'+id},201);
}
export async function imageHandler(req,store,id){
 if(req.method!=='GET'&&req.method!=='HEAD')return err('Method not allowed',405);
 const match=IMAGE_PATTERN.exec('/api/image/'+id);
 if(!match)return err('Image not found',404);
 const blob=await store.get('images/'+id,{type:'arrayBuffer',consistency:'strong'});
 if(!blob)return err('Image not found',404);
 return new Response(req.method==='HEAD'?null:blob,{headers:{'Content-Type':MIME[match[2]],'Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff','Content-Disposition':'inline'}});
}
export function failure(e){console.error('Trucker Gear storage request failed:',e?.message||'Unknown error');return err('Máy chủ lưu trữ đang gặp sự cố. Vui lòng thử lại.',503)}
