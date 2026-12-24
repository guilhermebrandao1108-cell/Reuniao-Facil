import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {setImmediate as tick} from 'node:timers/promises'
const file=readFileSync(new URL('../piloto/Pauta-Voz.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
let events={},view='',state,stores=[],area={addEventListener(k,f){events[k]=f},contains(){return true},set innerHTML(v){view=v},querySelector(){return null}},root={hasAttribute:k=>k==='data-standalone',querySelector:k=>k==='[data-app]'?area:{}}
const blobs=new Map(),nodes=[]
const localFile=!process.argv.includes('--http')
let ctx={encodeURIComponent,document:{getElementById(){return root}},window:{location:{protocol:localFile?'file:':'http:'},addEventListener(){}},localStorage:{getItem(){return state},setItem(k,v){state=v}},Blob,console,clearTimeout,setTimeout,TextEncoder,Float32Array,Int16Array,URL:{createObjectURL(blob){const name='blob:'+blobs.size;blobs.set(name,blob);return name},revokeObjectURL(name){blobs.delete(name)}}}
const devices={getUserMedia(){return stream('mic')},getDisplayMedia(){return stream('Meet')}}
function stream(who){
 let t={who,readyState:'live',stop(){this.readyState='ended'},getSettings:()=>({displaySurface:'browser'})};stores.push(t)
 return {getTracks:()=>[t],getAudioTracks:()=>[t],getVideoTracks:()=>[{...t}]}
}
let Proc
ctx.window.AudioContext=class{sampleRate=16000;audioWorklet={async addModule(name){const prefix='data:text/javascript;charset=utf-8,'
 if(localFile)assert.ok(name.startsWith(prefix),'Chrome bloqueia o módulo de áudio blob:null no HTML local')
 const processor=localFile?decodeURIComponent(name.slice(prefix.length)):await blobs.get(name).text()
 assert.equal(processor.replaceAll('\r\n','\n').trim(),readFileSync(new URL('../public/pauta-worklet.js',import.meta.url),'utf8').replaceAll('\r\n','\n').trim())
 runInNewContext(processor,{registerProcessor:(k,p)=>{Proc=p},AudioWorkletProcessor:class{port={}}})}};async resume(){};createMediaStreamSource(){return {connect(){}}};async close(){}}
ctx.window.AudioWorkletNode=class{
 constructor(){nodes.push(this);let p=this.p=new Proc();this.port={postMessage:data=>p.port.onmessage({data})};p.port.postMessage=data=>this.port.onmessage({data})}
 connect(){} disconnect(){}
}
ctx.window.MediaStream=class{}
ctx.navigator=ctx.window.navigator={mediaDevices:devices}
ctx.window.Worker=ctx.Worker=class{
 constructor(url,options){
  assert.equal(options?.type??'classic','classic','O piloto aberto por arquivo precisa de um worker clássico')
  this.url=url;this.source=blobs.get(url).text()
 }
 async postMessage(data){
  if(data.type==='prepare'){
   assert.ok(blobs.has(this.url),'O arquivo do worker deve existir durante a inicialização')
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
assert.equal(blobs.size,0)
const html=readFileSync(new URL('../piloto/Pauta-Voz.html',import.meta.url),'utf8')
const css=readFileSync(new URL('../app/style.css',import.meta.url),'utf8').trim()
assert.equal(html.match(/<style>([\s\S]*?)<\/style>/)?.[1].trim(),css,'Os dois frontends devem usar o mesmo CSS')
assert.match(css,/color-scheme:only light/)
assert.doesNotMatch(css,/color-scheme:light dark|light-dark\(/)
for(const [,hex] of css.matchAll(/#([a-f0-9]{3,8})\b/gi)){
 const [red,green,blue]=hex.length<=4?[...hex]:hex.match(/../g)
 assert.ok(red===green&&green===blue,'Cor fora da escala de cinza #'+hex)
}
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
console.log((localFile?'Arquivo':'HTTP')+' HTML OK | modelo simulado | Meet e microfone | 1 trecho | decisão e ata | captura desligada')
