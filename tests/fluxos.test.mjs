import test from 'node:test'
import strict from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {engine} from '../app/engine.mjs'
import {mount,renderParts,createCapture} from '../app/room.mjs'
const workletSource=readFileSync(new URL('../public/pauta-worklet.js',import.meta.url),'utf8')
async function driver(local=false){
let events={},view='',stash,notice={classList:{toggle(){}}},area={set innerHTML(v){view=v},get innerHTML(){return view},addEventListener(k,f){events[k]=f},querySelector(){return null},contains(){return true}},root={querySelector:s=>s==='[data-app]'?area:notice},doc={getElementById:()=>root,activeElement:null},w={addEventListener(){},openai:{setWidgetState(s){stash=s}}};
globalThis.document=doc;globalThis.window=w;
mount(root,local,engine(),renderParts);
const tick=async()=>{for(let i=0;i<45;i++)await Promise.resolve()};
let n=0;const check=(x,msg)=>{strict.ok(x,msg+' '+(notice.textContent||''));n++}
const click=async a=>{check(view.includes('data-action="'+a+'"'),a);events.click({target:{closest:()=>({dataset:{action:a}})}});await tick()};
const type=(k,v)=>events.input({target:{dataset:{in:k},value:v}});
const change=(k,v)=>events.change({target:{dataset:{in:k},value:v}})
const voice=async(s)=>{type('speech',s);await click('send')};
const assert=(s,v=true)=>check(view.includes(s)===v,s);
const id=cmd=>view.split('data-action="'+cmd+':')[1]?.split('"')[0];
await tick()
return {check,assert,click,type,voice,change,tick,id,view:()=>view,notice:()=>notice.textContent,n:()=>n,stash:()=>stash}
}
async function newUI(){
 const d=await driver(),{check,assert,click,type,change,id,view}=d
 await click('profile:0');await click('dashboardSample');assert('02:00');assert('00:50');assert('01:26');assert('Tempo por assunto')
 await click('topic:0');assert('O orçamento do lançamento precisa de revisão.');await click('topic:0')
 await click('segment:later');assert('camisetas do campeonato');await click('detour:'+id('detour'));assert('band-detour')
 await click('log');type('search','dominio');await click('search');assert('1 de 7');assert('O domínio vence');await click('resetSearch')
 change('byVoice','Clara');assert('2 de 7');await click('report');await click('finish');await click('end');await click('follow');await click('prepare');assert('Conferir a renovação do domínio')
 await click('clear');await click('clearok');await click('sample');await click('create');await click('paste')
 type('transcript','00:10 - 00:03 Ana: teste');await click('parse');assert('data-action="import"',false)
 type('transcript','00:00 - 00:08 Ana: Aprovamos a verba de 40 mil.\n00:09 - 00:15 José: Precisamos falar do site.');await click('parse');await click('import')
 assert('00:15');assert('00:01');assert('Transcrição importada');assert('1 de 3 discutidos')
 assert('data-action="reopen:0"');await click('reopen:0');assert('data-action="reopen:0"',false);await click('adjust:'+id('adjust'));type('speaker','Iara');change('linkTopic','1');await click('fix:'+id('fix'))
 assert('Iara');assert('2 de 3 discutidos');await click('minute');assert('Duração analisada · 00:15')
 await click('home');await click('desk');assert('Reuniões com horários · 1 de 1');await click('demos');assert('02:15')
}
async function testUI(){
const d=await driver(),{check,assert,click,type,voice,change,id}=d
await click('profile:0');assert('data-in="goal"');assert('data-in="title"',false)
type('goal','preço das camisetas prazo pra pagar e entrega na loja até sexta');await new Promise(r=>setTimeout(r,650));assert('0 de 3 discutidos');await click('divide:0');assert('0 de 4 discutidos');await click('clear');await click('clearok');await click('sample');assert('0 de 3 discutidos')
await click('create');assert("Verba para o lançamento");type('who','Clara')
await voice('Ainda não aprovamos a verba de quinze mil reais para o lançamento.');assert('data-action="reopen:0"',false)
await voice('Decidimos aprovar R$ 45.000,00 para o lançamento.');assert('data-action="reopen:0"')
await voice('Decidimos aprovar R$ 40.000,00 para o lançamento.');assert('Em conflito');await click('finish');await click('end');assert('1 fala para revisar');assert('data-action="room"')
await click('use:'+id('use'));assert('Em conflito',false);await click('minute');assert('40.000,00 para o lançamento. (Clara');await click('room');await click('resume:0')
await voice('O conselho cancelou a verba de R$ 40.000,00 para o lançamento.');assert('Cancelamento');await click('report');assert('Decisões confirmadas\n—')
await click('room');await voice('Aprovamos a verba de R$ 45 mil para o lançamento.');await click('reopen:0');await click('write:0');type('answer','Valor de R$ 30 mil');await click('confirm:0');await click('report');assert('45 mil',false);assert('Registro manual')
await click("task");type('task','Confirmar com financeiro');type('person','Bruno');type('due','2020-03-01');await click('savetask');await click('finish');await click('end')
await click('editTitle');type('rename','Campanha <2027>');await click('saveTitle');await click('home');assert('Campanha &lt;2027&gt;')
await click('desk');assert('Atrasada');await click('af:late');change('byPerson','Bruno');change('until','2019-10-01');assert('Confirmar com financeiro',false);await click('clearfilters');await click('checktask:'+id('checktask'));assert('Concluída');await click('home');await click('demo');for(let i=0;i<7;i++)await click('next');await click('report');assert('2 de 3 discutidos');assert('2 sem classificação');assert('Fechado, vamos lançar no dia 19.');await click('home');await click('desk');assert('Ensaios ocultos');await click('demos');assert('Inclui ensaios');await click('home');await click('logout');await click('profile:1');assert('Campanha &lt;2027&gt;',false);check(!!d.stash(),'persistence');if(d.n()<70)throw Error('Cobertura incompleta')
}
async function localTests(){
let err=0,version=0,puts=[],closed=false,act,mode='',request=[],last=[],failedLogout=false
const fail=status=>{throw Object.assign(Error('Erro de teste'),{status})}
const bridge={bind(){},async diagnose(){return [['Whisper · teste com silêncio','Respondeu']]},async req(path,method,body){
 if(path==='data'&&method==='GET')return {email:'teste@example.org',meetings:[],version}
 if(path==='data'){if(err)fail(err);puts.push(body);return {version:++version}}
 if(path==='agenda')fail(503)
 if(path==='analyze')fail(503)
 if(path==='audio'){request.push(body);return {text:body}}
 if(path==='logout'&&failedLogout)fail(401)
},async capture(send,fail,levels,only,meter){mode=only;act=send;return async()=>{for(let a of last)await send(...a);closed=true}}}
let d=await driver(bridge),{check,assert,click,voice,tick}=d;
await click('sample');await click('create');await click('soundcheck');assert('Respondeu');await click('micOnly');await click('audio');check(mode,'modo');assert("Microfone ativo");await click('log');assert('Parar captura');await click('report');assert('Parar captura')
await act('Meu microfone','Ainda não',true,1);await act('Meu microfone','aprovamos a verba de quinze mil reais para o lançamento',false,2);await tick();assert('Ainda não aprovamos');assert('data-action="reopen:0"',false);last=[['Meu microfone','Aprovamos a verba de R$ 25 mil.',false,3],['Meet','Vamos dividir o dinheiro entre mídia e eventos.',false,4]];await click('capture');await tick();check(closed,'fim');assert('Parar captura',false);assert('2 de 3 discutidos');await click('minute');assert('Aprovamos a verba de R$ 25 mil. (Meu microfone');await click('room')
err=503;await voice('O valor se justifica porque pagamos a equipe.');assert('Tentar salvar');err=0;await click('retry');assert('Tentar salvar',false);check(puts.at(-1).changed[0].entries.length===4,'retry')
await click('home');await click('demo');check(puts.at(-1).changed.length===1,'incremental');await click('home');failedLogout=true;await click('logout');assert('Criar conta local',false);assert('data-in="pass"');assert('Plano de lançamento',false)
let d2=await driver(bridge);err=401;await d2.click('sample');await d2.click('create');d2.assert('data-in="pass"');d2.assert('Verba para o lançamento',false)
if(d.n()+d2.n()<30)throw Error('Simulação incompleta')
}
async function audioTests(only=true,overload=false){
let nodes=[],sources=[],outputs=[],frames=[],n=0,err='',closed=false,gate,ready=new Promise(r=>gate=r)
function check(a){if(!a)throw Error('audio mock '+n+' '+JSON.stringify(outputs));n++}
const stream=name=>{const t={readyState:'live',getSettings:()=>({displaySurface:'browser'}),stop(){this.readyState='ended'}};sources.push(t);return {getAudioTracks:()=>[t],getVideoTracks:()=>[{...t}],getTracks:()=>[t]}}
const nav={mediaDevices:{getDisplayMedia:()=>stream('tab'),getUserMedia:()=>stream('mic')}}
class ctx{sampleRate=16000;audioWorklet={addModule(){}};resume(){}createMediaStreamSource(){return {connect(){}}}async close(){closed=true}}
class node{constructor(){nodes.push(this);let Proc=Function('AudioWorkletProcessor','let P;function registerProcessor(k,c){P=c};'+workletSource+';return P')(class{port={postMessage:data=>holder.port.onmessage({data})}});let holder=this;this.proc=new Proc();this.port={postMessage:data=>Promise.resolve().then(()=>this.proc.port.onmessage({data}))}}connect(){}disconnect(){}}
class blob{constructor(x,o){this.data=x[0];this.type=o.type}}
const capture=createCapture(nav,ctx,class {},node,blob)
const stop=await capture(async(who,buffer,more)=>{await ready;outputs.push([who,buffer.data.byteLength,more])},x=>{err=x},()=>{},only,o=>frames.push(o))
const run=(steps,vol)=>{for(let i=0;i<steps;i++)for(let node of nodes)node.proc.process([[new Float32Array(128).fill(vol)]],[[new Float32Array(128)]])}
run(overload?9000:1100,0.04)
if(!overload){run(80,0);run(60,0.1)}
const closing=stop();check(sources.every(t=>t.readyState==='ended'));check(outputs.length===0);gate();const status=await closing;
check(closed);check(frames.length>0)
if(overload){check(err.includes('cheia'));check(outputs.length===8)}else{check(!err&&!status);check(outputs.length===nodes.length*3);check(outputs[0][1]===256044&&outputs[0][2]);check(outputs.at(-1)[2]===false);check(outputs.at(-1)[0]==='Meu microfone')}
strict.ok(n>=6)
}
test('Prévia, sessão e captura simuladas',async()=>{
 const prevDoc=globalThis.document,prevWindow=globalThis.window
 try{
   await testUI();await ihc();await newUI();await localTests();await audioTests();await audioTests(false);await audioTests(true,true)
 }finally{
   if(prevDoc===undefined)delete globalThis.document;else globalThis.document=prevDoc
   if(prevWindow===undefined)delete globalThis.window;else globalThis.window=prevWindow
 }
})

async function ihc(){
 const {click,type,assert}=await driver()
 await click('profile:0')
 assert('data-action="fullscreen"',false);assert('Tela cheia',false)
 await click('sample');await click('create')
 type('speech','O material chega amanhã.')
 await click('home');assert('Há uma fala sem registrar')
 await click('stayDraft');assert('O material chega amanhã.')
 await click('home');await click('registerDraft');assert('Minhas reuniões')
 await click('dashboardSample');await click('ata');assert('Ata da reunião');assert('Copiar texto')
}
