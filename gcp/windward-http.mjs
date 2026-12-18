import {WindwardFault} from './windward-authority.mjs';

export function createWindwardOnlineHttp({authority,verifyToken,projectId,readBody,respond}){
 return async(req,res)=>{
  try{
   if(!projectId)throw new WindwardFault(503,'AUTH_UNAVAILABLE','ระบบยืนยันบัญชียังไม่พร้อม');
   const header=String(req.headers.authorization||''),token=header.match(/^Bearer ([^\s]+)$/i)?.[1];
   if(!token)throw new WindwardFault(401,'SIGN_IN_REQUIRED','เข้าสู่ระบบด้วย Firebase ก่อนเล่นตัวละครออนไลน์');
   const user=await verifyToken(token);if(!user?.uid)throw new WindwardFault(401,'INVALID_TOKEN','การเข้าสู่ระบบหมดอายุ กรุณาเข้าสู่ระบบใหม่');
   if(req.method==='GET')return respond(res,200,{ok:true,owner:user.uid,profile:await authority.read(user.uid)});
   if(req.method!=='POST')throw new WindwardFault(405,'METHOD_NOT_ALLOWED','ไม่รองรับคำสั่งนี้');
   if(!String(req.headers['content-type']||'').startsWith('application/json'))throw new WindwardFault(415,'JSON_REQUIRED','ต้องส่งข้อมูล JSON');
   const command=await readBody(req,8192),result=await authority.execute(user.uid,command);
   return respond(res,200,{ok:true,owner:user.uid,...result});
  }catch(error){const known=error instanceof WindwardFault;return respond(res,known?error.status:503,{ok:false,code:known?error.code:'SERVICE_UNAVAILABLE',error:known?error.message:'ระบบตัวละครออนไลน์ไม่พร้อม ยังไม่ยืนยันคำสั่งนี้',...(error.profile?{profile:error.profile}:{})});}
 };
}
