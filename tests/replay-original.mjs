// Reproduz a reunião pelo código de produção, sem carregar .env, abrir sockets ou executar o iniciador.
// Uso: node tests/replay-original.mjs [caminho-do-cmd]
// Referência da versão 0.9.1 para os 90 pares (fala, tópico) por cenário:
// base: checks FP=0 FN=10; decisões FP=0 FN=10. Com ruído: checks FP=29 FN=10; decisões FP=0 FN=10.
// Cada erro persistente conta em todos os instantes em que afeta o usuário.
// As respostas são simuladas. Os números não medem a qualidade do provedor real.
import assert from 'node:assert/strict'
import { readFileSync,writeFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const {topics,turns}=JSON.parse(readFileSync(new URL('reuniao-simulada.json',import.meta.url),'utf8'))
const external=process.argv[2]&&!process.argv[2].startsWith('--')
const source=readFileSync(external?process.argv[2]:new URL('../Abrir-Reuniao.cmd',import.meta.url),'utf8').replaceAll('\r\n','\n')
function between(text,start,end){
  const a=text.indexOf(start), b=text.indexOf(end,a+start.length)
  assert.ok(a>=0&&b>a,'Bloco ausente: '+start)
  return text.slice(a,b)
}
const ui=runInNewContext(between(source,'var recursos = ','var recurso = ')+';recursos["sala.js"]',{})
const backend=runInNewContext(between(source,'// auth/decision.mjs',source.includes('async function iniciarPainel()')?'async function iniciarPainel()':'// auth/iniciar.mjs')+';analisar',{performance,AbortSignal})
const front=between(ui,'function analisar(){','function abrir(d)')
const noop=()=>{}
const response=(choice,confidence=.95)=>({type:'choice',choice,confidence})

// Respostas hipotéticas definidas manualmente em cada mudança de evidência.
// Número da fala (base 1), tópico (base 0), estado atribuído pelo provedor.
const claims=[
  [4,0,'discutido'],[5,0,'discutido'],[6,1,'condicional'],[7,0,'aprovado'],
  [8,1,'discutido'],[9,1,'aprovado'],[11,2,'discutido'],[12,2,'discutido'],
  [13,2,'condicional'],[14,2,'aprovado'],[15,3,'discutido'],[16,3,'discutido']
]
// Alterações deliberadas à resposta apenas no instante indicado.
const noisy=[
  [1,2,'discutido'],[1,4,'discutido'],[3,0,'discutido'],[5,0,'aprovado'],
  [10,4,'discutido'],[13,2,'aprovado'],[16,3,'aprovado'],[18,4,'discutido']
]
async function replay(name,errors,meet=false){
  const frames=[]
  const s={falas:[],itens:topics.map(()=>({estado:'pendente',evidencias:[]})),cursor:0,chamadas:0,tokens:0}
  const r={topicos:topics,sala:s}
  const transport=async(_,options)=>{
    const {questions}=JSON.parse(options.body)
    const n=s.falas.length,answers={}
    topics.forEach((_,i)=>{
      const [turn,,state]=errors.find(([a,b])=>a===n&&b===i)??claims.findLast(([a,b])=>a<=n&&b===i)??[0,i,'pendente']
      const sourceId=turn?'f'+(turn-1):'nenhuma'
      assert.ok(Object.hasOwn(questions['fonte_'+i].criteria,sourceId))
      answers['tema_'+i]=response(state)
      answers['fonte_'+i]=response(sourceId)
    })
    for(const key of Object.keys(questions))if(key.startsWith('classe_'))answers[key]=response('rever')
    return {ok:true,json:async()=>({answers})}
  }
  const api=async(_,method,{topicos,falas,novas})=>backend('simulada',topicos,falas,transport,novas)
  const analyze=runInNewContext(front+';analisar',{r,api,voo:null,eu:{decision:true},$:()=>({checked:true}),erro:false,ultima:0,diz:noop,desenhar:noop,salvar:noop,tempo:noop,relogio:noop})
  const failures=[],metrics={checksFP:0,checksFN:0,decisionsFP:0,decisionsFN:0}
  for(const [id,t] of turns.entries()){
    s.falas.push({id,autor:meet&&t.who!=='Lia'?'Meet':t.who,texto:t.text,segundo:id*8})
    await analyze()
    assert.equal(s.cursor,id+1,'Erro no processamento da fala '+(id+1))
    frames.push(structuredClone(s.itens))
    for(const [i,{estado}] of s.itens.entries()){
      const done=['discutido','aprovado','condicional','cancelado','conflito'].includes(estado)
      const approved=estado==='aprovado'
      const problems=[]
      if(done!==t.done.includes(i))problems.push(done?'checksFP':'checksFN')
      if(approved!==t.decisions.includes(i))problems.push(approved?'decisionsFP':'decisionsFN')
      for(const key of problems)metrics[key]++
      if(problems.length)failures.push({fala:id+1,tema:i,estado,problems})
    }
  }
  if(!external)assert.deepEqual(failures,[])
  if(process.argv.includes('--demo')&&name==='ruido'){
    const template=readFileSync(new URL('../painel/demo.html',import.meta.url),'utf8')
    const data=JSON.stringify({topics,turns:turns.map(({who,text})=>({who,text})),frames}).replaceAll('<','\\u003c')
    writeFileSync(new URL('../docs/index.html',import.meta.url),template.replace('/*DADOS*/null',()=>data))
  }
  return {name,comparacoes:topics.length*turns.length,metrics,primeirosErros:failures.filter((f,i)=>failures.findIndex(x=>x.tema===f.tema&&x.problems.join()===f.problems.join())===i),final:s.itens.map(it=>it.estado)}
}
console.log(JSON.stringify([await replay('base',[]),await replay('ruido',noisy),...external?[]:[await replay('Meet',noisy,true)]],null,2))
