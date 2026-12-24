;(() => {
  const estados = new Map(Object.entries({
    pendente: 'Sem discussão', discutido: 'Discutido, sem decisão', condicional: 'Aprovação condicional',
    aprovado: 'Aprovado', cancelado: 'Decisão cancelada', conflito: 'Decisões conflitantes', revisao: 'Revisar'
  }))
  function tempo(valor) {
    if (!Number.isFinite(valor) || valor < 0) return '—'
    const s = Math.floor(valor)
    return [...(s >= 3600 ? [Math.floor(s/3600)] : []), Math.floor(s/60)%60, s%60]
      .map(n => String(n).padStart(2, '0')).join(':')
  }
  function lista(v) { return Array.isArray(v) ? v : [] }
  const categorias = new Map(Object.entries({
    pauta:'Na pauta', util:'Assunto extra útil', desvio:'Desvio da pauta',
    ocioso:'Ociosidade indicada', rever:'A revisar'
  }))
  function medir(falas,duracao,autor,categoria){
    const eventos=[], grupos=new Map(), totais=new Map(), ativos=new Map()
    const dur=Number.isFinite(duracao)&&duracao>0?duracao:null
    let ausentes=0,anterior=0,coberto=0,sobreposto=0
    for (const f of falas){
      const inicio=f.segundo, fim=Math.min(dur??Infinity,f.fim)
      if(!Number.isFinite(inicio)||inicio<0||!Number.isFinite(f.fim)||fim<=inicio){ausentes++;continue}
      const c=categoria(f)
      eventos.push([inicio,c,1],[fim,c,-1])
      // As falas estão em ordem cronológica. Some apenas o avanço de cada origem.
      const g=grupos.get(autor(f))||{s:0,fim:0,n:0}
      g.s+=Math.max(0,fim-Math.max(g.fim,inicio))
      g.fim=Math.max(g.fim,fim);g.n++
      grupos.set(autor(f),g)
    }
    for(const [t,c,d] of eventos.sort((a,b)=>a[0]-b[0])){
      const delta=t-anterior
      if(ativos.size&&delta>0){
        const k=ativos.size>1?'rever':ativos.keys().next().value
        totais.set(k,(totais.get(k)||0)+delta)
        if(ativos.size>1)sobreposto+=delta
        coberto+=delta
      }
      const n=(ativos.get(c)||0)+d
      if(n)ativos.set(c,n);else ativos.delete(c)
      anterior=t
    }
    return {grupos,totais,dur,ausentes,coberto,sobreposto}
  }
  function novo(pai, tipo, valor, classe) {
    const no = document.createElement(tipo)
    if (classe) no.className = classe
    if (valor != null) no.textContent = String(valor)
    pai.append(no)
    return no
  }
  const css = `
  .rfata{font:15px/1.55 system-ui,sans-serif;color:#141414;background:white;overflow-wrap:anywhere;text-align:left;font-variant-numeric:tabular-nums;min-width:0}
  .rfata .ra-head,.rfata .ra-flex{display:flex;align-items:center;gap:10px 20px;justify-content:space-between;flex-wrap:wrap}
  .rfata .ra-head{margin-bottom:15px;border-top:2px solid #111;padding-top:18px}
  .rfata .ra-head strong{font:600 clamp(25px,3.5vw,37px)/1.15 Georgia,serif;letter-spacing:-.025em;max-width:100%}
  .rfata h3{font-size:20px;letter-spacing:-.04em;margin:26px 0 10px}
  .rfata .ra-muted{color:#505050;font-size:14px;white-space:pre-wrap}
  .rfata .ra-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,132px),1fr));gap:15px;margin-top:20px;padding:18px 0;border-block:1px solid #ccc}
  .rfata .ra-grid b{display:block;font-size:25px;line-height:1.25;letter-spacing:-.035em}
  .rfata .ra-topic{border-top:1px solid #ccc;padding:14px 0;break-inside:avoid}
  .rfata .ra-tag{font-size:13px;border:1px solid #777;padding:3px 8px;border-radius:6px}
  .rfata .ra-ok{background:#111;color:#fff;border-color:#111}
  .rfata .ra-quote{border-left:2px solid #aaa;padding-left:12px;margin:12px 0 4px;white-space:pre-wrap}
  .rfata .ra-meter{height:5px;background:#eee;margin:5px 0 12px}
  .rfata .ra-meter div{background:#171717;height:100%}
  .rfata summary{font-weight:600;cursor:pointer;padding:14px 0}
  .rfata details select,.rfata details input[type=search]{display:block;margin:8px 0;border:1px solid #aaa;padding:9px 12px;border-radius:6px;background:white;color:#111;width:100%;max-width:100%;font:inherit}
  .rfata details{margin-top:16px;border-top:1px solid #aaa}
  .rfata .ra-actions{display:flex;gap:10px;flex-wrap:wrap}
  .rfata .ra-actions button{font:600 14px system-ui;padding:10px 15px;border-radius:6px;border:1px solid #111;background:#111;color:white;cursor:pointer}
  .rfata .ra-actions button+button{background:white;color:#111}
  `
  window.mostrarAta = function mostrarAta(container, reuniao) {
    const sala = reuniao.sala || {}
    const titulo = sala.titulo || 'Ata da reunião'
    const falas = lista(sala.falas).filter(f=>typeof f?.texto==='string'&&f.texto.trim()).sort((a,b) => (a.segundo||0)-(b.segundo||0))
    const fontes = new Map(), identificadas = new Map(), usadas = new Set()
    const autor = f => f.autor || 'Origem desconhecida'
    const horario=f=>tempo(f.segundo)+(Number.isFinite(f.fim)&&f.fim>f.segundo?'–'+tempo(f.fim):'')
    const trecho = f => '[' + horario(f) + '] ' + autor(f) + ' — ' + f.texto
    for (const f of falas) {
      fontes.set(autor(f), (fontes.get(autor(f)) || 0)+1)
      if (f.id != null) identificadas.set(f.id, f)
    }
    const itens = lista(reuniao.topicos).map((t, i) => {
      const dados = sala.itens?.[i] || {}
      const estado = estados.has(dados.estado) ? dados.estado : dados.estado ? 'revisao' : 'pendente'
      const provas = [...new Set(lista(dados.evidencias))].map(id => identificadas.get(id)).filter(Boolean).sort((a,b)=>a.segundo-b.segundo)
      provas.forEach(f => usadas.add(f))
      return {t, estado, provas, manual:dados.manual}
    })
    const temas=new Map(falas.map(f=>[f,new Set(Number.isInteger(f.topico)&&f.topico>=0&&f.topico<itens.length?[f.topico]:[])]))
    itens.forEach((item,i)=>item.provas.forEach(f=>temas.get(f).add(i)))
    const categoria=f=>categorias.has(f.categoria)?f.categoria:usadas.has(f)?'pauta':'rever'
    const descrever=f=>[categorias.get(categoria(f)),...[...temas.get(f)].map(i=>itens[i].t)].join(' · ')
    const tempos=medir(falas,sala.segundos,autor,categoria)
    const contar = (...est) => itens.filter(i => est.includes(i.estado)).length
    const medidas = [
      ['Duração', tempo(sala.segundos)],
      ['Discutidos', contar('discutido','aprovado','condicional','cancelado','conflito')+' / '+itens.length],
      ['Aprovados', contar('aprovado')],
      ['Sem discussão', contar('pendente')],
      ['Para revisar', contar('revisao','conflito')]
    ]
    container.replaceChildren()
    const raiz = novo(container,'div',null,'rfata')
    novo(raiz,'style',css)
    const head = novo(raiz,'div',null,'ra-head')
    novo(head,'strong',titulo)
    const acoes = novo(head,'div',null,'ra-actions')
    const nota = texto => novo(raiz,'div',texto,'ra-muted')
    const texto = [titulo, reuniao.objetivo || '', '',...medidas.map(([k,v]) => k+' · '+v),'']
    function baixar(nome,conteudo,tipo) {
      const el = novo(acoes,'a')
      el.download = nome
      el.href = URL.createObjectURL(new Blob([conteudo],{type:tipo}))
      el.click()
      el.remove()
      setTimeout(()=>URL.revokeObjectURL(el.href),30000)
    }
    function botao(nome,fn) {
      const b = novo(acoes,'button',nome)
      b.type='button'
      b.onclick=fn
    }
    if (reuniao.objetivo && titulo !== reuniao.objetivo) nota(reuniao.objetivo)
    const grid = novo(raiz,'div',null,'ra-grid')
    for (const [k,v] of medidas) {
      const bloco = novo(grid,'div')
      novo(bloco,'b',v)
      novo(bloco,'div',k,'ra-muted')
    }
    if (contar('conflito','revisao')) nota('Confira os tópicos sinalizados antes de compartilhar a ata.')
    function metrica(nome,valor,fracao){
      const linha=novo(raiz,'div',null,'ra-flex')
      novo(linha,'b',nome);novo(linha,'div',valor)
      if(fracao!=null)novo(novo(raiz,'div',null,'ra-meter'),'div').style.width=Math.min(100,fracao*100)+'%'
      texto.push(nome+' — '+valor)
    }
    function explicar(s){nota(s);texto.push(s)}
    novo(raiz,'h3','Distribuição do tempo')
    texto.push('DISTRIBUIÇÃO DO TEMPO')
    const {grupos,totais,dur,ausentes,coberto,sobreposto}=tempos
    if(dur||coberto){
      const fatia=(nome,s)=>metrica(nome,tempo(s)+(dur?' · '+Math.round(100*s/dur)+'%':''),dur?s/dur:null)
      for (const [c,nome] of categorias) if(totais.has(c))fatia(nome,totais.get(c))
      if(dur)fatia(ausentes?'Sem duração atribuída':'Sem transcrição',Math.max(0,dur-coberto))
      if(sobreposto)explicar(tempo(sobreposto)+' com categorias simultâneas diferentes foram contados uma vez em “A revisar”.')
      explicar('Intervalos sem texto não comprovam silêncio nem ociosidade.')
    } else explicar('Ainda não há intervalos com duração mensurável.')
    if(ausentes)explicar('Trechos sem intervalo válido entram apenas na contagem de participação ('+ausentes+').')
    texto.push('','PAUTA')
    novo(raiz,'h3','Pauta e decisões')
    function citar(pai,f){
      const q=novo(pai,'div',null,'ra-quote')
      novo(q,'div',horario(f)+' · '+autor(f)+' · '+descrever(f),'ra-muted')
      novo(q,'div',f.texto)
    }
    itens.forEach(({t,estado,provas,manual},i) => {
      const bloco=novo(raiz,'div',null,'ra-topic'), linha=novo(bloco,'div',null,'ra-flex')
      const rotulo=estados.get(estado)+(manual?' · manual':'')
      novo(linha,'b',(i+1)+'. '+t)
      novo(linha,'span',rotulo,estado==='aprovado'?'ra-tag ra-ok':'ra-tag')
      texto.push('',(i+1)+'. '+t+' — '+rotulo)
      if (!provas.length && estado!=='pendente') {
        novo(bloco,'div','Sem trecho vinculado.','ra-muted')
        texto.push('Sem trecho vinculado.')
      }
      for (const f of provas) { citar(bloco,f); texto.push(trecho(f)) }
    })
    const tarefas=lista(sala.tarefas).filter(Boolean)
    if (tarefas.length) {
      novo(raiz,'h3','Ações e prazos')
      texto.push('','AÇÕES E PRAZOS')
      for (const a of tarefas) {
        const info=[a.concluida?'Concluída':'Em aberto',a.texto||a.titulo||a.descricao,a.responsavel,a.prazo].filter(Boolean).join(' · ')
        novo(raiz,'div',info,'ra-topic');texto.push(info)
      }
    }
    novo(raiz,'h3','Participação por origem')
    if (!falas.length) nota('Ainda não há transcrição.')
    else {
      texto.push('','PARTICIPAÇÃO POR ORIGEM')
      explicar('Duração dos trechos com início e fim. Origens diferentes podem falar ao mesmo tempo. Uma aba do Meet pode reunir várias vozes.')
      for (const [origem,qtd] of fontes) {
        const g=grupos.get(origem)
        const valor=(g?tempo(g.s)+(g.n<qtd?' parcial':''):'Duração desconhecida')+' · '+qtd+' de '+falas.length+' trechos'
        metrica(origem,valor,g&&dur?g.s/dur:null)
      }
      const livres=falas.filter(f=>!temas.get(f).size)
      const detalhes=novo(raiz,'details')
      novo(detalhes,'summary','Transcrição completa · '+falas.length)
      const filtro=novo(detalhes,'input')
      filtro.type='search';filtro.placeholder='Buscar fala ou origem';filtro.setAttribute('aria-label',filtro.placeholder)
      const tema=novo(detalhes,'select')
      tema.setAttribute('aria-label','Filtrar por tópico')
      novo(tema,'option','Todos os tópicos').value=''
      itens.forEach((item,i)=>{novo(tema,'option',item.t).value=String(i)})
      const cat=novo(detalhes,'select')
      cat.setAttribute('aria-label','Filtrar por categoria')
      novo(cat,'option','Todas as categorias').value=''
      for(const [k,nome] of categorias)novo(cat,'option',nome).value=k
      const seletor=novo(detalhes,'label')
      const soltas=novo(seletor,'input');soltas.type='checkbox'
      seletor.append(' Somente trechos sem vínculo ('+livres.length+')')
      novo(detalhes,'div','Um trecho sem vínculo pode complementar um tópico.','ra-muted')
      const listaFalas=novo(detalhes,'div')
      const normalizar=s=>s.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      function atualizar(){
        listaFalas.replaceChildren()
        const chave=normalizar(filtro.value.trim())
        for (const f of soltas.checked?livres:falas) {
          if(tema.value!==''&&!temas.get(f).has(Number(tema.value)))continue
          if(cat.value&&categoria(f)!==cat.value)continue
          if (normalizar(trecho(f)+' '+descrever(f)).includes(chave)) citar(listaFalas,f)
        }
        if (!listaFalas.childElementCount) novo(listaFalas,'div','Nenhum resultado.','ra-muted')
      }
      filtro.oninput=cat.onchange=atualizar
      tema.onchange=()=>{soltas.checked=false;atualizar()}
      soltas.onchange=()=>{tema.value='';atualizar()}
      detalhes.ontoggle=()=>{if(detalhes.open) atualizar()}
    }
    if (Number.isFinite(sala.chamadas)) nota('Análises · '+sala.chamadas+(Number.isFinite(sala.tokens)?'   /   Tokens · '+sala.tokens.toLocaleString('pt-BR'):''))
    botao('Baixar ata',()=>baixar('ata.txt',texto.join('\n'),'text/plain;charset=utf-8'))
    if (falas.length) botao('Baixar transcrição',()=>baixar('transcricao.txt',falas.map(f=>trecho(f)+' · '+descrever(f)).join('\n'),'text/plain;charset=utf-8'))
  }
})()
