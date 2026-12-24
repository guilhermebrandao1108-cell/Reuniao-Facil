import test from 'node:test'
import assert from 'node:assert/strict'
import {batchAt,simulate,fixture,intervals,classify,score} from '../scripts/benchmark-gemini.mjs'

test('Lotes conservam todas as falas, omitem silêncio e incluem a cauda',()=>{
 for(const i of intervals){
  const batches=batchAt(fixture,i,120)
  assert.deepEqual(batches.flatMap(x=>x.entries.map(e=>e.id)),fixture.map(e=>e.id))
  assert.ok(batches.every(b=>b.entries.length&&b.entries.every(e=>e.at<=b.at)))
  assert.ok(batches.every(b=>b.context.every(e=>e.at<=b.entries[0].at&&e.id!==b.entries[0].id)))
 }
 assert.equal(batchAt([{id:1,at:63}],30,65)[0].at,65)
 assert.deepEqual(batchAt([],30,3600),[])
})
test('Espera inclui fila de processamento e duas chamadas extras',()=>{
 assert.deepEqual(simulate([{at:1},{at:11}],10,20,12),{interval:10,calls:2,total:4,meanSec:22,p95Sec:23,maxSec:23})
})
test('Cliente usa API real com chave em cabeçalho e sem divulgar gabarito',async()=>{
 const b=batchAt(fixture,30,120)[0]
 const rows=b.entries.map(e=>({id:e.id,i:e.topic,kind:e.kind}))
 let calls=0
 const r=await classify(b,{key:'teste',transport:async(url,options)=>{
  calls++
  assert.match(url,/^https:\/\/generativelanguage.googleapis.com\/v1beta\/models\/gemini-3.5-flash-lite:generateContent$/)
  assert.equal(options.headers['x-goog-api-key'],'teste')
  assert.equal(options.redirect,'error')
  const request=JSON.parse(options.body)
  const payload=JSON.parse(request.contents[0].parts[0].text)
  assert.ok(payload.newEntries.every(e=>!Object.hasOwn(e,'topic')&&!Object.hasOwn(e,'kind')))
  return {ok:true,json:async()=>({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify({results:rows})}]}}],usageMetadata:{promptTokenCount:210,candidatesTokenCount:80}})}
 }})
 assert.equal(calls,1)
 assert.equal(r.input,210)
 assert.equal(score(b.entries,r.rows).exact,b.entries.length)
 await assert.rejects(()=>classify(b,{key:'teste',transport:async()=>({ok:false,status:429})}),/429/)
 await assert.rejects(()=>classify(b,{key:'teste',transport:async()=>({ok:true,json:async()=>({candidates:[{finishReason:'STOP',content:{parts:[{text:'{"results":[]}'}]}}]})})}),/Quantidade/)
})
test('A métrica distingue falsas decisões e decisões omitidas',()=>{
 const actual=fixture.map(e=>({id:e.id,i:e.topic,kind:e.kind}))
 actual[0].kind='decision';actual[3].kind='discussion'
 const s=score(fixture,actual)
 assert.equal(s.falseDecision,1);assert.equal(s.missedDecision,1)
 assert.equal(s.exact,fixture.length-2)
})
