;(()=>{
const $=id=>document.getElementById(id)
const node=(tag,s)=>{const n=document.createElement(tag);n.textContent=s;return n}
const diz=(id,v)=>$(id).textContent=v
const msg=t=>diz('msg',t)
const tempo=s=>[Math.floor(s/60),Math.floor(s%60)].map(x=>String(x).padStart(2,'0')).join(':')
let eu,r,comeco,timer,parar,preparando,abortar,voo,erro=false,salvando=Promise.resolve(),falha=false,finalizando=false,ativo=false,ultima=0
const estados={pendente:'Pendente',discutido:'Discutido',aprovado:'Aprovado',condicional:'Condicional',cancelado:'Cancelado',conflito:'Conflito',revisao:'Revisar'}
function ver(id){
 for(const k of ['entrada','inicio','sala','resumo'])$(k).hidden=k!==id
 $('sair').hidden=!eu||eu.local||id==='sala'
 window.scrollTo(0,0)
}
async function api(url,method='GET',data){
 const resp=await fetch(url,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(40000)})
 const v=await resp.json()
 if(!resp.ok){
  if(resp.status===401&&ativo){erro=true;abortar?.abort()}
  throw Error(v.erro||'Falha no servidor.')
 }
 return v
}
const botao=(id,f)=>$(id).onclick=async()=>{
 $(id).disabled=true;msg('')
 try{await f()}catch(e){msg(e.message);diz('andamento',e.message)}finally{$(id).disabled=false}
}
function editar(t=''){
 const div=node('div',''),i=node('input',''),b=node('button','Remover')
 div.className='linha';i.type='text';i.maxLength=240;i.setAttribute('aria-label','Tópico');i.value=t
 b.className='alt';b.onclick=()=>div.remove();div.append(i,b);$('editor').append(div)
}
function pauta(topicos){
 $('edicao').hidden=false;$('editor').replaceChildren();topicos.forEach(editar)
}
function salvar(){
 const reuniao=r,sala=structuredClone(r.sala)
 diz('salvo','Salvando…')
 salvando=salvando.then(async()=>{
  try{
   const atualizado=await api('/api/reunioes/'+reuniao.id,'PUT',{versao:reuniao.versao,sala})
   reuniao.versao=atualizado.versao
   falha=false;diz('salvo',eu.local?'Temporário · exporte antes de fechar o terminal':'Salvo no PostgreSQL')
  }catch(e){falha=true;msg('Não foi possível salvar. '+e.message);diz('salvo','Alterações não salvas')}
 })
 return salvando
}
async function inicio(){
 await salvando
 if(falha&&!confirm('Há alterações não salvas. Sair assim mesmo?'))return
 falha=false;ver('inicio');$('lista').replaceChildren()
 const lista=await api('/api/reunioes')

 function filtrar(){
 const termo=$('busca').value.toLocaleLowerCase().trim(),modo=$('filtro').value
 let qtd=0,abertas=0,atrasos=0
 $('lista').replaceChildren()
 for(const item of lista){
  const sala=item.sala||{},t=sala.tarefas||[],pend=t.filter(x=>!x.concluida),venc=t.filter(atrasada)
  if(modo==='aberta'&&sala.fim||modo==='fim'&&!sala.fim||modo==='tarefas'&&!pend.length||modo==='atraso'&&!venc.length)continue
  if(![sala.titulo,item.objetivo,...item.topicos,...t.flatMap(x=>[x.texto,x.responsavel])].join(' ').toLocaleLowerCase().includes(termo))continue
  qtd++;abertas+=pend.length;atrasos+=venc.length
  const a=node('article',''),b=node('button',item.sala?.fim?'Ver ata':'Retomar'),x=node('button','Excluir')
  a.className='linha';x.className='alt'
  b.onclick=async()=>{try{
    const atual=await api('/api/reunioes/'+item.id)
    if(atual.sala?.fim){r=atual;ata()}else abrir(atual)
  }catch(e){msg(e.message)}}
  x.onclick=async()=>{if(confirm('Excluir a reunião e suas falas?'))try{await api('/api/reunioes/'+item.id,'DELETE');lista.splice(lista.indexOf(item),1);filtrar()}catch(e){msg(e.message)}}
  const titulo=node('b',sala.titulo||item.objetivo)
  titulo.append(node('small',[item.criadaEm&&new Date(item.criadaEm).toLocaleDateString('pt-BR'),sala.fim?'Encerrada':'Em andamento',tempo(sala.segundos||0),pend.length?pend.length+' em aberto':'',venc.length?venc.length+' em atraso':''].filter(Boolean).join(' · ')))
  a.append(titulo,b,x);$('lista').append(a)
 }
 diz('contagem',qtd?'Reuniões · '+qtd+'   /   Tarefas abertas · '+abertas+'   /   Atrasadas · '+atrasos:lista.length?'Nenhuma reunião com esses filtros.':'Suas reuniões aparecerão aqui.')
 }
 $('busca').oninput=$('filtro').onchange=filtrar
 filtrar()
 return true
}
function desenhar(){
 const s=r.sala
 const foco=document.activeElement?.dataset?.controle
 diz('cobertura','Pauta · '+s.itens.filter(i=>!['pendente','revisao'].includes(i.estado)).length+'/'+s.itens.length)
 $('itens').replaceChildren()
 s.itens.forEach((i,n)=>{
  const div=node('div',''),sel=node('select','')
  div.className='item'
  sel.setAttribute('aria-label',r.topicos[n])
  for(const [k,v] of Object.entries(estados))sel.add(new Option(v,k))
  sel.value=i.estado
  const check=node('input','')
  check.type='checkbox';check.checked=!['pendente','revisao'].includes(i.estado)
  check.dataset.controle='check'+n;sel.dataset.controle='estado'+n
  check.setAttribute('aria-label','Discutido · '+r.topicos[n])
  check.onchange=()=>{
   sel.value=check.checked?'discutido':'pendente'
   sel.onchange()
  }
  sel.onchange=()=>{
   if(i.estado==='aprovado'&&!confirm('Remover a aprovação da ata?')){sel.value=i.estado;check.checked=true;return}
   s.itens[n]={estado:sel.value,manual:true,evidencias:sel.value==='pendente'?[]:i.evidencias}
   desenhar();salvar()
  }
  const titulo=node('label','');titulo.className='topico'
  titulo.append(check,node('b',r.topicos[n]));div.append(titulo,sel)
  if(i.manual){
   const auto=node('button','Reativar IA');auto.className='alt'
   auto.onclick=()=>{i.manual=false;s.cursor=Math.min(s.cursor,Math.max(0,s.falas.length-1));desenhar();salvar()}
   div.append(auto)
  }
  for(const id of i.evidencias){
   const f=s.falas.find(x=>x.id===id);if(f)div.append(node('small',tempo(f.segundo)+' · '+f.autor+' — '+f.texto))
  }
  $('itens').append(div)
 })
 if(foco)Array.from($('itens').querySelectorAll('[data-controle]')).find(el=>el.dataset.controle===foco)?.focus({preventScroll:true})
 diz('ia',s.chamadas+' análises · '+s.tokens+' tokens informados')
}
function transcricao(f){
 $('falas').append(node('small',tempo(f.segundo)+' · '+f.autor),node('p',f.texto))
 $('falas').scrollTop=$('falas').scrollHeight
}
function relogio(){return Math.floor((Date.now()-comeco)/1000)}
function fala(autor,texto,segundo,fim){
 if(!ativo||!texto.trim())return
 const s=r.sala
 s.segundos=relogio()
 const f={id:s.falas.length,autor,texto:texto.trim(),segundo:Math.max(0,segundo)}
 if(Number.isFinite(fim)&&fim>=f.segundo)f.fim=fim
 s.falas.push(f);transcricao(f);salvar()
}
function analisar(){
 if(voo)return voo
 const s=r.sala,n=s.falas.length
 if(n<=s.cursor)return
 if(!eu.decision||!$('aceito').checked){erro=true;diz('andamento','Sem IA. Revise os tópicos manualmente.');return}
 ultima=Date.now();diz('andamento','Decision 2 está analisando as falas…')
 const fim=Math.min(n,s.cursor+16),lote=s.falas.slice(Math.max(0,fim-24),fim)
 const novas=new Set(s.falas.slice(s.cursor,fim).map(f=>f.id))
 voo=api('/api/analisar','POST',{topicos:r.topicos,falas:lote,novas:fim-s.cursor}).then(d=>{
  s.chamadas++;s.tokens+=d.tokens||0
  d.itens.forEach((x,i)=>{
   const anterior=s.itens[i]
   if(anterior.manual||x.estado==='pendente'||!x.evidencias.some(id=>novas.has(id)))return
   if(anterior.estado==='conflito')return
   if(x.estado==='revisao'&&!['pendente','revisao'].includes(anterior.estado))return
   if(anterior.estado==='aprovado'){
    if(x.estado==='discutido'||(x.estado==='condicional'&&!x.evidencias.includes(anterior.evidencias.at(-1))))return
    if(x.estado==='aprovado'&&!x.evidencias.some(id=>anterior.evidencias.includes(id))){
     const texto=id=>s.falas.find(f=>f.id===id)?.texto.toLowerCase().replace(/[.,!]+$/,'').trim()
     if(texto(anterior.evidencias.at(-1))===texto(x.evidencias.at(-1)))return
     x={...x,estado:'conflito'}
    }
   }
   if(anterior.estado==='cancelado'&&x.estado==='discutido')return
   const provas=anterior.estado==='revisao'?[]:anterior.evidencias
   s.itens[i]={...x,evidencias:[...new Set([...provas,...x.evidencias])]}
  })
  for(const c of d.categorias||[]){
   const f=lote.find(x=>x.id===c.id)
   if(f&&!f.categoria)f.categoria=c.categoria
  }
  for(const item of s.itens)for(const id of item.evidencias){
   const f=lote.find(x=>x.id===id);if(f)delete f.categoria
  }
  s.cursor=fim;erro=false;desenhar();salvar()
  diz('andamento','Atualizado às '+tempo(relogio())+' · confira as falas abaixo.')
 }).catch(e=>{erro=true;diz('andamento',e.message+' Falas preservadas. Use Analisar agora para tentar de novo.')}).finally(()=>{voo=null})
 return voo
}
function abrir(d){
 r=d;const s=r.sala||={}
 s.titulo||=r.objetivo.slice(0,90);s.falas||=[];s.itens||=r.topicos.map(()=>({estado:'pendente',evidencias:[]}))
 s.chamadas||=0;s.tokens||=0;s.segundos||=0;s.cursor||=0
 comeco=Date.now()-s.segundos*1000;ultima=Date.now();ativo=true;erro=false;finalizando=false
 $('objetivo').value='';$('edicao').hidden=true;$('falas').replaceChildren();s.falas.forEach(transcricao)
 $('texto').value='';$('manual').open=false;diz('tempo',tempo(s.segundos))
 diz('andamento',eu.decision&&$('aceito').checked?'Decision 2 · somente quando houver novas falas.':'Análise automática desligada. Marque manualmente.')
 diz('som','Use somente falas fictícias com permissão dos participantes. Na primeira vez, aguarde o download do Whisper. Para o Meet, compartilhe a aba com áudio.')
 desenhar();ver('sala');salvar()
 timer=setInterval(()=>{
  s.segundos=relogio();diz('tempo',tempo(s.segundos))
  if(!erro&&!finalizando&&!voo&&Date.now()-ultima>=Number($('ritmo').value)*1000)analisar()
 },500)
}
let drenando
function desligar(){
 return drenando??=desligarUmaVez().finally(()=>{drenando=null})
}
async function desligarUmaVez(){
 if(preparando){abortar?.abort();await preparando.catch(()=>{})}
 const fn=parar;parar=null
 try{if(fn)await fn()}finally{
  $('nivel').value=0;$('fonte').disabled=false;diz('ouvir',$('fonte').value==='mic'?'Iniciar microfone':'Capturar Meet')
 }
}
$('fonte').onchange=()=>diz('ouvir',$('fonte').value==='mic'?'Iniciar microfone':'Capturar Meet')
$('ouvir').onclick=async()=>{
 if(drenando||finalizando)return
 if(parar||preparando){await desligar().catch(e=>diz('som',e.message));return}
 $('fonte').disabled=true;diz('ouvir','Cancelar preparação')
 abortar=new AbortController()
 const offset=(Date.now()-comeco)/1000
 try{
  preparando=window.capturar($('fonte').value,(a,t,s,f)=>fala(a,t,offset+s,offset+f),x=>diz('som',x),v=>$('nivel').value=v,abortar.signal)
  parar=await preparando;diz('ouvir','Parar captura')
 }catch(e){diz('som',e.message);$('fonte').disabled=false;$('fonte').onchange()}finally{preparando=null}
}
window.addEventListener('rf-captura-encerrada',async e=>{await desligar().catch(()=>{});diz('som',e.detail.motivo||'Captura encerrada.')})
window.addEventListener('pagehide',()=>abortar?.abort())
window.addEventListener('beforeunload',e=>{if(ativo||falha){e.preventDefault();e.returnValue=''}})
botao('analisar',async()=>{if(r.sala.falas.length===r.sala.cursor)return diz('andamento','Aguardando uma fala nova.');await analisar()})
botao('registrar',()=>{fala('Você',$('texto').value,relogio());$('texto').value=''})
function hoje(){
 const d=new Date()
 return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
const atrasada=t=>!t.concluida&&t.prazo&&t.prazo<hoje()
function acao(nome,fn){
 const b=node('button',nome);b.className='alt';b.onclick=fn;return b
}
function escolha(nome,opcoes,valor){
 const e=node('select','');e.setAttribute('aria-label',nome)
 for(const [k,v] of opcoes)e.add(new Option(v,k))
 e.value=String(valor);return e
}
function atualizar(){window.mostrarAta($('ata'),r);return salvar()}
function tarefas(){
 const lista=$('pendentes');lista.replaceChildren()
 r.sala.tarefas.forEach((t,n)=>{
  const a=node('article',''),c=node('input',''),l=node('label','')
  a.className='linha';c.type='checkbox';c.checked=t.concluida
  c.onchange=()=>{t.concluida=c.checked;tarefas();atualizar()}
  l.append(c,node('span',' '+t.texto),node('small',[t.responsavel,t.prazo?.split('-').reverse().join('/'),atrasada(t)?'Em atraso':''].filter(Boolean).join(' · ')))
  a.append(l,acao('Excluir',()=>{if(confirm('Excluir esta tarefa?')){r.sala.tarefas.splice(n,1);tarefas();atualizar()}}))
  lista.append(a)
 })
}
botao('criarTarefa',async()=>{
 const texto=$('tarefa').value.trim()
 if(!texto)return $('tarefa').focus()
 if(!$('prazo').reportValidity())return
 r.sala.tarefas.push({texto,responsavel:$('dono').value.trim(),prazo:$('prazo').value,concluida:false})
 $('tarefa').value=$('dono').value=$('prazo').value=''
 tarefas();await atualizar()
})
function revisarItens(){
 const s=r.sala,lista=$('edItens');lista.replaceChildren()
 s.itens.forEach((item,i)=>{
  const a=node('article',''),sel=escolha('Estado de '+r.topicos[i],Object.entries(estados),item.estado)
  const evidencia=escolha('Evidência de '+r.topicos[i],[['','Manter evidências atuais'],...s.falas.map(f=>[f.id,tempo(f.segundo)+' · '+f.autor+' — '+f.texto.slice(0,100)])],'')
  a.className='linha'
  const aviso=node('small','')
  aviso.setAttribute('role','status')
  a.append(node('b',r.topicos[i]),sel,evidencia,acao('Aplicar',()=>{
   const ids=sel.value==='pendente'?[]:evidencia.value===''?item.evidencias:[Number(evidencia.value)]
   if(sel.value==='aprovado'&&ids.length!==1){aviso.textContent='Selecione a fala que confirma a decisão.';return}
   Object.assign(item,{manual:true,estado:sel.value,evidencias:ids});delete item.confianca
   aviso.textContent='Aplicado à ata';atualizar()
  }),aviso)
  lista.append(a)
 })
}
function revisarFalas(){
 const s=r.sala,lista=$('edFalas');lista.replaceChildren()
 if(!s.falas.length)lista.textContent='Nenhuma fala registrada.'
 for(const f of s.falas){
  const a=node('article',''),autor=node('input',''),texto=node('textarea',''),aviso=node('small','')
  autor.type='text';autor.maxLength=160;autor.value=f.autor;autor.setAttribute('aria-label','Participante')
  texto.value=f.texto;texto.maxLength=12000;texto.setAttribute('aria-label','Fala')
  const cat=escolha('Categoria',[['','Pela evidência'],['pauta','Na pauta'],['desvio','Desvio da pauta'],['util','Assunto extra útil'],['ocioso','Ociosidade indicada'],['rever','A revisar']],f.categoria||'')
  const top=escolha('Vincular a tópico',[[-1,'Sem vínculo adicional'],...r.topicos.map((t,i)=>[i,t])],f.topico??-1)
  aviso.setAttribute('role','status')
  a.className='linha'
  a.append(node('b',tempo(f.segundo)),autor,cat,top,texto,acao('Salvar trecho',()=>{
   if(!autor.value.trim()||!texto.value.trim()){aviso.textContent='Informe o participante e a fala.';return}
   let alterou=false
   if(f.texto!==texto.value.trim())for(const it of s.itens)if(it.evidencias.includes(f.id)){
    it.estado='revisao';it.manual=true;delete it.confianca;alterou=true
   }
   Object.assign(f,{autor:autor.value.trim(),texto:texto.value.trim(),topico:Number(top.value)})
   if(cat.value)f.categoria=cat.value;else delete f.categoria
   if(alterou)revisarItens()
   else for(const op of $('edItens').querySelectorAll('select:nth-child(3) option'))if(op.value===String(f.id))op.textContent=tempo(f.segundo)+' · '+f.autor+' — '+f.texto.slice(0,100)
   aviso.textContent=alterou?'Trecho atualizado. Confira as decisões sinalizadas.':'Trecho atualizado.'
   atualizar()
  }),aviso)
  lista.append(a)
 }
}
$('revisarFalas').ontoggle=()=>{if($('revisarFalas').open&&!$('edFalas').childNodes.length)revisarFalas()}
$('revisarItens').ontoggle=()=>{if($('revisarItens').open&&!$('edItens').childNodes.length)revisarItens()}
function ata(){
 r.sala.tarefas||=[]
 $('tarefa').value=$('dono').value=$('prazo').value=''
 $('revisarItens').open=$('revisarFalas').open=false
 $('edItens').replaceChildren();$('edFalas').replaceChildren();tarefas()

 ver('resumo');$('titulo').value=r.sala.titulo
 window.mostrarAta($('ata'),r)
}
botao('encerrar',async()=>{
 if($('texto').value.trim()){msg('Registre ou apague a fala digitada antes de encerrar.');return}
 finalizando=true;$('ouvir').disabled=$('registrar').disabled=$('analisar').disabled=true
 try{
  await desligar();await voo
  const s=r.sala
  while(!erro&&s.cursor<s.falas.length)await analisar()
  if(s.cursor<s.falas.length&&!confirm('Ainda há falas sem análise. Encerrar e revisar pela transcrição?'))return
  if(s.itens.some(i=>['conflito','revisao'].includes(i.estado))&&!confirm('Há itens pendentes de revisão. Mantê-los sinalizados na ata?'))return
  ativo=false;clearInterval(timer);s.segundos=Math.max(s.segundos,Math.ceil((Date.now()-comeco)/1000));s.fim=true
  await salvar();ata()
 }finally{finalizando=false;$('ouvir').disabled=$('registrar').disabled=$('analisar').disabled=false}
})
$('titulo').onchange=()=>{r.sala.titulo=$('titulo').value.trim()||r.objetivo.slice(0,90);$('titulo').value=r.sala.titulo;atualizar()}
botao('voltar',inicio)
botao('proxima',async()=>{
 const tops=[...new Set([...r.topicos.filter((_,i)=>!['aprovado','cancelado'].includes(r.sala.itens[i].estado)),...r.sala.tarefas.filter(t=>!t.concluida).map(t=>t.texto.slice(0,240))])]
 if(!tops.length)return msg('Não há pendências para a próxima pauta.')
 if(!await inicio())return
 $('objetivo').value=tops.join('. ').slice(0,4000);pauta(tops.slice(0,30))
 if(tops.length>30||tops.join('. ').length>4000)msg('Confira o rascunho. O objetivo comporta 4.000 caracteres e a pauta aceita até 30 tópicos.')
})
$('aceito').onchange=()=>$('gerar').disabled=!eu.gemini||!$('aceito').checked
botao('gerar',async()=>{
 const objetivo=$('objetivo').value
 if(!objetivo.trim()||!$('aceito').checked)return msg('Preencha o objetivo e confirme a autorização.')
 const d=await api('/pauta','POST',{objetivo})
 if(objetivo===$('objetivo').value&&$('aceito').checked&&$('sala').hidden)pauta(d.valor)
})
botao('add',()=>editar())
botao('iniciar',async()=>{
 const objetivo=$('objetivo').value,topicos=[...$('editor').querySelectorAll('input')].map(i=>i.value)
 abrir(await api('/api/reunioes','POST',{objetivo,topicos}))
})
botao('sair',async()=>{await api('/sair','POST',{});location.replace('/')})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
api('/api/eu').then(u=>{
 eu=u;diz('perfil',u.local?'Teste local · só dados fictícios · histórico apagado ao fechar o servidor':u.email)
 if(!u.gemini){msg('Gemini indisponível. Escreva o objetivo e edite os tópicos abaixo.');pauta([''])}
 return inicio()
}).catch(e=>{if(eu||location.search)msg(eu?e.message:'Não foi possível entrar com o Google.')})
})()
