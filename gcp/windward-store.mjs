import crypto from 'node:crypto';
import {getGcpAccessToken,getProjectId} from './gcp-services.mjs';
import {WindwardFault} from './windward-authority.mjs';

export function createWindwardFirestoreStore({project=getProjectId(),getToken=getGcpAccessToken,fetchImpl=fetch}={}){
 const documentUrl=uid=>`https://firestore.googleapis.com/v1/projects/${encodeURIComponent(project)}/databases/(default)/documents/nihao_windward_characters_v1/${crypto.createHash('sha256').update(uid).digest('hex')}`;
 async function request(uid,options={}){
  if(!project)throw new WindwardFault(503,'STORE_UNAVAILABLE','ฐานข้อมูลตัวละครยังไม่พร้อม');const token=await getToken();
  if(!token)throw new WindwardFault(503,'STORE_UNAVAILABLE','ฐานข้อมูลตัวละครยังไม่พร้อม');
  try{return await fetchImpl(documentUrl(uid)+(options.query||''),{method:options.method||'GET',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:options.body,signal:AbortSignal.timeout(5000)});}
  catch{throw new WindwardFault(503,'STORE_UNAVAILABLE','เชื่อมต่อฐานข้อมูลไม่ได้ ยังไม่ยืนยันคำสั่งนี้');}
 }
 return {
  async read(uid){const response=await request(uid);if(response.status===404)return null;if(!response.ok)throw new WindwardFault(503,'STORE_UNAVAILABLE','อ่านข้อมูลตัวละครไม่สำเร็จ');
   const doc=await response.json();try{const profile=JSON.parse(doc.fields.payload.stringValue);if(profile.schema!==1||!Number.isSafeInteger(profile.revision)||!doc.updateTime)throw new Error();return {profile,etag:doc.updateTime};}catch{throw new WindwardFault(503,'STORE_INVALID','ข้อมูลตัวละครไม่สมบูรณ์ ไม่สามารถเขียนทับได้');}},
  async compareAndSet(uid,etag,profile){const query=etag?`?currentDocument.updateTime=${encodeURIComponent(etag)}`:'?currentDocument.exists=false';
   const response=await request(uid,{method:'PATCH',query,body:JSON.stringify({fields:{payload:{stringValue:JSON.stringify(profile)}}})});
   if([409,412].includes(response.status))return false;
   if(!response.ok)throw new WindwardFault(503,'STORE_UNAVAILABLE','บันทึกตัวละครไม่สำเร็จ ยังไม่ยืนยันคำสั่งนี้');return true;}
 };
}
