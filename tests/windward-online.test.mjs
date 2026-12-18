import test from 'node:test';
import assert from 'node:assert/strict';
import {createWindwardAuthority,WindwardFault} from '../gcp/windward-authority.mjs';
import {createWindwardFirestoreStore} from '../gcp/windward-store.mjs';
import {createWindwardOnlineHttp} from '../gcp/windward-http.mjs';
import {createWindwardOnlineClient} from '../src/features/month1/windward-online-client.js';
import {WINDWARD_WORDS} from '../src/features/month1/windward-content.js';

const now=Date.parse('2026-12-04T06:00:00Z'),copy=v=>JSON.parse(JSON.stringify(v));
function memoryStore(){const records=new Map();let version=0;return {records,async read(uid){return records.has(uid)?copy(records.get(uid)):null;},async compareAndSet(uid,etag,profile){if((records.get(uid)?.etag||null)!==etag)return false;records.set(uid,{profile:copy(profile),etag:String(++version)});return true;}};}
function setup(){const store=memoryStore(),service=createWindwardAuthority({store,now:()=>now});let serial=0;const command=(type,payload={},revision=0,owner='alice')=>({id:`online_command_${String(++serial).padStart(8,'0')}`,owner,revision,type,payload});return {store,service,command};}
async function created(t){return (await t.service.execute('alice',t.command('character.create',{name:'Alice'}))).profile;}

test('Online state starts on the server, isolates users and rejects client currency, XP, inventory and voice claims',async()=>{
 const t=setup(),p=await created(t);assert.equal(p.state.coins,0);assert.equal(p.stats.xp,0);assert.equal(await t.service.read('bob'),null);
 await assert.rejects(t.service.execute('alice',t.command('word.discover',{wordId:WINDWARD_WORDS[0].id,coins:999999},p.revision)),e=>e.code==='INVALID_PAYLOAD');
 await assert.rejects(t.service.execute('alice',t.command('currency.add',{amount:999999},p.revision)),e=>e.code==='UNKNOWN_COMMAND');
 await assert.rejects(t.service.execute('bob',t.command('word.discover',{wordId:WINDWARD_WORDS[0].id},p.revision,'alice')),e=>e.code==='ACCOUNT_CHANGED');
 assert.equal((await t.service.read('alice')).state.coins,0);
});

test('Concurrent devices use compare-and-set: one revision wins and the stale device gets current state',async()=>{
 const t=setup(),p=await created(t),commands=WINDWARD_WORDS.slice(0,2).map(w=>t.command('word.discover',{wordId:w.id},p.revision));
 const results=await Promise.allSettled(commands.map(c=>t.service.execute('alice',c)));assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
 const rejected=results.find(r=>r.status==='rejected').reason;assert.equal(rejected.code,'REVISION_CONFLICT');assert.equal(rejected.profile.revision,2);
 const latest=await t.service.read('alice');assert.equal(latest.stats.xp,2);assert.equal(Object.keys(latest.state.collection).length,1);
});

test('A replayed command pays once, cannot be reused with another body, and old receipts cannot bypass revision checks',async()=>{
 const t=setup(),p=await created(t),c=t.command('word.discover',{wordId:WINDWARD_WORDS[0].id},p.revision);
 await t.service.execute('alice',c);const replay=await t.service.execute('alice',c);assert.ok(replay.duplicate);assert.equal(replay.profile.stats.xp,2);
 await assert.rejects(t.service.execute('alice',{...c,payload:{wordId:WINDWARD_WORDS[1].id}}),e=>e.code==='ID_REUSED');
 const record=t.store.records.get('alice');record.profile.receipts=[];
 await assert.rejects(t.service.execute('alice',c),e=>e.code==='REVISION_CONFLICT');assert.equal((await t.service.read('alice')).stats.xp,2);
});

