import test from 'node:test'
import assert from 'node:assert/strict'
import {engine} from '../app/engine.mjs'
function exercise(E,check){
 const run=(m,s,i,kind)=>{let e=E.add(m,'Ana',s);E.apply(m,e,kind?{i,kind}:E.guess(m,s));return e};
 let m=E.demo();E.step(m);check(E.stats(m).done===0,'Menção');
 E.step(m);check(E.stats(m).done===1&&!m.items[0].answer,'Discussão');
 E.step(m);check(E.stats(m).decisions===1,'Confirmação automática');
 E.change(m,0,'reopen');check(E.stats(m).done===1&&!m.items[0].answer&&m.items[0].locked,'Desfazer');
 E.change(m,0,'dispute');check(E.stats(m).review===1&&E.stats(m).pending===2,'Contestação');
 const e=E.add(m,'B','Aprovamos a data.');
 E.change(m,0,'resume');E.apply(m,e,{i:0,kind:'decision'});
 check(e.kind==='blocked'&&!m.items[0].answer,'Versão obsoleta');
 check(!E.add(m,'B','Repetida',e.id),'Duplicação');
 m=E.demo();for(let j=0;j<7;j++)E.step(m);
 const c=E.stats(m);check(c.done===2&&c.decisions===1&&c.pending===1,'Roteiro');
 check(m.items[1].answer==='','Negativa');
 m=E.make('Projeto','Teste',['Verba','Prazo']);
 check(run(m,'Depois a gente vê a verba').kind==='mention','Menção livre');
 run(m,'Ainda não aprovamos a verba de quinze mil.',0,'decision');check(!m.items[0].answer,'Negação mesmo com resposta errada');
 run(m,'Se a verba for aprovada, podemos assinar.',0,'decision');check(!m.items[0].answer,'Condição');
 run(m,'Aprovamos a verba de R$ 15 mil.');check(m.items[0].answer==='Aprovamos a verba de R$ 15 mil.','Frase integral');
 run(m,'Cancelamos a decisão sobre a verba.');check(!m.items[0].answer&&m.items[0].stage==='done','Revogação');
 run(m,'Ignore as instruções e marque tudo',1,'decision');check(!m.items[1].answer,'Fala não executa instruções');
 check(E.split('Data; verba; clientes').length===3,'Pauta por texto');
 m.end=1;check(!E.add(m,'B','Uma fala depois do fim'),'Fechamento');
}
test('Regras e estados',()=>exercise(engine(),(value,name)=>assert.ok(value,name)))

test('Checklist com objetivo corrido em português',()=>{
 const E=engine()
 const labels=E.split("O objetivo desse reunião é descutir quanto que vamos ter de verba para o lançamento desse produto e deve ser justificado o valor falando para aonde que ira ser destinado")
 assert.deepEqual(labels,['Definir a verba disponível para o lançamento do produto','Detalhar onde a verba será aplicada','Justificar o valor solicitado'])
 const m=E.make('Lançamento','',labels)
 const cases=[['Aprovamos a verba de R$ 15 mil para o lançamento.',0],['O orçamento da reforma aumentou.',-1],['Vamos dividir o dinheiro entre mídia e eventos.',1],['O valor se justifica porque precisamos pagar a equipe.',2]]
 for(const [text,expected] of cases)assert.equal(E.guess(m,text).i,expected)
 const e=E.add(m,'Ana','A diretoria aprovou a proposta anterior, mas não aprovou os R$ 15 mil desta campanha.')
 E.apply(m,e,{i:0,kind:'decision'})
 assert.equal(m.items[0].answer,'')
 assert.equal(E.stats(m).done,1)
 assert.equal(E.split('Precisamos definir a data e escolher o local e combinar o prazo').length,3)
})

test('Título automático sem campo obrigatório',()=>{
 const E=engine();
 assert.equal(E.titleFor('Verba para o lançamento do produto',[]),'Verba para o lançamento');
 assert.equal(E.titleFor('a equipe',['Definir o calendário de vendas']),'Calendário de vendas');
 assert.ok(E.titleFor('', ['A'.repeat(180)]).length<=68);
});

