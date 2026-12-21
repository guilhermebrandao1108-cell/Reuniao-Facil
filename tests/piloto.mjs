import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {setImmediate as tick} from 'node:timers/promises'
const file=readFileSync(new URL('../piloto/Pauta-Voz.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
let events={},view='',state,stores=[],area={addEventListener(k,f){events[k]=f},contains(){return true},set innerHTML(v){view=v},querySelector(){return null}},root={hasAttribute:k=>k==='data-standalone',querySelector:k=>k==='[data-app]'?area:{}}
const blobs=new Map(),nodes=[]
let ctx={document:{getElementById(){return root}},window:{addEventListener(){}},localStorage:{getItem(){return state},setItem(k,v){state=v}},Blob,console,clearTimeout,setTimeout,TextEncoder,Float32Array,Int16Array,URL:{createObjectURL(blob){const name='blob:'+blobs.size;blobs.set(name,blob);return name},revokeObjectURL(name){blobs.delete(name)}}}
const devices={getUserMedia(){return stream('mic')},getDisplayMedia(){return stream('Meet')}}
function stream(who){
 let t={who,readyState:'live',stop(){this.readyState='ended'},getSettings:()=>({displaySurface:'browser'})};stores.push(t)
 return {getTracks:()=>[t],getAudioTracks:()=>[t],getVideoTracks:()=>[{...t}]}
}
let Proc
ctx.window.AudioContext=class{sampleRate=16000;audioWorklet={async addModule(name){runInNewContext(await blobs.get(name).text(),{registerProcessor:(k,p)=>{Proc=p},AudioWorkletProcessor:class{port={}}})}};async resume(){};createMediaStreamSource(){return {connect(){}}};async close(){}}
ctx.window.AudioWorkletNode=class{
 constructor(){nodes.push(this);let p=this.p=new Proc();this.port={postMessage:data=>p.port.onmessage({data})};p.port.postMessage=data=>this.port.onmessage({data})}
 connect(){} disconnect(){}
}
ctx.window.MediaStream=class{}
ctx.navigator=ctx.window.navigator={mediaDevices:devices}
ctx.window.Worker=ctx.Worker=class{
 constructor(url){this.source=blobs.get(url).text()}
 async postMessage(data){
  if(data.type==='prepare'){
   let src=await this.source
   let self=this.self={location:{origin:'null'},postMessage:data=>this.onmessage({data})}
   const mock={env:{backends:{onnx:{wasm:{}}}},pipeline:async(task,id,opts)=>{
    assert.equal(id,'onnx-community/whisper-base')
    return async (samples,config)=>{assert.equal(config.language,'portuguese');assert.ok(samples.length>12000);return {text:'Aprovamos a verba de R$ 25 mil.'}}
   }}
   runInNewContext(src.replace("await import(base+'transformers.min.js')",'mock'),{self,mock})
  }
  await this.self.onmessage({data})
 }
}
runInNewContext(file,ctx)
let click=async action=>{assert.ok(view.includes('data-action="'+action+'"'),action);events.click({target:{closest:()=>({dataset:{action}})}});await tick();await tick()}
for(const a of ['sample','create','prepareVoice','capture','audio'])await click(a)
assert.equal(nodes.length,2)
for(let i=0;i<235;i++){
 nodes[0].p.process([[new Float32Array(128).fill(i<145?.045:0)]],[[new Float32Array(128)]])
 nodes[1].p.process([[new Float32Array(128)]],[[new Float32Array(128)]])
}
await tick();await tick()
await click('capture');await click('ata')
let m=JSON.parse(state).meetings[0]
assert.equal(m.entries.length,1)
assert.equal(m.entries[0].who,'Meet')
assert.ok(m.items[0].answer.includes('25 mil'))
assert.ok(view.includes('Discussão por assunto'))
assert.ok(stores.every(x=>x.readyState==='ended'))
console.log('HTML OK | modelo simulado | Meet e microfone | 1 trecho | decisão e ata | captura desligada')
