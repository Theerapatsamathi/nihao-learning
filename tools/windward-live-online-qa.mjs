// Run only with a Google admin access token on stdin. Tokens stay in memory;
// this script creates and removes only its own randomly named QA accounts.
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {WINDWARD_WORDS} from '../src/features/month1/windward-content.js';
const admin=(await new Promise(resolve=>{let input='';process.stdin.setEncoding('utf8');process.stdin.on('data',x=>input+=x);process.stdin.on('end',()=>resolve(input));})).trim();
if(!admin)throw new Error('An admin token must be supplied on stdin');
const base='https://nihao-chinese.web.app',project='project-6600ff2b-74c9-4412-8bb',serviceAccount='425130719927-compute@developer.gserviceaccount.com';
const accounts=[],checks=[];let cfg;
async function json(url,init={}){const r=await fetch(url,{...init,signal:AbortSignal.timeout(20000)});return {status:r.status,body:await r.json().catch(()=>({}))};}
async function sign(uid){const now=Math.floor(Date.now()/1000);const r=await json(`https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${serviceAccount}:signJwt`,{method:'POST',headers:{Authorization:`Bearer ${admin}`,'Content-Type':'application/json','x-goog-user-project':project},body:JSON.stringify({payload:JSON.stringify({iss:serviceAccount,sub:serviceAccount,aud:'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit',iat:now,exp:now+600,uid})})});
 if(r.status!==200)throw new Error(`QA token signing unavailable (${r.status})`);return r.body.signedJwt;}
async function signIn(uid){const signed=await sign(uid);const r=await json(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${cfg.apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:signed,returnSecureToken:true})});
 if(r.status!==200)throw new Error(`QA Firebase sign-in failed (${r.status})`);const account={uid,token:r.body.idToken};accounts.push(account);return account;}
async function createTestUser(){const email=`qa-windward-${crypto.randomUUID()}@example.invalid`,password=`A9!${crypto.randomBytes(24).toString('base64url')}`;
 const r=await json(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${cfg.apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});
 if(r.status!==200)throw new Error(`QA email sign-up unavailable (${r.status}, ${String(r.body.error?.message||'').slice(0,80)})`);
 const account={uid:r.body.localId,token:r.body.idToken,email,password};accounts.push(account);return account;}
async function secondSession(account){const r=await json(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${cfg.apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:account.email,password:account.password,returnSecureToken:true})});
 if(r.status!==200)throw new Error(`Second QA sign-in failed (${r.status})`);return {uid:account.uid,token:r.body.idToken};}