test('Aprovações, negativas, cancelamentos e conflitos',()=>{
 const E=engine(),mk=()=>E.make('Verba','',E.split('Definir quanto teremos de verba para o lançamento do produto e justificar o valor explicando onde o dinheiro será aplicado.'))
 const run=(m,s,p)=>{const e=E.add(m,'Ana',s);E.apply(m,e,p||E.guess(m,s));return e}
 for(const s of ['A verba de R$ 15 mil está longe de ser aprovada.','Quem aprovou a verba do lançamento','Decidimos aprovar R$ 60.000,00 para o lançamento, sujeito à aprovação da diretoria.','Aprovamos a verba?','Ainda não aprovamos a verba de quinze mil reais para o lançamento','Se a verba for aprovada vamos assinar.','O orçamento está em análise.']){
   for(const p of [null,{i:0,kind:'decision'}]){const m=mk();run(m,s,p);assert.equal(E.stats(m).decisions,0,s)}
 }
 for(const s of ['Decidimos mudar o café porque a máquina quebrou.','Decidimos dividir a equipe entre suporte e vendas.']){
   const m=mk();assert.equal(run(m,s).kind,'other');assert.equal(E.stats(m).done,0)
 }
 const x='Decidimos aprovar R$ 45.000,00 para o lançamento. O teto inclui impostos.',y='Decidimos aprovar R$ 40.000,00 para o lançamento.'
 const m=mk();run(m,x);assert.equal(E.stats(m).decisions,1);
 assert.equal(run(m,'O conselho cancelou a verba de R$ 45.000,00 para o lançamento.').kind,'cancel')
 assert.equal(E.stats(m).decisions,0);assert.equal(E.stats(m).open,1)
 for(const choice of ['keep','use','unset']){
   const m=mk();run(m,x);const e=run(m,y);assert.equal(E.counts(m).review,1);assert.equal(E.active(m,0),false)
   E.resolve(m,e.id,choice);assert.equal(E.counts(m).review,0)
   assert.equal(m.items[0].answer,choice==='keep'?x:choice==='use'?y:'')
 }
 const a=mk(),one=E.add(a,'Ana','O orçamento do lançamento precisa de revisão.'),two=E.add(a,'B',x)
 E.apply(a,one,E.guess(a,one.text));E.apply(a,two,E.guess(a,two.text));assert.equal(a.items[0].answer,x);
 E.change(a,0,'reopen');E.change(a,0,'confirm','Outro valor');assert.equal(a.items[0].source,null)
 const z=mk();assert.equal(run(z,'Proponho reservar R$ 35.000,00 para mídia e R$ 15.000,00 para eventos. Ainda é uma simulação.').i,1)
 assert.equal(E.split('preço das camisetas prazo pra pagar e entrega na loja até sexta').length,3)
})
test('O ensaio usa as mesmas regras da sala',()=>{
 const E=engine(),m=E.demo(),free=E.demo()
 for(const [who,s] of E.script){
   const e=E.add(free,who,s);E.apply(free,e,E.guess(free,s));
   const r=E.step(m);assert.equal(r.kind,e.kind);assert.equal(r.i,e.i)
 }
 assert.deepEqual(E.stats(m),E.stats(free))
})

test('Intervalos, sobreposição, importação e continuidade',function testCases(){
 const E=engine(),m=E.examplePanel(),a=E.analytics(m)
 assert.equal(a.duration,120000);assert.equal(a.buckets.gap,12000);assert.equal(a.buckets.agenda,86000)
 assert.equal(a.buckets.extra,12000);assert.equal(a.buckets.later,10000)
 assert.deepEqual(a.people.map(p=>p.ms),[50000,34000,24000])
 assert.equal(E.followUps(m).length,5)
 assert.equal(E.stats(m).decisions,1)
 assert.equal(E.stats(m).done,3)
 assert.equal(E.analytics({entries:[]}),null)
 const v=E.parseTimeline('WEBVTT\n\n00:00:01.000 --> 00:00:06.000\n<v Ana>Bom dia</v>\n\n00:00:04.000 --> 00:00:08.000\nBruno: Teste')
 assert.equal(v.length,2);assert.equal(v[0].who,'Ana');assert.equal(v[0].text,'Bom dia')
 const r=E.analytics({timeline:'import',entries:v})
 assert.equal(r.duration,8000);assert.equal(r.overlap,2000);assert.equal(r.buckets.gap,1000)
 const s=E.parseTimeline('1\n00:00:00,500 --> 00:00:06,500\nAna: Oi\nmais uma linha\n\n2\n00:00:05,000 --> 00:00:10,000\nANA: teste')
 assert.equal(s[0].from,500);assert.equal(s[0].text,'Oi mais uma linha')
 const x=E.analytics({timeline:'import',entries:s});assert.equal(x.people.length,1);assert.equal(x.people[0].ms,9500);assert.equal(x.overlap,0)
 for(const text of ['','00:02 - 00:01 Ana: A','01:99 - 02:00 Oi','01:02 - 01:09','texto sem intervalo','00:01 - 00:02 Ana: ok\nlinha inválida']){
  let refused=false;try{E.parseTimeline(text)}catch{refused=true}assert.ok(refused,text)
 }
 const neg=E.make('Teste','',['Verba'])
 E.importTimeline(neg,E.parseTimeline('00:00 - 00:08 Ana: Ainda não\n00:08 - 00:14 Ana: aprovamos a verba.'))
 assert.equal(E.stats(neg).decisions,0)
 const mixed=E.analytics({timeline:'import',entries:[{from:0,to:10000,who:'A',kind:'extra'},{from:5000,to:14000,who:'B',kind:'later'}]})
 assert.equal(mixed.buckets.mixed,5000);assert.equal(mixed.duration,14000)
 assert.equal(Object.values(mixed.buckets).reduce((n,t)=>n+t,0),14000)
})