test('Server battles validate answers and HP/MP, persist a paused question, and award or spend resources exactly once',async()=>{
 const t=setup();let p=await created(t);const act=async(type,payload={})=>{p=(await t.service.execute('alice',t.command(type,payload,p.revision))).profile;return p;};
 await assert.rejects(act('battle.claim'),e=>e.code==='NOT_WON');await act('battle.start');await act('battle.skill',{skill:'speaking'});
 const b=p.state.rpg.battle,mp=b.mp,hp=b.hp;await assert.rejects(act('battle.answer',{battleId:b.id,battleRevision:b.revision,answer:b.question.target,source:'voice',damage:99999}),e=>e.code==='INVALID_PAYLOAD');
 assert.equal((await t.service.read('alice')).state.rpg.battle.hp,hp);
 await act('battle.answer',{battleId:b.id,battleRevision:b.revision,answer:b.question.target});assert.equal(p.state.rpg.battle.mp,mp-6);assert.equal(p.state.collection[b.question.wordId].spoken,undefined);
 await assert.rejects(act('battle.answer',{battleId:b.id,battleRevision:b.revision,answer:b.question.target}),e=>e.code==='STALE_ANSWER');
 for(let i=0;i<10&&p.state.rpg.battle.status==='active';i++){if(p.state.rpg.battle.feedback)await act('battle.next');await act('battle.skill',{skill:'vocabulary'});const turn=p.state.rpg.battle;assert.deepEqual((await t.service.read('alice')).state.rpg.battle.question,turn.question);await act('battle.answer',{battleId:turn.id,battleRevision:turn.revision,answer:turn.question.correct});}
 assert.equal(p.state.rpg.battle.status,'won');const claim=t.command('battle.claim',{},p.revision);p=(await t.service.execute('alice',claim)).profile;const coins=p.state.coins,xp=p.stats.xp;assert.ok(coins>=6);assert.equal(p.state.rpg.materials,1);
 await t.service.execute('alice',claim);assert.equal((await t.service.read('alice')).state.coins,coins);assert.equal((await t.service.read('alice')).stats.xp,xp);
 await assert.rejects(act('gear.buy',{itemId:'echo-blade'}),e=>e.code==='PURCHASE_UNAVAILABLE');
 // Use only server-earned discovery XP to unlock the next region.
 for(const word of WINDWARD_WORDS.filter(w=>w.region==='village').slice(0,20))if(!p.state.collection[word.id])await act('word.discover',{wordId:word.id});
 await act('region.travel',{region:'forest'});assert.equal(p.state.region,'forest');
 await assert.rejects(act('word.discover',{wordId:WINDWARD_WORDS[0].id}),e=>e.code==='WORD_LOCKED');
});

test('HTTP boundary requires a verified Firebase token and ignores spoofed user and IAP headers',async()=>{
 const t=setup();let response;const handler=createWindwardOnlineHttp({authority:t.service,projectId:'test',verifyToken:async token=>token==='valid-alice'?{uid:'alice'}:null,readBody:async req=>req.body,respond:(res,status,body)=>{response={status,body};}});
 await handler({method:'GET',headers:{'x-nihao-user':'fb:alice','x-goog-authenticated-user-id':'fb:alice'}},{});assert.equal(response.status,401);
 await handler({method:'GET',headers:{authorization:'Bearer forged'}},{});assert.equal(response.status,401);
 await handler({method:'POST',headers:{authorization:'Bearer valid-alice','content-type':'application/json'},body:t.command('character.create',{name:'Alice'})},{});assert.equal(response.status,200);assert.equal(response.body.owner,'alice');
 await handler({method:'GET',headers:{authorization:'Bearer valid-alice'}},{});assert.equal(response.body.profile.name,'Alice');
});

test('Gear purchases and upgrades use server prices, owned items and resources and never allow mid-battle equipment changes',async()=>{
 const t=setup();let p=await created(t);const record=t.store.records.get('alice');record.profile.state.coins=30;record.profile.state.rpg.materials=6;
 const act=async(type,payload={})=>{p=(await t.service.execute('alice',t.command(type,payload,p.revision))).profile;};
 await assert.rejects(act('gear.buy',{itemId:'branch-blade',price:0}),e=>e.code==='INVALID_PAYLOAD');
 await act('gear.buy',{itemId:'branch-blade'});assert.equal(p.state.coins,18);assert.ok(p.state.rpg.owned.includes('branch-blade'));
 await act('gear.equip',{itemId:'branch-blade'});const attack=p.stats.attack;await act('gear.upgrade',{itemId:'branch-blade'});assert.equal(p.state.coins,6);assert.equal(p.state.rpg.materials,4);assert.equal(p.stats.attack,attack+2);
 await assert.rejects(act('gear.upgrade',{itemId:'branch-blade'}),e=>e.code==='UPGRADE_UNAVAILABLE');await act('battle.start');
 await assert.rejects(act('gear.equip',{itemId:'traveller-stick'}),e=>e.code==='EQUIP_UNAVAILABLE');assert.equal((await t.service.read('alice')).state.coins,6);
});