const headers=account=>({Authorization:`Bearer ${account.token}`,'Content-Type':'application/json'});
async function api(account,command){return json(`${base}/api/windward/character`,{headers:account?headers(account):{},...(command?{method:'POST',body:JSON.stringify(command)}:{})});}
const command=(account,revision,type,payload={})=>({id:crypto.randomUUID(),owner:account.uid,revision,type,payload});
async function deleteDocument(collection,id){
 const valid=collection==='nihao_windward_characters_v1'?accounts.some(a=>crypto.createHash('sha256').update(a.uid).digest('hex')===id):collection==='nihao_progress'&&accounts.some(a=>`fb_${a.uid}`===id);
 if(!valid)throw new Error('Refusing to remove a non-QA document');
 const r=await fetch(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/${collection}/${id}`,{method:'DELETE',headers:{Authorization:`Bearer ${admin}`},signal:AbortSignal.timeout(10000)});
 if(![200,404].includes(r.status))throw new Error(`QA document cleanup failed (${r.status})`);
}
try{
 if(process.argv.includes('--probe')){await sign(`qa-windward-${crypto.randomUUID()}`);console.log(JSON.stringify({signing:'available'}));process.exit(0);}
 cfg=(await json(`${base}/__/firebase/init.json`)).body;
 const a=await createTestUser(),second=await secondSession(a),b=await createTestUser();
 assert.equal((await api(null)).status,401);checks.push('anonymous-rejected');
 assert.equal((await api({token:'forged'})).status,401);checks.push('forged-token-rejected');
 assert.equal((await api(a)).body.profile,null);
 let p;const act=async(type,payload={})=>{const c=command(a,p?.revision||0,type,payload),r=await api(a,c);assert.equal(r.status,200,`${type}: ${r.body.code||'failed'}`);p=r.body.profile;return {c,r};};
 await act('character.create',{name:'QA Windward'});assert.equal((await api(second)).body.profile.name,'QA Windward');checks.push('two-firebase-sessions-share-character');
 assert.equal((await api(b)).body.profile,null);checks.push('another-account-isolated');
 const initial=p.revision,discovered=await act('word.discover',{wordId:WINDWARD_WORDS[0].id});
 const duplicate=await api(a,discovered.c);assert.equal(duplicate.body.duplicate,true);assert.equal(duplicate.body.profile.stats.xp,p.stats.xp);checks.push('replayed-discovery-idempotent');
 const conflict=await api(second,command(second,initial,'word.discover',{wordId:WINDWARD_WORDS[1].id}));assert.equal(conflict.status,409);assert.equal(conflict.body.code,'REVISION_CONFLICT');checks.push('stale-device-rejected');
 const forged=await api(a,command(a,p.revision,'word.discover',{wordId:WINDWARD_WORDS[1].id,coins:999999}));assert.equal(forged.status,400);checks.push('client-currency-injection-rejected');
 for(let round=0;round<2;round++){
  await act('battle.start');for(let turn=0;turn<10&&p.state.rpg.battle.status==='active';turn++){
   if(p.state.rpg.battle.feedback)await act('battle.next');await act('battle.skill',{skill:'vocabulary'});const battle=p.state.rpg.battle;
   assert.deepEqual((await api(second)).body.profile.state.rpg.battle.question,battle.question);
   await act('battle.answer',{battleId:battle.id,battleRevision:battle.revision,answer:battle.question.correct});
  }
  assert.equal(p.state.rpg.battle.status,'won');const claim=await act('battle.claim'),coins=p.state.coins;assert.equal((await api(a,claim.c)).body.profile.state.coins,coins);
 }
 checks.push('server-battle-hp-damage-and-single-reward');
 await act('gear.buy',{itemId:'branch-blade'});const before=p.stats.attack;await act('gear.equip',{itemId:'branch-blade'});assert.equal(p.stats.attack,before+3);checks.push('server-priced-equipment-purchase');
 const hash=crypto.createHash('sha256').update(a.uid).digest('hex');
 const direct=await json(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/nihao_windward_characters_v1/${hash}`,{method:'PATCH',headers:headers(a),body:JSON.stringify({fields:{payload:{stringValue:'{"coins":999999}'}}})});
 assert.equal(direct.status,403);assert.equal((await api(a)).body.profile.state.coins,p.state.coins);checks.push('firebase-client-direct-database-write-denied');
 const saved=await json(`${base}/api/me/progress`,{method:'POST',headers:headers(a),body:JSON.stringify({progress:{activeCourse:'en',qaWindwardMarker:'durability-check'}})});assert.equal(saved.status,200);
 const pulled=await json(`${base}/api/me/progress`,{headers:headers(second)});assert.equal(pulled.body.progress.qaWindwardMarker,'durability-check');checks.push('legacy-cloud-save-durable-across-sessions');
 const raw=await json(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/nihao_progress/fb_${a.uid}`,{headers:{Authorization:`Bearer ${admin}`}});assert.equal(raw.status,200);assert.ok(raw.body.fields.payload.stringValue.includes('durability-check'));checks.push('firestore-durability-confirmed');
 console.log(JSON.stringify({base,passed:checks.length,checks},null,2));
}catch(error){console.log(JSON.stringify({status:'failed',passed:checks.length,checks,error:error.message}));process.exitCode=1;}
finally{
 const unique=[...new Map(accounts.map(a=>[a.uid,a])).values()];let cleaned=0;
 for(const a of unique){try{
  await deleteDocument('nihao_windward_characters_v1',crypto.createHash('sha256').update(a.uid).digest('hex'));
  await deleteDocument('nihao_progress',`fb_${a.uid}`);
  const deleted=await json(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${cfg.apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:a.token})});
  if(deleted.status!==200)throw new Error(`QA account cleanup failed (${deleted.status})`);cleaned++;
 }catch(error){console.log(JSON.stringify({cleanup:'incomplete',error:error.message}));process.exitCode=1;}}
 if(unique.length)console.log(JSON.stringify({cleanup:'completed',accounts:cleaned}));
}
