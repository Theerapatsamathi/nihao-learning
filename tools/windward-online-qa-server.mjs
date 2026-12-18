// Local-only UI fixture. Never imported by the production server or image.
import http from 'node:http';
import {createWindwardAuthority} from '../gcp/windward-authority.mjs';
import {createWindwardOnlineHttp} from '../gcp/windward-http.mjs';
const records=new Map();let serial=0;
const store={async read(uid){return records.has(uid)?structuredClone(records.get(uid)):null;},async compareAndSet(uid,etag,profile){if((records.get(uid)?.etag||null)!==etag)return false;records.set(uid,{profile:structuredClone(profile),etag:String(++serial)});return true;}};
const respond=(res,status,body)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','Access-Control-Allow-Origin':'http://127.0.0.1:5184'});res.end(JSON.stringify(body));};
const handler=createWindwardOnlineHttp({authority:createWindwardAuthority({store}),projectId:'local-qa-only',verifyToken:async token=>token==='local-qa-alice'?{uid:'qa-alice'}:null,respond,
 readBody:async req=>{let body='';for await(const chunk of req){body+=chunk;if(body.length>8192)throw new Error('too large');}return JSON.parse(body);}});
http.createServer((req,res)=>{if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'http://127.0.0.1:5184','Access-Control-Allow-Methods':'GET,POST','Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Allow-Credentials':'true'});res.end();return;}return handler(req,res);}).listen(5290,'127.0.0.1',()=>console.log('Local-only online UI QA: http://127.0.0.1:5290'));