test('Firestore reads and writes fail closed and use the document updateTime as the write precondition',async()=>{
 let request;const store=createWindwardFirestoreStore({project:'test',getToken:async()=> 'test-only',fetchImpl:async(url,options)=>{request={url,options};return {status:412,ok:false};}});
 assert.equal(await store.compareAndSet('alice','2026-12-04T00:00:00Z',{schema:1}),false);assert.match(request.url,/currentDocument.updateTime=/);assert.ok(!request.url.includes('alice'));
 await assert.rejects(store.read('alice'),e=>e.code==='STORE_UNAVAILABLE');
 const failed=createWindwardFirestoreStore({project:'test',getToken:async()=>null});await assert.rejects(failed.read('alice'),e=>e.code==='STORE_UNAVAILABLE');
});

function storage(){const data=new Map();return {getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};}
function clientTransport(t,{loseOnce=false}={}){return async(url,init={})=>{try{if(init.method==='POST'){const result=await t.service.execute('alice',JSON.parse(init.body));if(loseOnce){loseOnce=false;throw new Error('lost-response');}return {ok:true,status:200,json:async()=>({ok:true,owner:'alice',...result})};}return {ok:true,status:200,json:async()=>({ok:true,owner:'alice',profile:await t.service.read('alice')})};}catch(e){if(!(e instanceof WindwardFault))throw e;return {ok:false,status:e.status,json:async()=>({ok:false,code:e.code,error:e.message,profile:e.profile})};}};}
test('Lost responses survive reload and retry the same command ID without granting a second reward',async()=>{
 const t=setup();await created(t);const local=storage();const a=createWindwardOnlineClient({fetchImpl:clientTransport(t,{loseOnce:true}),storage:local,newId:()=> 'pending_command_0000001'});await a.load();
 await assert.rejects(a.command('word.discover',{wordId:WINDWARD_WORDS[0].id}),/lost-response/);assert.ok(a.pending);
 const b=createWindwardOnlineClient({fetchImpl:clientTransport(t),storage:local});await b.load();assert.equal(b.pending.id,'pending_command_0000001');assert.equal(b.profile.stats.xp,2);await b.retry();assert.equal(b.pending,null);assert.equal(b.profile.stats.xp,2);
});

test('Two client sessions cannot overwrite progress; the stale session refreshes its canonical profile',async()=>{
 const t=setup();await created(t);let serial=0;const make=()=>createWindwardOnlineClient({fetchImpl:clientTransport(t),storage:storage(),newId:()=>`client_session_${String(++serial).padStart(8,'0')}`});
 const a=make(),b=make();await Promise.all([a.load(),b.load()]);await a.command('word.discover',{wordId:WINDWARD_WORDS[0].id});
 await assert.rejects(b.command('word.discover',{wordId:WINDWARD_WORDS[1].id}),e=>e.code==='REVISION_CONFLICT');assert.equal(b.pending,null);assert.equal(b.profile.stats.xp,2);
 await b.command('word.discover',{wordId:WINDWARD_WORDS[1].id});await a.load();assert.equal(a.profile.stats.xp,4);assert.equal(Object.keys(a.profile.state.collection).length,2);
});

test('An account switch rejects an in-flight response without displaying the previous account character',async()=>{
 let resolve;const client=createWindwardOnlineClient({storage:storage(),fetchImpl:()=>new Promise(r=>resolve=r)});const load=client.load();client.reset();resolve({ok:true,status:200,json:async()=>({ok:true,owner:'alice',profile:{name:'private'}})});
 await assert.rejects(load,/บัญชีเปลี่ยน/);assert.equal(client.owner,null);assert.equal(client.profile,null);
});

test('A malformed success response keeps the pending ID because the server may already have committed it',async()=>{
 const t=setup();await created(t);const transport=clientTransport(t),client=createWindwardOnlineClient({storage:storage(),newId:()=> 'malformed_response_command_1',fetchImpl:async(url,init)=>{const result=await transport(url,init);return init.method==='POST'?{ok:true,status:200,json:async()=>({unexpected:'proxy-body'})}:result;}});
 await client.load();await assert.rejects(client.command('word.discover',{wordId:WINDWARD_WORDS[0].id}),e=>e.code==='INVALID_RESPONSE');assert.equal(client.pending.id,'malformed_response_command_1');assert.equal((await t.service.read('alice')).stats.xp,2);
});
