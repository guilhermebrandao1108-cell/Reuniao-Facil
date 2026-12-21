import test from 'node:test'
import assert from 'node:assert/strict'
import {engine} from '../app/engine.mjs'
import {mount,renderParts} from '../app/room.mjs'
function setup(t,denied=false){
 let store=null,view='',starts=0,closed=0,handler,justMe
 const events={},notice={classList:{toggle(){}}},area={set innerHTML(text){view=text},get innerHTML(){return view},querySelector(){return null},addEventListener(k,f){events[k]=f},removeEventListener(){},contains(){return true}}
 const root={hasAttribute:x=>x==='data-standalone',querySelector:s=>s==='[data-app]'?area:notice}
 globalThis.localStorage={getItem(){return store},setItem(k,v){store=v}}
 globalThis.window={navigator:{mediaDevices:{getUserMedia(){},getDisplayMedia(){}}},AudioContext:class{},AudioWorkletNode:class{},Worker:class{},addEventListener(){},removeEventListener(){}}
 globalThis.document={activeElement:null}
 let ops={ready:true,prepare:async cb=>cb(133),cancel(){},capture:async(send,fail,levels,only)=>{
   starts++;justMe=only;if(denied)throw Error('Captura não autorizada.')
   handler=send;return async()=>{closed++;return ''}
 },req:async(path,method,wav)=>{assert.equal(path,'audio');return {text:wav.value}}}
 const exit=mount(root,ops,engine(),renderParts)
 t.after(()=>{exit();delete globalThis.window;delete globalThis.document;delete globalThis.localStorage})
 const click=async action=>{
   assert.ok(view.includes('data-action="'+action+'"'),action+' ausente')
   events.click({target:{closest:()=>({dataset:{action}})}})
   await new Promise(r=>setImmediate(r))
 }
 return {click,view:()=>view,stats:()=>[starts,closed,justMe],say:(text,who='Meu microfone',more=false)=>handler(who,{size:64044,value:text},more,Date.now()+4000),data:()=>JSON.parse(store).meetings[0]}
}
for(const mic of [true,false])test(mic?'Voz no navegador · microfone':'Voz no navegador · Meet e microfone',async t=>{
 const d=setup(t),{click}=d
 for(const a of ['sample','create','prepareVoice',mic?'micOnly':'capture'])await click(a)
 assert.equal(d.stats()[0],0)
 assert.match(d.view(),/O que foi dito\?/);assert.doesNotMatch(d.view(),/data-action="fullscreen"/)
 await click('audio')
 assert.deepEqual(d.stats(),[1,0,mic]);assert.match(d.view(),/Parar captura/)
 await d.say('Ainda não','Meu microfone',true)
 await d.say('aprovamos a verba de quinze mil reais para o lançamento.')
 assert.ok(!d.data().items[0].answer)
 await d.say('Aprovamos a verba de R$ 25 mil.',mic?'Meu microfone':'Meet')
 assert.ok(d.data().items[0].answer)
 await click('ata');assert.match(d.view(),/Discussão por assunto/);assert.match(d.view(),/25 mil/);assert.match(d.view(),/00:02/);assert.match(d.view(),/Parar captura/)
 await click('capture');assert.deepEqual(d.stats(),[1,1,mic])
 await d.say('Texto atrasado')
 assert.equal(d.data().entries.length,2)
 await click('room');await click('reopen:0');assert.ok(!d.data().items[0].answer)
})
test('Permissão recusada mantém a captura desligada',async t=>{
 const d=setup(t,true)
 for(const a of ['sample','create','prepareVoice','micOnly','audio'])await d.click(a)
 assert.match(d.view(),/Captura não autorizada/);assert.doesNotMatch(d.view(),/Parar captura/);assert.equal(d.data().entries.length,0)
})
