export function createWindwardOnlineClient({fetchImpl=fetch,storage=globalThis.localStorage,newId=()=>crypto.randomUUID()}={}){
 let owner=null,profile=null,pending=null,busy=false,session=0;
 const key=()=>`windward-online-pending:${owner}`;
 const savePending=()=>{try{if(pending)storage?.setItem(key(),JSON.stringify(pending));else storage?.removeItem(key());}catch{throw new Error('บันทึกคำสั่งค้างในอุปกรณ์ไม่ได้ กรุณาเปิดที่เก็บข้อมูลของเบราว์เซอร์');}};
 async function request(init={}){
  const response=await fetchImpl('/api/windward/character',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000),...init});
  const data=await response.json().catch(()=>({}));
  if(response.ok&&(data.ok!==true||typeof data.owner!=='string'||!Object.hasOwn(data,'profile')))throw Object.assign(new Error('ผลบันทึกไม่สมบูรณ์ กรุณาตรวจคำสั่งเดิมอีกครั้ง'),{status:503,code:'INVALID_RESPONSE'});
  if(!response.ok||!data.ok){const error=new Error(data.error||'ติดต่อระบบตัวละครออนไลน์ไม่ได้');Object.assign(error,{status:response.status,code:data.code,profile:data.profile});throw error;}
  return data;
 }
 async function load(){if(busy)throw new Error('กำลังบันทึกคำสั่ง');busy=true;const generation=session;
  try{const data=await request();if(generation!==session)throw Object.assign(new Error('บัญชีเปลี่ยน กรุณาโหลดตัวละครอีกครั้ง'),{status:401});owner=data.owner;profile=data.profile;pending=null;try{const raw=JSON.parse(storage?.getItem(key())||'null');if(raw&&raw.owner===owner&&typeof raw.id==='string')pending=raw;}catch{/* discard invalid local command, never server state */}return profile;}
  catch(error){if(error.status===401){owner=null;profile=null;pending=null;}throw error;}finally{busy=false;}}
 async function send(command){
  busy=true;const generation=session;try{
   const data=await request({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(command)});
   if(data.owner!==owner||generation!==session)throw Object.assign(new Error('บัญชีเปลี่ยนระหว่างบันทึก กรุณาโหลดตัวละครอีกครั้ง'),{status:401});
   profile=data.profile;pending=null;savePending();return profile;
  }catch(error){if(error.profile)profile=error.profile;
   if(error.status&&error.status<500&&error.status!==401){pending=null;savePending();}
   if(error.status===401){owner=null;profile=null;pending=null;}
   throw error;
  }finally{busy=false;}
 }
 return {load,reset(){session++;owner=null;profile=null;pending=null;},get profile(){return profile;},get owner(){return owner;},get pending(){return pending;},get busy(){return busy;},
  async command(type,payload={}){if(!owner)throw new Error('โหลดบัญชีก่อนเริ่มเล่น');if(busy)throw new Error('กำลังบันทึกคำสั่ง');if(pending)throw new Error('มีคำสั่งค้างอยู่ กรุณาตรวจคำสั่งเดิมก่อน');
   pending={id:newId(),owner,revision:profile?.revision||0,type,payload};savePending();return send(pending);},
  async retry(){if(busy||!pending||!owner)throw new Error('ไม่มีคำสั่งค้างให้ตรวจ');return send(pending);}
 };
}
