import {engine} from './engine.mjs'
function renderParts(E,S,local){
 const m=S.meetings.find(x=>x.id===S.id), {esc,btn,badge}=S;
 const nav=(v,t)=>btn(v,icon(v==='ata'?'minutes':v)+t,'',`aria-pressed="${S.view===v}"`)
 const group=items=>`<div class="flex switch">${items.join('')}</div>`
 const report=S.view==='report'
function icon(key){
 const paths={
  home:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2',
  desk:'M3 3h7v9H3zM14 3h7v5h-7zM3 16h7v5H3zM14 12h7v9h-7z',
  arrow:'M4 12h16m-7-7 7 7-7 7',
  plus:'M5 12h14M12 5v14',
  log:'M4 5h16v12H9l-5 4zM8 9h8m-8 4h5',
  room:'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4',
  report:'M4 20V4m0 16h17M9 15v-4m5 4V5m5 10V8',
  minutes:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4',
  exit:'M10 4H4v16h6m4-4 4-4-4-4m4 4H8',
  play:'M5 4v16l14-8z', check:'M3 6l2 2 4-5m3 3h9M3 16l2 2 4-5m3 3h9',
  dots:'M8 12h.1M12 12h.1M16 12h.1',
  clock:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18m0 5v4l3 2',
  help:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18m-3-6a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3h.01'
 }
 return `<svg class="pi" aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]||paths.check}"/></svg>`
}
function wave(){
 // Unequal peaks keep the motif legible even at the narrowest desktop width.
 const peaks=[[.12,.045,.28],[.26,.052,.56],[.42,.07,1],[.54,.027,.4],[.63,.045,.73],[.78,.05,.35],[.87,.025,.18]]
 const lines=Array.from({length:87},(_,i)=>{
   const t=i/86
   const envelope=peaks.reduce((a,[center,width,height])=>a+height*Math.exp(-(((t-center)/width)**2)),0)
   const y=(1+envelope*(21+16*Math.abs(Math.cos(31*t))+6*Math.sin(i*7.5))).toFixed(1)
   return `M${2+i*4} -${y}V${y}`
 })
 return `<svg class="pwave" aria-hidden="true" viewBox="0 -46 348 92"><path d="${lines.join('')}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"/></svg>`
}
function bar(){
 const item=(act,txt,key,active=false)=>btn(act,icon(key)+'<span>'+txt+'</span>','railitem',active?'aria-current="page"':'')
 const brand=`<div class="word"><span class="sig">${icon('room')}</span>Pauta</div>`
 const who=local?S.email:S.profile?'Bruno':'Ana'
 const nav=S.auth?`<nav class="rail" aria-label="Menu principal">
 ${brand}<div class="railbody">
 ${btn('newDraft',icon('plus')+'<span>Nova reunião</span>','bright newmeeting')}
 ${item('home','Reuniões','home',S.view==='home')}
 ${item('desk','Painel geral','desk',S.view==='desk')}
 <div class="railcap">Explorar</div>
 ${item('dashboardSample','Painel de exemplo','report')}
 ${item('demo','Simular reunião','play')}
 </div>
 <div class="railfoot">
 ${local?item('account','Minha conta','help',S.view==='account'):''}
 <div class="identity"><span class="avatar">${esc((who||'P')[0].toUpperCase())}</span><div class="usercopy"><b>${esc(who)}</b><span>${local?'Conta local':'Perfil de teste'}</span></div>${btn('logout',icon('exit'),'ghost leave',`aria-label="${local?'Sair':'Trocar perfil'}" title="${local?'Sair':'Trocar perfil'}"`)}</div>
 </div></nav>`:''
 const crumb=!S.auth?'Acesso':m?'Reunião':S.view==='desk'?'Painel geral':S.view==='account'?'Minha conta':new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})
 return `<div class="shell ${S.auth?'':'signedout'}">${nav}<div class="surface"><header class="top"><div class="trail">${brand}${S.auth?`<span class="where">${m?btn(S.originView==='desk'?'desk':'home',S.originView==='desk'?'Painel geral':'Minhas reuniões','ghost compact'):icon(S.view==='desk'?'desk':'home')} <span class="sep">/</span> ${crumb.charAt(0).toUpperCase()+crumb.slice(1)}</span>`:''}</div>
 <div class="actions">${S.auth?btn('navmenu',icon('desk')+' Menu','mobileMenu',`aria-expanded="${!!S.menu}"`):''}${!local?badge('Demonstração','subtle'):''}</div></header>
 ${S.auth&&S.menu?`<nav class="quick" aria-label="Menu">${item('home','Reuniões','home')}${item('desk','Painel geral','desk')}${item('dashboardSample','Painel de exemplo','report')}${item('demo','Simular reunião','play')}${local?item('account','Minha conta','help'):''}${item('logout',local?'Sair':'Trocar perfil','exit')}</nav>`:''}`
}
function minutesTab(){
 return `<section class="box document"><div class="bar ledger"><h2 class="section">Ata da reunião</h2><div class="actions">${btn('copyMinutes','Copiar texto')}${local||S.standalone?btn('download','Baixar ata','bright'):''}</div></div><article data-minutes class="line copies">${esc(minutes())}</article></section>${m.end?followPanel():''}`
}
function safety(){
 return `${S.guard?`<section class="pending" role="alert"><b>Há uma fala sem registrar</b><p>${esc(S.speech)}</p><div class="actions">${btn('registerDraft','Registrar e continuar','bright')}${btn('stayDraft','Continuar editando')}${btn('dropDraft','Descartar fala','danger ghost')}</div></section>`:''}
 ${S.disputeIndex!=null&&m?.items[S.disputeIndex]?.answer?`<section class="pending" role="alert"><b>Contestar este assunto remove a decisão da ata.</b><p>${esc(m.items[S.disputeIndex].answer)}</p><div class="actions">${btn('confirmDispute','Contestar e remover','danger')}${btn('cancelDispute','Cancelar')}</div></section>`:''}`
}
 const focusNames={agenda:'Na pauta',extra:'Extra relevante',later:'Para depois',detour:'Desvio',review:'Revisar',other:'Sem classificação',mixed:'Sobreposição',gap:'Sem transcrição',note:'Notas'}
 const stampOf=e=>e.from!=null?E.stamp(e.from)+' – '+E.stamp(e.to):time(e.at)
 function topicBreakdown(){
 const rows=m.items.map((a,i)=>{
   const entries=m.entries.filter(e=>e.i===i&&E.category(e)==='agenda');
   const timed=E.analytics({entries})
   return {a,i,entries,ms:timed?timed.duration-(timed.buckets.gap||0):0}
 }).filter(x=>x.entries.length)
 if(!rows.length)return ''
 const max=Math.max(1,...rows.map(x=>x.ms))
 return `<div class="box"><div class="bar"><h3 class="section">Tempo por assunto</h3><p class="sm">Abra um assunto para ver as falas vinculadas. Os tempos podem se sobrepor.</p></div>${rows.map(({a,i,entries,ms})=>`<div class="line grow"><div class="ledger"><b>${esc(a.label)}</b>${btn('topic:'+i,(S.topic===i?'Ocultar':'Ver')+' · '+(ms?E.stamp(ms):entries.length+' registros'),'compact')}</div>${ms?`<div class="progress2"><span style="width:${ms*100/max}%"></span></div>`:''}</div>${S.topic===i?entries.map(record).join(''):''}`).join('')}</div>`
}
function allTime(meetings){
 const summary=meetings.map(x=>E.analytics(x)).filter(Boolean)
 if(!summary.length)return ''
 const total=summary.reduce((sum,a)=>sum+a.duration,0)
 const sum=k=>summary.reduce((n,a)=>n+(a.buckets[k]||0),0)
 return `<section class="box bar form"><div class="ledger"><h3 class="section">Tempo analisado</h3>${badge(E.stamp(total),'subtle')}</div>
 <div class="sm">Reuniões com horários · ${summary.length} de ${meetings.length}</div>
 <div class="timeline" role="img" aria-label="Distribuição do tempo analisado">${Object.keys(focusNames).filter(k=>sum(k)).map(k=>`<span class="band-${k}" style="flex:${sum(k)}"></span>`).join('')}</div>
 <div class="focuslist">${Object.entries(focusNames).filter(([k])=>sum(k)).map(([k,label])=>`<div class="ledger"><span>${label}</span><b>${E.stamp(sum(k))}</b></div>`).join('')}</div></section>`
}
function logPanel(){
 const norm=v=>String(v||'').toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const all=m.entries.slice().reverse(),key=norm(S.needle).trim(),names=[...new Set(all.map(e=>e.who))]
 const list=all.filter(e=>(!S.byVoice||e.who===S.byVoice)&&(!key||norm([e.text,e.who,m.items[e.i]?.label].join(' ')).includes(key)))
 return `<div class="box"><div class="bar"><h3 class="section">Falas · ${list.length} de ${all.length}</h3>
 <div class="flex"><label class="grow">Pesquisar<input data-in="search" value="${esc(S.search)}" placeholder="Assunto, nome ou palavra"></label>
 <label class="grow">Participante<select data-in="byVoice"><option value="">Todos</option>${names.map(name=>`<option ${S.byVoice===name?'selected':''} value="${esc(name)}">${esc(name)}</option>`).join('')}</select></label>
 ${btn('search','Buscar','compact')}${S.needle||S.byVoice?btn('resetSearch','Limpar','ghost compact'):''}</div></div>
 ${list.map(record).join('')||'<div class="line">Nenhuma fala encontrada.</div>'}</div>`
}
function analyticsPanel(){
 const a=E.analytics(m)
 if(!a)return ''
 const pct=n=>(100*n/a.duration).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%'
 const keyList=Object.keys(focusNames).filter(k=>a.buckets[k])
 const summary=keyList.map(k=>focusNames[k]+' '+E.stamp(a.buckets[k])).join(' · ')
 const total=a.people.reduce((sum,x)=>sum+x.ms,0);
 const selected=S.segment||''
 const records=selected?m.entries.filter(e=>E.category(e)===selected&&e.to>e.from):[]
 return `<section class="box timing">
 <div class="bar tempo"><div class="flex apart"><h3 class="section">Como o tempo foi usado</h3>${badge(m.examplePanel?'Exemplo fictício':m.timeline==='import'?'Transcrição importada':'Estimativa do áudio','subtle')}</div>
 <div class="ledger"><span><b class="lead">${E.stamp(a.duration)}</b> de duração analisada</span><b>${pct(a.buckets.agenda||0)} na pauta</b></div>
 <div class="timeline" role="img" aria-label="${esc(summary)}">${a.timeline.map(s=>`<span class="band-${s.group} ${selected&&s.group!==selected?'dimmed':''}" style="flex:${s.len}"></span>`).join('')}</div>
 <div class="ledger sm"><span>${E.stamp(a.start)}</span><span>${E.stamp(a.end)}</span></div>
 <div class="focuslist">${keyList.map(k=>`<button type="button" class="cursor-interaction focusrow" data-action="segment:${k}" aria-pressed="${selected===k}"><i class="band-${k}"></i><span>${focusNames[k]}</span><b>${E.stamp(a.buckets[k])}</b></button>`).join('')}</div>
 <div class="sm">${m.timeline==='import'?'Intervalos da transcrição.':'Do primeiro ao último trecho de áudio transcrito, com pausas curtas incluídas.'} As lacunas podem incluir silêncio ou falhas de registro.${a.timed<m.entries.length?' Apenas registros com início e fim entram no cálculo.':''}</div></div>
 ${selected&&a.buckets[selected]?`<div class="drill"><div class="line ledger wide"><b>${focusNames[selected]}</b>${btn('segment:'+selected,'Fechar','ghost compact')}</div>${['gap','mixed'].includes(selected)?a.timeline.filter(x=>x.group===selected).map(x=>`<div class="line">${E.stamp(x.at)} – ${E.stamp(x.at+x.len)}</div>`).join(''):records.map(record).join('')}</div>`:''}
 <div class="people"><div class="bar"><h3 class="section">Tempo por participante</h3><p class="sm">Participação no total de tempo atribuído às vozes.${a.overlap?' Falas simultâneas por '+E.stamp(a.overlap)+'.':''} ${m.timeline==='import'?'Os nomes vêm da transcrição.':'O Meet agrupa as vozes remotas por fonte.'}</p></div>
 ${a.people.map(p=>`<div class="line"><div class="ledger"><b>${esc(p.name)}</b><span>${E.stamp(p.ms)} · ${Math.round(100*p.ms/total)}% · ${p.count} ${p.count===1?'fala':'falas'}</span></div><div class="progress2"><span style="width:${100*p.ms/total}%"></span></div></div>`).join('')}
 </div></section>`
}
function recordTools(e){
 if(m.end||e.kind==='gap'||e.kind==='waiting')return ''
 const linked=e.i>=0&&m.items[e.i]
 const canLink=!linked&&['other','later','extra','detour','note'].includes(e.kind)
 const origin=e.sourceWho&&e.sourceWho!==e.who?`<span class="sm">Fonte original · ${esc(e.sourceWho)}</span>`:''
 if(S.fixId!==e.id)return `<div class="actions">${btn('adjust:'+e.id,'Revisar fala','ghost compact')}${origin}</div>`
 return `<div class="form hint">
 <label>Quem falou?<input data-in="speaker" maxlength="60" value="${esc(S.speaker)}"></label>
 ${canLink?`<label>Relacionar ao checklist<select data-in="linkTopic"><option value="">Manter classificação</option>${m.items.map((x,i)=>`<option value="${i}" ${String(i)===S.linkTopic?'selected':''}>${i+1}. ${esc(x.label)}</option>`).join('')}</select></label><p class="sm">Relacionar uma fala marca o assunto como discutido, sem confirmar uma decisão.</p>`:''}
 <div class="actions">${btn('fix:'+e.id,'Salvar revisão','bright compact')}${btn('nofix','Cancelar','ghost compact')}</div></div>`
}
function followPanel(){
 if(!m.end)return ''
 const items=E.followUps(m)
 if(!items.length)return ''
 return `<section class="box bar form">
 <div class="ledger"><h3 class="section">Próxima reunião</h3>${badge(items.length+' sugestões','subtle')}</div>
 <p class="sm">Retome assuntos sem decisão, temas para depois e ações em aberto. O rascunho pode ser editado antes de iniciar.</p>
 ${S.choosing?`<div>${items.map((x,i)=>`<label class="pick"><input type="checkbox" class="check" data-pick="${i}" ${S.picks.includes(i)?'checked':''}><span>${esc(x)}</span></label>`).join('')}</div>
 ${S.goal||S.draft.length?'<p>O novo rascunho substituirá o rascunho da tela inicial.</p>':''}
 <div class="actions">${btn('prepare',S.goal||S.draft.length?'Substituir rascunho':'Preparar pauta','bright')}${btn('follow','Cancelar','ghost')}</div>`:btn('follow','Selecionar pendências','bright')}</section>`
}
function importPanel(){
 if(m.entries.length||m.end||m.demo||S.mic||S.draining||S.starting)return ''
 if(!S.importing)return `<div>${btn('paste','Colar transcrição com horários','ghost compact')}</div>`
 return `<section class="box bar form">
 <div class="ledger"><h3 class="section">Importar falas</h3>${btn('closepaste','Cancelar','ghost compact')}</div>
 <p class="sm">Use uma linha por fala, como no exemplo abaixo, ou cole legendas SRT ou WebVTT simples. ${local?'A análise deste lote usa regras locais.':'Use dados fictícios. O histórico desta prévia é compartilhado.'}</p>
 <label>Transcrição<textarea data-in="transcript" rows="6" maxlength="120000" placeholder="00:00 - 00:12 Ana: Aprovamos a verba.&#10;00:14 - 00:25 Bruno: Vamos distribuir o dinheiro entre mídia e eventos.">${esc(S.transcript)}</textarea></label>
 <div class="actions">${btn('parse','Conferir falas','bright')}</div>
 ${S.previewRows?`<div class="hint"><b>${S.previewRows.length} falas · ${new Set(S.previewRows.map(x=>x.who)).size} nomes ou fontes</b><p>Do início até ${E.stamp(Math.max(...S.previewRows.map(x=>x.to)))}. A análise pode marcar a pauta e registrar decisões. Confira o resumo antes de encerrar.</p></div><div class="actions">${btn('import','Analisar e abrir resumo','bright')}</div>`:''}
 </section>`
}
function soundCheck(){
 if(!local||m.demo||m.end||S.starting||S.draining||S.mic||S.consent)return ''
 return `<div class="box bar"><div class="ledger"><h3 class="section">Antes de gravar</h3>${btn('soundcheck',S.checking?'Verificando…':'Verificar ambiente','compact',S.checking?'disabled':'')}</div>
 ${S.system?`<div class="checks">${S.system.map(([name,state])=>`<div class="ledger"><span>${esc(name)}</span><b>${esc(state)}</b></div>`).join('')}</div>`:''}
 <p class="sm">Testa os serviços locais e os recursos do navegador sem ligar o microfone. A permissão é pedida ao iniciar a captura.</p></div>`
}
 if(m)S.toText=minutes
 const row=(a,i)=>{
 const e=m.entries.find(e=>e.id===a.source),review=a.stage==='review',done=a.stage==='done',show=S.open===i;
 const control=(act,t,css='ghost compact')=>btn(act+':'+i,t,css,`aria-label="${esc(t)} · ${esc(a.label)}"`)
 return `<div class="line row">
 ${m.end||(report&&m.timeline!=='import')?'<span class="circle '+(done?'done':'')+'">'+(done?'✓':review?'?':i+1)+'</span>':'<label class="hit"><input type="checkbox" class="check" aria-label="Discutido · '+esc(a.label)+'" data-mark="'+i+'" '+(done?'checked':'')+'></label>'}
 <div class="grow"><div class="flex apart"><span class="item">${esc(a.label)}</span>${E.conflicts(m,i).length?badge('Em conflito','warn'):a.answer?badge('Decidido'):done?badge('Discutido'):review?badge('A revisar','warn'):badge('Pendente','subtle')}</div>
 ${a.answer?`<div class="notes">${E.conflicts(m,i).length?"Anterior · ":""}${esc(a.answer)}</div>`:done?'<span class="sm">Decisão em aberto</span>':''}
 ${!e&&a.answer?badge("Registro manual","subtle"):""}${e?`<div class="sm">${esc(e.who)} · ${stampOf(e)} · ${esc(e.mode)}${e.text===a.answer?'':'<br>“'+esc(e.text)+'”'}</div>`:''}
 ${m.end||(report&&m.timeline!=='import')?'':`<div class="actions">${done? (a.answer?control('reopen','Desfazer decisão'):control('write','Registrar decisão'))+control('dispute','Contestar ✓'):control('done',review?'Confirmar discussão':'Marcar discutido')+(review?control('pending','Manter pendente'):'')}</div>
 ${show?`<label>Decisão<input data-in="answer" value="${esc(S.answer)}" maxlength="350"></label><div class="flex">${control('confirm','Confirmar','bright')}${btn('close','Cancelar')}</div>`:''}
 ${a.locked?`<div class="actions"><span class="sm">Automação pausada</span>${control('resume','Reativar automático','compact')}</div>`:''}`}
 </div></div>`
 };
 function time(t){return new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}
 function agenda(){
 const c=E.stats(m);return `<div class="box"><div class="bar"><div class="flex apart"><h3 class="section">Pauta</h3><span class="sm">${c.done} de ${m.items.length} discutidos</span></div><div class="progress2"><span style="width:${100*c.done/Math.max(1,m.items.length)}%"></span></div></div>${m.items.map(row).join('')}</div>`
 }
 function record(e){
 const kinds={detour:'Desvio',mention:'Menção',discussion:'Discussão',decision:'Decisão registrada',review:'Revisar',other:'Sem vínculo',blocked:'Correção mantida',note:'Nota',waiting:'Em análise',later:'Para depois',extra:'Extra relevante',gap:'Sem dados',cancel:'Cancelamento',superseded:'Arquivada'};
 const a=m.items[e.i],ask=e.kind==='review'&&a,old=m.entries.find(x=>x.id===a?.source);
 return `<div class="line grow"><div class="flex apart"><div class="flex"><b>${esc(e.who)}</b><span class="sm">${stampOf(e)}</span></div>${badge(ask&&e.conflict?'Decisões em conflito':kinds[e.kind]||'Nota',e.kind==='review'?'warn':'subtle')}</div>
 ${ask&&a.answer?`<div class="notes">Anterior · ${old?esc(old.who)+' · '+stampOf(old):'Registro manual'}<p>${esc(a.answer)}</p></div><b>Nova fala</b>`:''}
 <p>${esc(e.text)}</p><span class="sm">${esc(e.mode)}${a?' · '+esc(a.label):''}${e.fragment?' · Trecho interrompido, confira o contexto':''}</span>
 ${!m.end&&ask?`<div class="actions">${btn('use:'+e.id,'Confirmar esta fala','bright compact')}${a.answer?btn('keep:'+e.id,'Manter anterior','compact')+btn('unset:'+e.id,'Deixar em aberto','compact'):btn('talk:'+e.id,'Só discussão','compact')+btn('keep:'+e.id,'Ignorar sugestão','ghost compact')}</div>`:''}
 ${!m.end&&!ask&&['other','extra','detour','later','review'].includes(e.kind)?`<div class="actions">${btn('extra:'+e.id,'Relevante agora','ghost compact')}${btn('later:'+e.id,'Para depois','ghost compact')}${btn('detour:'+e.id,'Desvio','ghost compact')}${btn('note:'+e.id,'Só uma nota','ghost compact')}</div>`:''}${recordTools(e)}</div>`
}
function pendingReview(){
 const p=E.counts(m),c=E.stats(m);
 return [p.review+' '+(p.review===1?'fala para revisar':'falas para revisar'),p.unlinked+' sem classificação',c.review+' '+(c.review===1?'marcação contestada':'marcações contestadas'),p.missing+' '+(p.missing===1?'falha na captura':'falhas na captura')].join(' · ')
}
function minutes(){
 const by=a=>{const src=m.entries.find(x=>x.id===a.source);return src?src.who+' · '+stampOf(src):'Registro manual'+(a.manualAt?' · '+time(a.manualAt):'')};
 const section=(name,list)=>['',name,...(list.length?list:['—'])];
 const other=m.entries.filter(e=>['gap','other','review','later','extra','cancel','detour'].includes(e.kind));
 const a=E.analytics(m)
 return [m.title,...(a?['Duração analisada · '+E.stamp(a.duration),...Object.entries(a.buckets).map(([k,v])=>focusNames[k]+' · '+E.stamp(v)),...a.people.map(p=>p.name+' · '+E.stamp(p.ms))]:[]),m.timeline==='import'?'Transcrição analisada em '+new Date(m.start).toLocaleDateString('pt-BR'):new Date(m.start).toLocaleDateString('pt-BR')+' · '+time(m.start)+(m.end?' a '+time(m.end):' · Em andamento'),m.objective,
 ...section('Decisões confirmadas',m.items.filter((a,i)=>E.active(m,i)).map(a=>a.label+' — '+a.answer+' ('+by(a)+')')),
 ...section('Em aberto',m.items.map((a,i)=>E.active(m,i)?'':a.label+' — '+(E.conflicts(m,i).length?'conflito em revisão':({review:'marcação contestada',pending:'sem discussão',done:'discutido sem decisão'})[a.stage])).filter(Boolean)),
 ...(m.entries.some(e=>e.mode?.startsWith('Áudio'))?['Horários aproximados. Meet reúne as vozes da aba.']:[]),
 ...section('Discussão por assunto',m.items.flatMap((item,i)=>{
   const lines=m.entries.filter(e=>e.i===i&&E.category(e)==='agenda')
   return lines.length?[item.label,...lines.map(e=>'  '+(e.from!=null?stampOf(e):'≈ '+E.stamp(Math.max(0,e.at-m.start)))+' · '+e.who+' — '+((e.kind==='decision'&&e.id!==item.source)||e.kind==='superseded'?'Decisão desfeita ou substituída. Consulte Falas.':e.text))]:[]
 })),
 ...(m.entries.some(e=>e.from==null&&e.i>=0)?['≈ indica o momento de registro desde o início da reunião.']:[]),
 ...section('Ações',(m.actions||[]).map(a=>(a.done?'[x] ':'[ ] ')+a.task+' — '+(a.person||'Sem responsável')+' · '+formatDate(a.due))),
 ...section('Demais registros',other.map(e=>({detour:'Desvio',later:'Para depois',extra:'Relevante agora',gap:'Sem dados',cancel:'Cancelamento',other:'Sem classificação'}[e.kind]||'Revisar')+' — '+e.text+' ('+e.who+' · '+stampOf(e)+')'))].join('\n')
}
function panel(){
 const c=E.stats(m),counts=new Map(),duration=Math.max(0,Math.floor(((m.end||Date.now())-m.start)/1000));
 const entries=m.entries.filter(e=>!['gap','note','waiting'].includes(e.kind));
 for(const e of entries)counts.set(e.who,(counts.get(e.who)||0)+1);
 const reviews=m.entries.filter(e=>e.kind==='review'),other=m.entries.filter(e=>['other','extra','later','gap','cancel','detour'].includes(e.kind));
 const grid=items=>`<div class="grid">${items.map(([v,t])=>`<div class="stat"><strong>${v}</strong>${t}</div>`).join('')}</div>`;
 return `${grid([[c.done+'/'+m.items.length,'Assuntos discutidos'],[c.decisions,c.decisions===1?'Decisão confirmada':'Decisões confirmadas'],[c.open,c.open===1?'Discutido sem decisão':'Discutidos sem decisão']])}
  <div class="box reviews ${reviews.length?'flagged':''}" tabindex="-1"><div class="bar"><h3 class="section">Conferência da ata</h3><p class="sm">${pendingReview()}</p></div>${reviews.filter(e=>!S.segment||E.category(e)!==S.segment||!e.to).map(record).join('')}</div>
 ${analyticsPanel()}<div class="reportlayout"><div class="stack">${m.entries.some(x=>x.to>x.from)?topicBreakdown():""}${agenda()}</div><div class="stack">
 ${tasks()}${followPanel()}${m.timeline==='import'&&m.entries.every(e=>e.from!=null)?'':`<div class="box"><div class="bar"><h3 class="section">Participação por registros</h3><p class="sm">Trechos por participante ou fonte. O Meet reúne as vozes remotas. Notas e lacunas ficam fora da contagem.</p></div>
 ${Array.from(counts,([k,v])=>`<div class="line"><div class="flex apart"><span>${esc(k)}</span><b>${v} de ${entries.length}</b></div><div class="progress2"><span style="width:${100*v/Math.max(1,entries.length)}%"></span></div></div>`).join('')||'<div class="line sm">Sem falas registradas.</div>'}</div>`}
 ${other.length?`<div class="box"><div class="bar section">Outros registros · ${other.length}</div>${other.filter(e=>!S.segment||E.category(e)!==S.segment||!e.to).map(record).join('')}</div>`:''}
 ${m.timeline==='import'?'':`<div class="sm">Tempo entre abertura e ${m.end?'encerramento':'agora'} · ${Math.floor(duration/60)} min ${duration%60} s. Inclui períodos com a tela fechada.</div>`}
 ${audioStats(m)}</div></div>
 <div class="actions">${btn('minute',S.minute?'Ocultar ata':'Mostrar ata em texto')}${local?btn('download','Baixar ata (.txt)','bright'):''}</div>${S.minute?`<div class="box bar copies">${esc(minutes())}</div>`:''}`
}
function audioStats(m){
 const stats=m.sound;
 if(!stats?.samples)return '';
 const fmt=n=>Math.round(n/16000)+' s';
 return `<div class="box bar"><h3 class="section">Som durante a captura</h3><div class="flex apart"><span>Tempo monitorado</span><b>${fmt(stats.samples)}</b></div><div class="flex apart"><span>Som baixo em todas as fontes</span><b>${fmt(stats.quiet)}</b></div>${Object.entries(stats.sources).map(([k,v])=>`<div class="flex apart"><span>${esc(k)} · com som</span><b>${fmt(v)}</b></div>`).join('')}<p class="sm">Estimativa pelo volume. Pode incluir ruído e vozes simultâneas. Silêncio por si só não indica tempo perdido.</p></div>`
}
function actionList(actions){
 const dt=new Date(),today=[dt.getFullYear(),String(dt.getMonth()+1).padStart(2,'0'),String(dt.getDate()).padStart(2,'0')].join('-');
 const late=a=>!a.done&&a.due&&a.due<today;
 const owner=a=>a.person||'Sem responsável';
 const people=[...new Set(actions.map(x=>owner(x.a)))].sort();
 const list=actions.filter(({a})=>(!S.byPerson||owner(a)===S.byPerson)&&(!S.until||a.due&&a.due<=S.until)&&(!S.actionFilter||S.actionFilter==='all'||(S.actionFilter==='done'?a.done:S.actionFilter==='late'?late(a):!a.done))).sort((x,y)=>(x.a.due||'9999').localeCompare(y.a.due||'9999'));
 return `<section class="box"><div class="bar"><h3 class="section">Ações combinadas · ${list.length}</h3>
 ${actions.length?`<div class="flex">${[['all','Todas'],['open','Em aberto'],['late','Atrasadas'],['done','Concluídas']].map(([k,l])=>btn('af:'+k,l,'compact','aria-pressed="'+((S.actionFilter||'all')===k)+'"')).join('')}</div>
 <div class="flex"><label class="grow">Responsável<select data-in="byPerson"><option value="">Todos</option>${people.map(p=>`<option ${S.byPerson===p?'selected':''} value="${esc(p)}">${esc(p)}</option>`).join('')}</select></label><label>Prazo até<input type="date" data-in="until" value="${esc(S.until||'')}"></label>${btn('clearfilters','Limpar filtros','ghost compact')}</div>`:''}</div>
 ${list.map(({m,a,j})=>`<div class="line ledger"><div class="grow"><b>${esc(a.task)}</b><span class="sm">${esc(owner(a))} · ${esc(formatDate(a.due))} · ${esc(m.title)}</span></div>${badge(a.done?'Concluída':late(a)?'Atrasada':'Em aberto',a.done?'':'warn')}<div class="actions">${btn('checktask:'+m.id+':'+j,a.done?'Reabrir':'Concluir','compact')}${btn('summary:'+m.id,'Resumo','ghost compact')}</div></div>`).join('')||'<p class="line sm">Nenhuma ação neste filtro.</p>'}</section>`
}
 function audioPanel(){
 const busy=S.starting||S.mic||S.draining,ready=local||S.prepared,only=S.onlyMic!==false
 const last=m.entries.findLast(e=>e.mode?.startsWith('Áudio')&&e.kind!=='gap')
 const label=S.draining?'Finalizando':S.starting?'Aguardando':S.mic?'Ouvindo':S.preparing?'Preparando':'Microfone desligado'
 const info=S.draining?'Finalizando o último trecho…':S.starting?'Autorize a captura no navegador.':S.transcribing?'Transcrevendo…':S.mic?'Ouvindo. Faça uma pausa ao terminar a frase.':S.preparing?S.progress:S.unsupported||S.voiceMessage||(!ready?'Primeiro uso · Download de cerca de 160 MB.':only?'Seu áudio será processado neste computador.':'Com autorização de todos, escolha a aba do Meet e compartilhe o áudio. Use fones.')
 const source=(mic,title)=>btn(busy?'voiceLabel':mic?'micOnly':'capture',title,'audioOption',`aria-pressed="${only===mic}" ${busy||S.preparing||(!mic&&S.noTab)?'disabled':''}`)
 const start=busy?'':S.preparing?btn('cancelPrep','Cancelar','ghost'):S.unsupported?'':!ready?btn('prepareVoice','Preparar transcrição','main'):btn('audio',only?'Iniciar microfone':'Tenho autorização. Iniciar','main')
 return `<section class="stage voice07">
 <div class="flex apart"><span class="caption">${icon("room")} Transcrição ao vivo</span>${badge(label)}</div>
 <div class="sourceRow"><b>Fonte do áudio</b><div class="audioChoices" role="group" aria-label="Fonte do áudio">${source(true,'Meu microfone')}${source(false,'Google Meet')}</div></div>
 <div class="sourceRow"><b>O que foi dito?</b><div class="lastWords" role="status">${last?`<span class="byline">${esc(last.who)} · ${stampOf(last)}</span>${esc(last.text)}`:'<span class="waitingVoice">As falas aparecerão aqui automaticamente.</span>'}</div></div>
 ${!only?'<span class="sm">O áudio da aba reúne as vozes remotas. Silenciar o Meet não silencia o microfone do Pauta.</span>':''}
 <div class="flex apart"><span class="sm grow" ${S.preparing?'data-progress':busy?'data-heard':''}>${esc(info)}</span>${start}</div>
 ${!busy&&!S.preparing?`<details data-group="manual"><summary>Adicionar trecho que faltou</summary><label>Participante<input data-in="who" maxlength="60" value="${esc(S.who)}" placeholder="Nome ou rótulo"></label><label>O que foi dito?<textarea rows="2" data-in="speech" maxlength="1600">${esc(S.speech)}</textarea></label>${btn('send','Adicionar trecho','main')}</details>`:''}
 </section>`
}
function discussion(){
 const last=m.entries.at(-1);
 if(m.end)return panel();
 if(m.timeline==='import')return panel();
 if(m.demo)return `<div class="roomlayout">${agenda()}<section class="stage"><div class="flex apart"><span class="caption">Ensaio · ${m.cursor} de 7 falas</span><span class="sm">Dados fictícios</span></div><div class="quote">${last?'<b>'+esc(last.who)+'</b> · “'+esc(last.text)+'”':'A equipe precisa decidir a data, a verba e quem vai falar com os clientes.'}</div><div class="flex apart response"><span>${last?.kind==='blocked'?'Correção mantida.':m.cursor===7?'Ensaio concluído.':'Acompanhe os ✓ e as decisões.'}</span>${m.cursor===7?btn('report','Ver resumo','main'):btn('next','Próxima fala','main')}</div></section></div>`;
 return `<div class="roomlayout">${agenda()}<div class="stack">${audioPanel()}
 ${importPanel()}${soundCheck()}
 ${last&&!last.mode?.startsWith('Áudio')?`<section class="box"><div class="bar section">Última fala</div>${record(last)}</section>`:''}</div></div>`;
 }
function library(){
 const list=S.meetings.filter(x=>S.filter==='all'||(S.filter==='open'?!x.end:!!x.end))
 const filters=[['all','Todas'],['open','Em andamento'],['closed','Encerradas']]
 return `${editor()}
 <section class="library"><div class="ledger"><h2>Minhas reuniões <span class="num">${S.meetings.length}</span></h2>
 <div class="switch flex">${filters.map(([k,v])=>btn('filter:'+k,v,'compact','aria-pressed="'+(S.filter===k)+'"')).join('')}</div></div>
 <div class="box">${list.map(a=>`<div class="line meetingrow">
 <span class="recordicon">${icon(a.end?'minutes':a.demo?'play':'room')}</span>
 <div class="grow"><b class="item">${esc(a.title)}</b><div class="sm">${new Date(a.start).toLocaleDateString('pt-BR')} · ${E.stats(a).done} de ${a.items.length} discutidos${a.demo?' · Exemplo':''}</div></div>
 ${badge(a.end?'Encerrada':'Em andamento',a.end?'subtle':'')}
 <div class="actions">${btn('go:'+a.id,a.end?'Ver ata':'Abrir','compact')}${btn('remove:'+a.id,'Excluir','ghost compact danger',`aria-label="Excluir ${esc(a.title)}"`)}</div>
 ${S.remove===a.id?`<div class="actions wide">Excluir esta reunião e seus registros? ${btn('erase:'+a.id,'Confirmar exclusão','danger')}${btn('back','Cancelar')}</div>`:''}</div>`).join('')||
 (S.filter!=='all'?'<div class="line">Nenhuma reunião neste filtro.</div>':`<div class="empty"><span class="samplemark">${icon('report')}</span><div class="grow"><b>Conheça o painel de uma reunião</b><p class="sm">Veja a participação de três pessoas, o tempo por assunto e as decisões de um exemplo de 2 minutos.</p></div>${btn('dashboardSample','Ver painel de exemplo','outline')}</div>`)}</div></section>`
}
 function editor(){
 const count=S.draft.length,checked=S.draft.filter(d=>d.done).length;
 return `<section class="compose"><div class="composeHead"><h1 id="goalHeading" data-heading>O que você quer <em>discutir?</em></h1>${wave()}</div><div class="entry"><textarea data-in="goal" aria-labelledby="goalHeading" maxlength="1500" rows="3" placeholder="Ex. Quanto podemos investir no lançamento e como vamos dividir a verba?">${esc(S.goal)}</textarea>
 <div class="flex apart"><span class="sm guidance" data-suggest aria-live="polite">${S.generating?'Preparando sugestões…':S.edited?'Edições preservadas.':count?esc(S.origin||'Checklist pronto'):'O checklist aparece quando você para de digitar.'}</span><div class="actions">${!count&&!S.goal?btn('sample','Usar exemplo','ghost'):''}${btn('split',S.generating?'Gerando…':count?'Gerar novamente':'Gerar checklist'+icon('arrow'),'bright',S.generating?'disabled':'')}</div></div>
 ${S.replace?`<div class="flex">Substituir os itens editados? ${btn('replace','Substituir')}${btn('keepdraft','Manter meus itens')}</div>`:''}</div></section>
 ${count?`<section class="box"><div class="bar"><div class="flex apart"><h3 class="section">Checklist</h3>${badge(checked+' de '+count+' discutidos','subtle')}</div></div>
 ${S.draft.map((d,i)=>`<div class="line task ${d.done?'ticked':''}"><input class="check" type="checkbox" aria-label="Assunto ${i+1} já discutido" data-flag="${i}" ${d.done?'checked':''}><textarea data-idx="${i}" aria-label="Assunto ${i+1}" maxlength="150" rows="${d.label.length>43?2:1}" placeholder="Escreva um assunto">${esc(d.label)}</textarea><div class="flex">${btn('drop:'+i,'×','ghost del',`aria-label="Remover assunto ${i+1}"`)}</div>${count<12?`<div class="divide">${btn("divide:"+i,"Dividir item","ghost compact",`aria-label="Dividir assunto ${i+1}"`)}</div>`:""}</div>`).join('')}
 <div class="line flex apart">${count<12?btn('addtask','+ Adicionar assunto','ghost'):''}<div class="actions">${btn('clear','Limpar','ghost')}${btn('create','Iniciar reunião','bright',S.generating?'disabled':'')}</div></div>${S.clearing?`<div class="line flex">Limpar este rascunho? ${btn('clearok','Limpar rascunho')}${btn('keepdraft','Cancelar')}</div>`:''}</section>`:''}`
}
function heading(){
 if(!report)return `<div class="sec"><h2 class="title">${esc(m.title)}</h2><p class="sm">${esc(m.objective)}</p></div>`;
 return `<div class="box bar sec">${S.renaming?`<label>Título da reunião<input data-in="rename" maxlength="100" value="${esc(S.rename)}"></label><div class="flex">${btn('saveTitle','Salvar título','bright')}${btn('cancelTitle','Cancelar')}</div>`:`<div class="ledger"><h2 class="title">${esc(m.title)}</h2>${btn('editTitle','Editar título','ghost')}</div>`}<div class="sm">${esc(m.objective)}</div></div>`
}
function formatDate(d){return d?String(d).split('-').reverse().join('/'):'Sem prazo'}
function tasks(){
 return `<div class="box"><div class="bar ledger"><h3 class="section">Ações combinadas</h3>${!m.end&&!S.adding?btn('task','+ Adicionar ação','compact'):''}</div>
 ${S.adding&&!m.end?`<div class="line form"><label>Ação<input data-in="task" maxlength="180" value="${esc(S.task)}" placeholder="Ex. Enviar o orçamento"></label><div class="flex"><label class="grow">Responsável<input data-in="person" value="${esc(S.person)}" maxlength="60"></label><label class="grow">Prazo<input data-in="due" type="date" value="${esc(S.due)}"></label></div><div class="flex">${btn('savetask','Salvar ação','bright')}${btn('stoptask','Cancelar')}</div></div>`:''}
 ${(m.actions||[]).map((a,j)=>`<div class="line row"><input class="check" type="checkbox" data-todo="${j}" ${a.done?'checked':''} aria-label="Concluir ${esc(a.task)}"><div class="grow"><b>${esc(a.task)}</b><span class="sm">${esc(a.person||'Sem responsável')} · ${esc(formatDate(a.due))}</span></div>${!m.end?btn('droptask:'+j,'Remover','ghost compact'):''}</div>`).join('')||'<div class="line sm">Nenhuma ação registrada.</div>'}</div>`
}
function profile(){
 if(!local)return `<div class="stage"><span class="caption">Acesso de demonstração</span><h2 class="lead">Quem está testando?</h2><p class="sm">Estes perfis mostram históricos separados na mesma página. Qualquer pessoa com acesso pode alternar entre eles. Use apenas dados fictícios.</p></div><div class="box">${['Ana','Bruno'].map((name,j)=>`<div class="line ledger"><div class="grow"><b>${name}</b><span class="sm">Perfil de exemplo ${j+1}</span></div>${btn('profile:'+j,'Entrar como '+name,j===0?'bright':'')}</div>`).join('')}</div><p class="sm">No projeto local, cada conta usa e-mail e senha e tem uma sessão própria no servidor.</p>`;
 return `<div class="stage"><span class="caption">Conta local</span><h2 class="lead">${esc(S.email)}</h2><p class="sm">Suas reuniões ficam vinculadas a esta conta no PostgreSQL.</p></div>
 <div class="box bar form"><h3 class="section">Alterar senha</h3><label>Senha atual<input data-in="oldpass" type="password" autocomplete="current-password" maxlength="128"></label><label>Nova senha · 12 a 128 caracteres<input data-in="newpass" type="password" autocomplete="new-password" maxlength="128"></label><label>Repita a nova senha<input data-in="repeat" type="password" autocomplete="new-password" maxlength="128"></label><span class="sm">A alteração encerra as sessões desta conta. Entre de novo com a nova senha.</span><div class="flex">${btn('password','Alterar senha','bright')}${btn('home','Voltar')}</div></div>`
}
function overview(){
 const meetings=S.meetings.filter(m=>S.includeDemo||!m.demo),items=meetings.flatMap(m=>m.items);
 const done=items.filter(a=>a.stage==='done'),review=items.filter(a=>a.stage==='review').length,pending=items.length-review-done.length;
 const all=meetings.flatMap(m=>m.entries),entries=all.filter(e=>!['gap','note','waiting'].includes(e.kind));
 const count=k=>entries.filter(e=>e.kind===k).length;
 const participants=new Map();
 for(const e of entries)participants.set(e.who,(participants.get(e.who)||0)+1);
 const pct=items.length?done.length*100/items.length:0;
 const actions=meetings.flatMap(m=>(m.actions||[]).map((a,j)=>({a,m,j})));
 const tile=(n,t)=>`<div class="stat"><strong>${n}</strong>${t}</div>`;
 return `<div class="flex apart"><h2 class="title">Painel geral</h2>${btn('home','Minhas reuniões')}</div>
 <div class="stage"><div class="flex apart"><span class="caption">Cobertura da pauta</span><span class="sm">${meetings.length} ${meetings.length===1?'reunião':'reuniões'}</span></div>
 <div class="flex apart"><span class="lead">${items.length?pct.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%':'—'}</span><span>${done.length} de ${items.length} discutidos</span></div>
 <div class="statbar"><span style="width:${pct}%"></span></div>
 <div class="flex apart"><span class="sm">${S.includeDemo?'Inclui ensaios':S.meetings.some(m=>m.demo)?'Ensaios ocultos · '+S.meetings.filter(m=>m.demo).length:'Exclui ensaios'}</span>${btn('demos',S.includeDemo?'Excluir ensaios do cálculo':'Incluir ensaios','ghost')}</div></div>
 <div class="grid">${tile(meetings.reduce((n,m)=>n+E.stats(m).decisions,0),'Decisões confirmadas')}${tile(pending,'Sem discussão')}${tile(meetings.reduce((n,m)=>n+E.stats(m).open,0),'Discutidos sem decisão')}</div>
 <div class="hint">Marcações contestadas · ${review} &nbsp; Falas para revisar · ${count('review')} &nbsp; Sem classificação · ${count('other')}</div>
 ${allTime(meetings)}<section class="box"><div class="bar section">Por reunião</div>${meetings.map(x=>`<div class="line ledger"><div class="grow"><b>${esc(x.title)}</b><span class="sm">${E.stats(x).done}/${x.items.length} discutidos · ${E.stats(x).decisions} ${E.stats(x).decisions===1?'decisão':'decisões'}${x.end?' · '+(x.timeline==='import'?E.stamp(E.analytics(x)?.duration||0)+' de transcrição':Math.floor(Math.max(0,x.end-x.start)/60000)+' min entre abertura e fim'):' · aberta'}</span></div>${btn('summary:'+x.id,'Resumo','compact')}</div>`).join('')||'<div class="line sm">Não há reuniões neste filtro.</div>'}</section>
 ${actionList(actions)}
 <section class="box"><div class="bar"><h3 class="section">Participação por registros</h3><p class="sm">Os rótulos iguais são agrupados. A fonte Meet pode reunir várias pessoas. Estes números não indicam tempo de fala.</p></div>${Array.from(participants).sort((a,b)=>b[1]-a[1]).map(([who,v])=>`<div class="line"><div class="ledger"><b>${esc(who)}</b>${v} de ${entries.length}</div><div class="progress2"><span style="width:${v*100/entries.length}%"></span></div></div>`).join('')||'<p class="line sm">Ainda sem registros.</p>'}</section>
 <div class="box"><div class="bar"><h3 class="section">Assuntos fora da pauta</h3><p class="sm">Classificados na sala ou no histórico. Cada registro conta uma vez.</p></div>${[['extra','Relevantes agora'],['later','Para depois'],['detour','Desvios'],['other','Sem vínculo, a classificar']].map(([k,label])=>`<div class="line ledger">${label}<b>${count(k)}</b></div>`).join('')}</div>`
}
 const tabs=m?group([...(m.end||m.timeline==='import'?[]:[nav('room','Sala')]),nav('log','Falas'),nav('report','Resumo'),nav('ata','Ata')]):'';
 const brand=`<div class="flex word"><span class="brand" aria-hidden="true"><i></i><i></i><i></i></span>Pauta</div>`;
 const auth=`<div class="box bar form"><h2 class="title">${S.register?'Criar conta local':'Entrar'}</h2><label>E-mail<input type="email" autocomplete="username" data-in="email" value="${esc(S.email)}"></label><label>Senha · mínimo de 12 caracteres<input type="password" maxlength="128" autocomplete="${S.register?'new-password':'current-password'}" data-in="pass"></label>${S.register?'<label>Repita a senha<input type="password" data-in="repeat" autocomplete="new-password" maxlength="128"></label>':''}<div class="actions">${btn('login',S.register?'Criar conta':'Entrar','bright')}${btn('toggle',S.register?'Já tenho conta':'Criar conta','ghost')}</div></div>`;
 return `${bar()}
 <div class="sheet ${m?'meeting':S.view==='desk'?'dash':''}">${safety()}${S.auth&&S.saveError?`<div class="hint" role="alert"><b>Alterações não salvas</b><p>${esc(S.saveError)}</p><div class="actions">${!S.conflict?btn('retry','Tentar salvar','bright'):''}${btn('backup','Baixar cópia local')}${btn('logout','Sair')}</div>${S.discard?'<p>Sair descarta alterações não salvas. '+btn('discard','Descartar e sair','danger')+'</p>':''}</div>`:''}${!S.auth?(local?auth:profile()):S.view==='account'?profile():S.view==='desk'?overview():!m?library():`<div class="ledger tabbar">${tabs}<span class="sm">${m.end?'Encerrada':m.demo?'Simulação':'Em andamento'}</span></div>
 ${(local||S.standalone)&&(S.mic||S.starting||S.draining)?`<section class="stage flex apart micbar"><div><b>${S.draining?'Finalizando as transcrições…':S.starting?'Aguardando permissão…':S.onlyMic?'Microfone ativo':'Meet e microfone ativos'}</b><div class="sm" data-levels>${S.mic?esc(S.audioInfo):''}</div></div>${S.mic?btn('capture','Parar captura','main'):''}</section>`:''}
 ${heading()}
 ${!report&&!m.end&&E.counts(m).review?`<div class="hint flex apart"><span>Falas para revisar · ${E.counts(m).review}</span>${btn('reviews','Revisar agora','compact')}</div>`:''}
 ${S.view==='ata'?minutesTab():S.view==='log'?`${logPanel()}<div class="box"><div class="bar section">Histórico da pauta</div>${m.changes.slice().reverse().map(c=>`<div class="line sm">${time(c.at)} · ${esc(m.items[c.i]?.label)} · ${esc(({decision:'Decisão detectada',cancel:'Cancelamento registrado',keep:'Sugestão arquivada',use:'Fala confirmada',talk:'Discussão validada',unset:'Decisão em aberto',discussion:'Discutido',dispute:'Marcação contestada',reopen:'Decisão desfeita',done:'Discussão confirmada',pending:'Pendente',resume:'Automação reativada',associate:'Fala vinculada',confirm:'Decisão manual'})[c.action])}${c.old?' · Anterior: '+esc(c.old):''}</div>`).join('')}</div>`:report?panel():discussion()}
 ${m.end?'':S.finish?`<div class="actions"><div class="hint">${pendingReview()}. Confira os registros antes de fechar. ${btn("report","Revisar","compact")}</div>Fechar a ata e encerrar a edição? ${btn('end','Sim, encerrar','bright')}${btn('back','Cancelar')}</div>`:`<div class="actions endrow">${S.mic||S.starting||S.draining?'<span class="sm">Pare a captura e aguarde as transcrições antes de encerrar.</span>':''}${btn('finish','Encerrar reunião','danger',S.mic||S.starting||S.draining?'disabled':'')}</div>`}`}
 <div class="foot"><span>${local?'Local · 0.8.4':'Demonstração · Use dados fictícios · 0.8.4'}</span><span data-storage>${esc(S.storage)}</span></div></div></div></div>`
}
function mount(root,bridge,E,renderParts){
 const local=!!bridge&&!root.hasAttribute?.('data-standalone'),app=root.querySelector('[data-app]'),notice=root.querySelector('[data-notice]');
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const btn=(id,label,css='',attr='')=>'<button type="button" class="cursor-interaction '+css+'" data-action="'+esc(id)+'" '+attr+'>'+label+'</button>';
 const badge=(s,css='')=>'<span class="badge '+css+'">'+esc(s)+'</span>';
 const S={esc,btn,badge,standalone:!!root.hasAttribute?.('data-standalone'),auth:false,profile:0,profiles:[[],[]],filter:'all',includeDemo:false,draft:[],request:0,edited:false,adding:false,view:'home',id:null,meetings:[],email:'',pass:'',speech:'',who:'',rename:'',renaming:false,origin:'',suggested:'',goal:'',topics:'',open:-1,storage:local?'':'Nesta sessão'};
S.onlyMic=true;S.prepared=false;S.preparing=false;S.voiceMessage=''
 if(S.standalone){
   const devices=window.navigator?.mediaDevices
   S.noTab=!devices?.getDisplayMedia
   if(!devices?.getUserMedia||!window.AudioContext||!window.AudioWorkletNode||!window.Worker)S.unsupported='O navegador não liberou os recursos de voz. Tente abrir no Chrome pelo computador ou no servidor local do Pauta.'
 }
 let prepID=0
 function cancelPrep(){
   if(!S.preparing)return
   prepID++;S.preparing=false;bridge.cancel()
 }
 async function prepareVoice(){
   if(!S.standalone||S.preparing||S.unsupported||S.mic||S.starting||S.draining)return
   const id=++prepID
   S.preparing=true;S.progress='Carregando arquivos…';S.voiceMessage='';paint()
   try{
     await bridge.prepare(mb=>{
       if(id!==prepID)return
       S.progress=mb+' MB carregados · Aguarde a inicialização'
       const el=app.querySelector('[data-progress]');if(el)el.textContent=S.progress
     })
     if(id!==prepID)return
     S.prepared=true;S.voiceMessage=''
   }catch(e){if(id===prepID){S.prepared=false;S.voiceMessage=e.message}}
   finally{if(id===prepID){S.preparing=false;paint()}}
 }
 function resetVoice(){cancelPrep();S.onlyMic=true;S.voiceMessage='';S.starting=S.transcribing=false}

 const partials=new Map();
 let baseline=new Map(),session=0,analysisQueue=Promise.resolve();
 let timer,gone=false,version=0,pending=0,dirty=false,queue=Promise.resolve(),stop=null,epoch=0,rev='',frozen=false,saving=0;
 const current=()=>S.meetings.find(m=>m.id===S.id);
 const errorPane=root.querySelector('[data-error]');
 const say=(s,b=false)=>{if(errorPane&&errorPane!==notice){errorPane.textContent=b?s:'';notice.textContent=b?'':s}else{notice.textContent=s;notice.classList.toggle('bad',b)}};
 function status(msg){S.storage=msg;const x=app.querySelector('[data-storage]');if(x)x.textContent=msg}
function paint(focus){
 if(gone)return
 const old=document.activeElement,attrs=['in','idx','mark','todo','flag','action','pick'],attr=attrs.find(k=>old?.dataset?.[k]!=null)
 const start=old?.selectionStart,end=old?.selectionEnd,was=old?.dataset?.[attr],pos=old?.scrollTop;
 const currentView=(S.auth?'in':'out')+'-'+S.view+'-'+(S.id||'')
 const changed=S.painted!==currentView;S.painted=currentView
 const details=Array.from(app.querySelectorAll?.('details[open]')||[]).map(d=>d.dataset.group)
 app.innerHTML=renderParts(E,S,local)
 if(!changed)for(const d of app.querySelectorAll?.('details')||[])if(details.includes(d.dataset.group))d.open=true
 const find=(name,value)=>Array.from(app.querySelectorAll?.('[data-'+name+']')||[]).find(el=>el.dataset[name]===value)
 if(changed){
   const title=app.querySelector('[data-heading],h1,h2')
   if(S.ready&&title){title.setAttribute('tabindex','-1');title.focus({preventScroll:true})}
   if(S.ready){if(window.top===window)window.scrollTo?.(0,0)}
   S.ready=true;return
 }
 const target=(attr&&find(attr,was))||(focus&&find('action',focus))
 if(target){target.focus({preventScroll:true});if(start!=null&&end!=null&&target.setSelectionRange){target.setSelectionRange(start,end);target.scrollTop=pos}}
}
function jumpReview(){
 const el=app.querySelector('.reviews button')||app.querySelector('.reviews')
 if(el){el.focus({preventScroll:true});el.scrollIntoView?.({block:'center'})}
}
 function save(){
 if(frozen||gone||!S.auth)return;
 if(!local)S.profiles[S.profile]=S.meetings;
 const snap=JSON.parse(JSON.stringify(local?S.meetings:S.profiles)),seq=++saving,stamp=E.key(),generation=session;
 status('Salvando…');dirty=true;
 queue=queue.then(async()=>{
  if(frozen||generation!==session||seq<saving)return;
  if(local){
   const changed=snap.filter(x=>baseline.get(x.id)!==JSON.stringify(x));
   const removed=[...baseline.keys()].filter(id=>!snap.some(x=>x.id===id));
   if(changed.length||removed.length){
     const r=await bridge.req('data','PUT',{version,changed,removed});
     if(generation!==session)return;
     version=r.version;baseline=new Map(snap.map(x=>[x.id,JSON.stringify(x)]))
   }
  }else{
   const state={revision:stamp,meetings:snap[0],secondary:snap[1]};
   if(S.standalone){const last=JSON.parse(localStorage.getItem("pauta.07")||"null");if(last&&last.revision!==rev)throw Error("Outra aba alterou o histórico.");localStorage.setItem("pauta.07",JSON.stringify(state));rev=stamp}
   else if(!window.openai?.setWidgetState||new TextEncoder().encode(JSON.stringify(state)).length>14800){if(seq===saving){status('Somente nesta sessão');say('Copie a ata antes de sair. O histórico excedeu o espaço da prévia ou o salvamento está indisponível.',true)}return}
   if(!S.standalone){rev=stamp;await window.openai.setWidgetState(state)}
  }
  if(seq===saving){dirty=false;status(local?'Salvo no computador':(S.standalone?'Salvo neste navegador':'Salvo nesta página'))}
 }).catch(err=>{
   if(generation!==session)return;
   if(err.status===401||err.status===409&&/conta ativa/i.test(err.message)){lockAccount();return}
   if(local){frozen=true;S.saveError=err.status===409?'Outra aba alterou os dados. Salve uma cópia antes de recarregar.':err.message||'Não foi possível salvar.';S.conflict=err.status===409;if(S.mic)drain(current())}
   status('Alterações não salvas');say('Preserve seu texto antes de recarregar.',true);paint()
 })
}
function download(name,str,type='text/plain'){
 const url=URL.createObjectURL(new Blob([str],{type:type+';charset=utf-8'}));
 const link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function lockAccount(){
 signout();say('Sessão encerrada. Entre novamente para acessar o histórico.',true);paint()
}
 function accept(state){
   if(local||!state||!Array.isArray(state.meetings)||!state.revision||rev===state.revision||dirty)return;
   if(!Array.isArray(state.secondary||[])||![...state.meetings,...(state.secondary||[])].every(m=>m&&typeof m.id==='string'&&/^[a-z0-9-]+$/i.test(m.id)&&Array.isArray(m.items)&&m.items.every(a=>a&&typeof a.label==='string')&&Array.isArray(m.entries)&&m.entries.every(e=>e&&typeof e.id==='string')&&Array.isArray(m.changes)&&m.changes.every(c=>!!c)&&(!m.actions||Array.isArray(m.actions)&&m.actions.every(a=>a&&typeof a.task==='string'))))return;
   S.profiles=JSON.parse(JSON.stringify([state.meetings,state.secondary||[]]));S.meetings=S.auth?S.profiles[S.profile]:[];rev=state.revision;S.storage=(S.standalone?'Salvo neste navegador':'Salvo nesta página');paint()
 }
 function onState(e){accept(e.detail?.globals?.widgetState)}
 function halt(){resetVoice();epoch++;S.draining=false;partials.clear();if(stop)stop();stop=null;S.mic=false;S.consent=false}
 function resetDraft(){
 clearTimeout(timer);S.request++;S.draft=[];S.goal='';S.suggested='';S.origin='';S.edited=S.replace=S.clearing=S.generating=false
}
function schedule(){
 clearTimeout(timer);S.request++;S.generating=false;S.replace=false;
 const note=app.querySelector('[data-suggest]');
 if(!S.goal.trim()&&!S.edited){S.draft=[];S.suggested='';paint();return}
 if(S.edited&&S.draft.length){if(note)note.textContent='Seus itens foram mantidos. Use Gerar novamente para atualizá-los.';return}
 if(note)note.textContent='Preparando sugestões…';
 timer=setTimeout(()=>{if(!gone&&S.auth&&S.view==='home'&&S.goal.trim()&&!S.edited)act('auto').catch(()=>say('Clique em Gerar agora para tentar novamente.',true))},local?1000:550)
}
function go(id){S.guard=null;S.disputeIndex=null;S.originView=S.view;S.menu=false;clearTimeout(timer);S.request++;S.generating=false;S.renaming=false;S.rename="";S.byVoice=S.needle=S.search='';S.topic=null;S.segment='';S.fixId=null;S.speaker='';S.linkTopic='';S.choosing=false;S.picks=[];S.importing=false;S.previewRows=null;S.previewText=S.transcript='';S.system=null;S.checking=false;
   halt();S.adding=false;S.task=S.person=S.due='';S.toText=null;S.id=id;S.view=!id?'home':current().end||current().timeline==='import'?'report':'room';S.open=-1;S.answer='';S.minute=false;S.speech='';S.who='';S.remove=null;S.finish=false;
 }
 async function enter(m,who,text,source,fragment=false,at=Date.now(),span=0){
 const e=E.add(m,who,text);if(!e)return;
 const generation=session;
 pending++;e.at=at;e.mode=source;
 if(span>0){e.from=Math.max(0,Math.round(at-m.start-span));e.to=e.from+Math.round(span)}if(fragment)e.fragment=true;save();paint();
 const work=async()=>{
  if(generation!==session||!S.meetings.includes(m)||gone)return;
  let p;
  if(local){
   try{p=await bridge.req('analyze','POST',{text:e.text.slice(0,1600),labels:m.items.map(a=>a.label)});e.mode+=' · Ollama'}
   catch(err){if(generation!==session)return;if(err.status===401){lockAccount();return}e.mode+=' · Regras locais'}
  }else e.mode+=' · Regras locais';
  if(generation!==session||!S.meetings.includes(m)||gone)return;
  E.apply(m,e,p||E.guess(m,e.text));
  if(current()===m){
   if(e.kind==='decision')say('Decisão registrada. Você pode desfazer.')
   if(e.kind==='cancel')say('Cancelamento registrado. O assunto continua em aberto.')
   if(e.kind==='review')say(e.conflict?'Há versões diferentes. Confira no Resumo.':'Fala separada para conferência no Resumo.')
  }
  save()
 };
 const workItem=analysisQueue.then(work);
 analysisQueue=workItem.catch(()=>{});
 try{await workItem}finally{pending--;paint()}
}
async function begin(m){
 S.voiceMessage="";S.consent=false;S.finish=false;S.starting=true;let token=++epoch;
 partials.clear();const trailing=new Set();paint();
 try{
  const close=await bridge.capture(async(who,wav,more,at)=>{
   if(epoch!==token)return;
   const part=partials.get(who)||{text:'',at,uncertain:trailing.has(who)};
   try{
    S.transcribing=true
    const live=app.querySelector('[data-heard]');if(live)live.textContent='Transcrevendo…'
    const {text}=await bridge.req('audio','POST',wav);
    S.transcribing=false;
    if(live)live.textContent='Aguardando o próximo trecho…'
    const span=(part.span||0)+(wav?.size>44?(wav.size-44)/32:0);
    if(epoch!==token)return;
    const joined=E.clean(part.text+' '+(text||''));
    if(more&&joined.length<=1550){partials.set(who,{text:joined,at,span,uncertain:part.uncertain||!text?.trim()});return}
    partials.delete(who);
    if(/\b(n[aã]o|nem|nunca|se|talvez|sujeit[ao]|ainda|sem|desde que|s[oó] se|caso)[.,…! ]*$/i.test(joined))trailing.add(who);else trailing.delete(who);
    if(joined)await enter(m,who,joined,'Áudio',!!part.uncertain||more||!text?.trim(),at,span);
    if(more)partials.set(who,{text:'',at,uncertain:true})
   }catch(err){
    if(token!==epoch)return;
    if(err.status===401){lockAccount();return}
    throw err
   }
  },reason=>{if(epoch===token)drain(m,reason)},levels=>{
    if(epoch===token){S.audioInfo=levels;const el=app.querySelector('[data-levels]');if(el)el.textContent=levels}
  },!!S.onlyMic,frame=>{
    if(epoch!==token||Object.values(frame).includes(null))return;
    const s=m.sound??={samples:0,quiet:0,sources:{}};
    s.samples+=1600;if(!Object.values(frame).some(Boolean))s.quiet+=1600;
    for(const [name,hot] of Object.entries(frame))s.sources[name]=(s.sources[name]||0)+(hot?1600:0)
  });
  if(epoch!==token||frozen)await close();else{stop=close;S.mic=true;say('Captura iniciada. Mantenha esta reunião aberta.')}
 }catch(error){if(token===epoch){S.voiceMessage=error.message||'Não foi possível iniciar o áudio.';say(S.voiceMessage,true)}}finally{if(token===epoch){S.starting=false;paint()}}
}
async function drain(m,reason=''){
 if(S.draining||!m||!stop)return;
 const token=epoch,close=stop;
 S.draining=true;S.mic=false;stop=null;paint();
 let warning='';
 try{
   warning=await close()||reason;
   if(token!==epoch)return;
   for(const [who,part] of partials){
     if(part.text)await enter(m,who,part.text,'Áudio',true,part.at,part.span)
   }
   if(warning){const e=E.add(m,'Captura',warning);if(e){e.kind='gap';e.mode='Áudio'}}
   save();say(warning||'Captura finalizada. Confira as falas no resumo.',!!warning)
 }finally{
   if(token===epoch){if(S.standalone)S.prepared=bridge.ready;S.voiceMessage=warning||'Captura finalizada. Confira a aba Ata.';S.transcribing=false;partials.clear();S.draining=false;epoch++;paint()}
 }
}
 async function loadAccount(){
   const data=await bridge.req('data','GET');if(gone)return;
   S.email=data.email||S.email;S.meetings=data.meetings;baseline=new Map(data.meetings.map(m=>[m.id,JSON.stringify(m)]));version=data.version;bridge.bind(data.guard);S.auth=true;S.storage='Salvo no computador';
   for(const m of S.meetings)for(const e of m.entries)if(e.kind==='waiting')e.kind='review';
   go(null);paint()
 }
 async function act(action){
  if(gone)return;
  const [cmd,k]=action.split(':'),i=Number(k),m=current();
  if(!frozen)say('');
  if(S.exiting)return;
 if(cmd==='capture'&&S.mic&&m)return drain(m)
 if(cmd==='navmenu'){S.menu=!S.menu;paint();return}
 S.menu=false
 const leaving=['home','newDraft','desk','account','logout','demo','dashboardSample','finish','end','discard'].includes(cmd)
 if(leaving&&(S.mic||S.starting||S.draining))return say('Pare a captura e aguarde as transcrições antes de sair.',true)
 if(leaving&&m&&!m.end&&S.speech.trim()){
    S.guard=action;paint();app.querySelector('.pending button')?.focus();return
 }
 if(['stayDraft','registerDraft','dropDraft'].includes(cmd)&&S.guard){
   const resume=S.guard;S.guard=null
   if(cmd==='stayDraft'){S.view='room';paint();const box=app.querySelector('[data-group="manual"]');if(box)box.open=true;app.querySelector('[data-in="speech"]')?.focus();return}
   const words=S.speech;S.speech=''
   if(cmd==='registerDraft'){await enter(m,S.who,words,'Texto');if(!S.auth||frozen||m!==current())return}
   return act(resume)
 }
 if(cmd==='cancelDispute'||cmd==='confirmDispute'){
   const idx=S.disputeIndex;S.disputeIndex=null
   if(cmd==='confirmDispute'&&m&&!m.end&&m.items[idx]?.answer&&!frozen&&m.items[idx].rev===S.disputeRev){E.change(m,idx,'dispute','');save()}
   paint();app.querySelector('[data-mark="'+idx+'"]')?.focus({preventScroll:true});return
 }
 if(cmd==='dispute'&&m?.items[i]?.answer){S.disputeIndex=i;S.disputeRev=m.items[i].rev;paint();app.querySelector('.pending button')?.focus();return}
 if(cmd==='newDraft'&&S.auth){
   if(frozen)return say('Resolva o erro de salvamento antes de criar outra reunião.',true)
   go(null);paint();app.querySelector('[data-in="goal"]')?.focus();return
 }
 if(cmd==='reviews'&&m){S.view='report';S.segment='';S.topic=null;paint();jumpReview();return}
 if(cmd==='ata'&&m){S.view='ata';S.finish=false;S.fixId=null;paint();return}
 if(cmd==='copyMinutes'&&m&&S.toText){
   try{await navigator.clipboard.writeText(S.toText());say('Ata copiada.')}catch{const el=app.querySelector('[data-minutes]');if(el){const r=document.createRange();r.selectNodeContents(el);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(r);say('Texto selecionado. Use Ctrl+C para copiar.')}}
   return
 }
  if(['home','logout','finish','end','discard'].includes(cmd)&&(S.mic||S.starting||S.draining))return say('Pare a captura e aguarde as transcrições.',true);
  if(local&&S.auth&&cmd==='backup')return download('pauta-copia.json',JSON.stringify(S.meetings,null,2),'application/json');
  if(local&&S.auth&&frozen&&cmd==='retry'&&!S.conflict){if(S.draining)return say('Aguarde o áudio.',true);S.saveError='';S.discard=false;frozen=false;save();paint();return}
  if((local||S.standalone)&&m&&cmd==='download')return download('ata-'+m.id+'.txt',S.toText());
  if(frozen&&!['log','report','minute','room','home','go','logout','discard'].includes(cmd)){say('Edição suspensa. Copie o que precisar e recarregue para sincronizar.',true);return}
  if(!S.auth&&!(local?['toggle','login'].includes(cmd):cmd==='profile'))return;
  if(cmd==='toggle'){S.register=!S.register;S.pass=S.repeat=''}
  if(cmd==='login'&&S.register&&S.repeat!==S.pass)return say('A confirmação de senha é diferente.',true);
  if(cmd==='login'){
    if(S.logging)return;
    S.logging=true;
    try{await bridge.req(S.register?'register':'login','POST',{email:S.email,password:S.pass});S.pass=S.repeat='';await loadAccount()}finally{S.logging=false}
    return
  }
  if(cmd==='logout'||cmd==='discard'){
   if(pending)return say('Aguarde a conclusão da análise.',true);
   S.exiting=true;await queue;
   if(local&&dirty&&cmd!=='discard'&&S.auth){S.exiting=false;S.discard=true;paint();return}
   halt();signout();paint();
   try{if(local)await bridge.req('logout','POST',{})}
   catch(err){if(err.status!==401)say('Dados removidos desta tela. A saída no servidor não foi confirmada. Confira a conexão.',true)}
   finally{S.exiting=false;if(local)bridge.bind('')}
   return
 }
  if(cmd==='dashboardSample'){
  const found=S.meetings.find(a=>a.examplePanel&&!a.end)
  if(found){go(found.id);S.view='report';paint();return}
  if(local&&S.meetings.length>=200)return say('Limite de 200 reuniões.',true)
  const sample=E.examplePanel()
  S.meetings.unshift(sample);go(sample.id);S.view='report';save();paint();return
 }
 if(cmd==='topic'&&m){S.topic=S.topic===i?null:i;S.segment='';S.fixId=null;paint();return}
 if(cmd==='search'){S.needle=S.search;S.fixId=null;paint();return}
 if(cmd==='resetSearch'){S.needle=S.search=S.byVoice='';paint();return}
 if(cmd==='segment'&&m){S.topic=null;S.segment=S.segment===k?'':k;S.fixId=null;paint();return}
 if(cmd==='follow'&&m?.end){S.choosing=!S.choosing;S.picks=E.followUps(m).slice(0,12).map((_,j)=>j);paint();return}
 if(cmd==='prepare'&&m?.end&&S.choosing){
   const chosen=E.followUps(m).filter((_,j)=>S.picks.includes(j))
   if(chosen.length<1||chosen.length>12)return say('Selecione de 1 a 12 assuntos.',true)
   resetDraft();go(null);S.goal=chosen.join('\n').slice(0,1500);S.edited=true;S.draft=chosen.map(label=>({label,done:false}))
   say('Pauta pronta para revisar. A reunião anterior foi preservada.');paint();return
 }
 if(m&&!m.end){
   if(cmd==='prepareVoice')return prepareVoice()
   if(cmd==='cancelPrep'){cancelPrep();paint();return}
   if(cmd==='soundcheck'&&local&&!S.checking){
    const seq=epoch;S.checking=true;S.system=null;paint()
    try{
      const result=await bridge.diagnose()
      if(seq===epoch)S.system=result
    }finally{if(seq===epoch){S.checking=false;paint()}}
    return
   }
   if(cmd==='paste'&&S.speech.trim())return say('Registre ou limpe a fala digitada antes de importar.',true)
   if(cmd==='paste'){S.importing=true;paint();app.querySelector('[data-in="transcript"]')?.focus();return}
   if(cmd==='closepaste'){S.importing=false;S.previewRows=null;S.previewText=S.transcript='';paint();return}
   if(cmd==='parse'||cmd==='import'){
    if(S.speech.trim())return say('Limpe a fala digitada antes de importar.',true);
    if(S.mic||S.starting||S.draining||m.entries.length)return say('Comece uma reunião vazia para importar.',true)
    const rows=E.parseTimeline(S.transcript,local?300:35)
    if(cmd==='parse'||S.previewText!==S.transcript||!S.previewRows){S.previewRows=rows;S.previewText=S.transcript;paint();return}
    const copy=JSON.parse(JSON.stringify(m))
    E.importTimeline(copy,rows)
    if(!local){
     const profiles=S.profiles.map((list,i)=>i===S.profile?S.meetings.map(x=>x===m?copy:x):list)
     if(new TextEncoder().encode(JSON.stringify(profiles)).length>14650)return say('O histórico da prévia está cheio. Use menos linhas ou a versão local.',true)
    }
    Object.assign(m,copy);S.previewRows=null;S.transcript=S.previewText='';S.importing=false;S.view='report';save();paint();say('Transcrição analisada. Confira as decisões.');return
   }
   if(cmd==='adjust'){
    const e=m.entries.find(x=>x.id===k)
    if(!e)return
    S.fixId=k;S.speaker=e.who;S.linkTopic='';paint();return
   }
   if(cmd==='nofix'){S.fixId=null;paint();return}
   if(cmd==='fix'&&S.fixId===k){
     const e=m.entries.find(x=>x.id===k),who=E.clean(S.speaker)
     if(!e||!who||who.length>60)return say('Informe um nome de até 60 caracteres.',true)
     if(S.linkTopic!==''&&e.i<0){
       const idx=Number(S.linkTopic),a=m.items[idx]
       if(!a||!['extra','later','other','detour','note'].includes(e.kind))return say('Confira o assunto selecionado.',true)
       if(a.locked&&a.stage!=='done')return say('Confira a marcação manual do assunto antes de vincular esta fala.',true)
       e.i=idx;e.kind='discussion';e.validated=true
       if(a.stage!=='done'){E.change(m,idx,'done');a.source=e.id}
       else m.changes.push({i:idx,at:Date.now(),action:'associate',evidence:e.id})
     }
     if(e.who!==who){e.sourceWho??=e.who;e.who=who}
     S.fixId=null;S.segment='';S.byVoice='';save();paint();return
   }
 }
 if(cmd==='af')S.actionFilter=k;
 if(cmd==='clearfilters'||cmd==='profile'){S.byPerson=S.until=S.actionFilter=''}
 if(cmd==='checktask'){const a=S.meetings.find(x=>x.id===k)?.actions?.[Number(action.split(':')[2])];if(a){a.done=!a.done;save()}}
 if(cmd==='divide'&&S.draft[i]&&S.draft.length<12){
    const d=S.draft[i],raw=d.label,el=app.querySelector('[data-idx="'+i+'"]'),cursor=el?.selectionStart;
    const edge=cursor>0&&cursor<raw.length?cursor:raw.search(/\s+e\s+|[,;]|\s+(?=prazo|entrega|data|pagamento)/i);
    const pos=edge>0?edge:raw.indexOf(' ',Math.floor(raw.length/2));
    if(pos<1)return say('Posicione o cursor no ponto em que deseja dividir o item.',true);
    const left=raw.slice(0,pos).trim(),right=raw.slice(pos).replace(/^[,;\s]+(?:e\s+)?/i,'').trim();
    if(!left||!right)return say('Escolha uma divisão entre duas palavras.',true);
    clearTimeout(timer);S.request++;S.edited=true;S.generating=false;d.label=left;
    S.draft.splice(i+1,0,{label:right[0].toLocaleUpperCase('pt-BR')+right.slice(1),done:false});
    paint();app.querySelector('[data-idx="'+(i+1)+'"]')?.focus();return
 }
 if(cmd==='desk'){go(null);S.view='desk'}
 if(cmd==='demos')S.includeDemo=!S.includeDemo;
 if(cmd==='summary'){go(k);S.view='report'}
 if(cmd==='account'){go(null);S.oldpass=S.newpass=S.repeat='';S.view='account'}
 if(cmd==='profile'&&!local&&(i===0||i===1)){
   resetDraft();go(null);S.profile=i;S.auth=true;S.meetings=S.profiles[i];S.draft=[];S.goal=S.speech='';S.includeDemo=false;S.filter='all'
 }
 if(cmd==='password'&&local){
  if(!S.newpass||S.newpass!==S.repeat||S.newpass.length<12||!S.oldpass)return say('Confira a senha atual e a confirmação da nova senha.',true);
  if(S.oldpass===S.newpass)return say('A nova senha precisa ser diferente da atual.',true);
  await queue;if(frozen)return;
  await bridge.req('password','POST',{current:S.oldpass,password:S.newpass});
  signout();say('Senha alterada. Entre novamente.');paint();return
 }
 if(cmd==='filter')S.filter=k;
 if(cmd==='task'){S.adding=true;S.task=S.person=S.due=''}
 if(cmd==='stoptask')S.adding=false;
 if(cmd==='savetask'&&m&&!m.end){
  if(!S.task.trim())return say('Descreva a ação.',true);
  (m.actions??=[]).push({task:S.task.trim(),person:S.person.trim(),due:S.due,done:false});S.adding=false;save()
 }
 if(cmd==='droptask'&&m&&!m.end){m.actions.splice(i,1);save()}
 if(cmd==='todo'&&m?.actions?.[i]){m.actions[i].done=!m.actions[i].done;save()}
 if(cmd==='flag'&&S.draft[i])S.draft[i].done=!S.draft[i].done;
  if(cmd==='home'){if(S.mic||S.starting)return say('Pare a captura na sala antes de sair.',true);go(null)}
  if(cmd==='go'){go(k);if(current()?.end)S.view='ata'}
  if(cmd==='remove')S.remove=k;
  if(cmd==='erase'&&S.remove===k){S.meetings=S.meetings.filter(x=>x.id!==k);S.remove=null;save()}
  if(cmd==='back'){S.remove=null;S.finish=false;S.consent=false}
  if(cmd==='clear'){S.clearing=true}
 if(cmd==='clearok'){resetDraft()}
 if(cmd==='keepdraft')S.clearing=S.replace=false;
 if(cmd==='sample'){
   if(S.goal.trim()||S.draft.length){say('Clique em Gerar agora para usar o texto que já escreveu.');return}
   S.goal='Precisamos definir quanto teremos de verba para o lançamento do produto e justificar o valor explicando onde o dinheiro será aplicado.'
 }
 if(['addtask','drop','flag'].includes(cmd)){clearTimeout(timer);S.request++;S.edited=true;S.generating=false}
 if(cmd==='addtask'&&S.draft.length<12){S.draft.push({label:'',done:false});paint();app.querySelector('[data-idx="'+(S.draft.length-1)+'"]')?.focus();return}
 if(cmd==='drop'){S.draft.splice(i,1);if(!S.draft.length)S.edited=false}
 if(cmd==='split'&&S.edited&&S.draft.length){S.replace=true;paint();return}
 if(['split','replace','sample','auto'].includes(cmd)){
   clearTimeout(timer);
   if(!S.goal.trim())return say('Escreva primeiro o objetivo da reunião.',true);
   const before=S.goal,seq=++S.request;
   let topics=E.split(before),origin='Sugestões por regras de texto';
   S.replace=false;
   if(local){
    S.generating=true;paint();
    try{
     const r=await bridge.req('agenda','POST',{text:before});
     const list=Array.isArray(r.topics)?[...new Set(r.topics.map(E.clean).filter(Boolean))]:[];
     if(list.length&&list.length<=12&&list.every(x=>x.length<=150)&&!(list.length===1&&(topics.length>1||list[0].toLowerCase()===E.clean(before).toLowerCase()))){
      topics=list;origin='Ollama local'
     }
    }catch{}finally{if(seq===S.request)S.generating=false}
   }
   if(gone||S.request!==seq||S.goal!==before||S.view!=='home'||!S.auth)return;
   S.draft=topics.map(label=>({label,done:false}));S.edited=false;S.suggested=before;S.origin=origin;
   if(!topics.length)say('Acrescente detalhes sobre o que precisa ser tratado.',true);
 }
 if(cmd==='create'||cmd==='demo'){
   if(cmd==='create'&&!S.goal.trim())return say('Escreva o que você quer discutir.',true);
   if(cmd==='create'&&!S.edited&&S.suggested!==S.goal)return act('split');
   const labels=S.draft.map(d=>E.clean(d.label));
   if(cmd==='create'&&(!labels.length||labels.length>12||labels.some(l=>!l||l.length>150)||new Set(labels.map(l=>l.toLowerCase())).size!==labels.length))return say('Use de 1 a 12 assuntos diferentes, sem campos vazios.',true);
   const x=cmd==='demo'?E.demo():E.make(E.titleFor(S.goal,labels),E.clean(S.goal),labels);
   if(cmd==='create')S.draft.forEach((d,j)=>{if(d.done)x.items[j].stage='done'});
   if(local&&S.meetings.length>=200)return say('Limite de 200 reuniões. Baixe suas atas e libere espaço antes de criar outra.',true);
   S.meetings.unshift(x);S.filter='all';if(cmd==='create')resetDraft();go(x.id);save()
 }
 if(cmd==='editTitle'&&m){S.rename=m.title;S.renaming=true;paint();const el=app.querySelector('[data-in="rename"]');el?.focus();el?.select();return}
 if(cmd==='cancelTitle')S.renaming=false;
 if(cmd==='saveTitle'&&m&&S.renaming){
    const label=E.clean(S.rename);
    if(!label||label.length>100)return say('Digite um título de até 100 caracteres.',true);
    m.title=label;S.renaming=false;save();say('Título atualizado.')
 }
  if(m){
   if(['room','report','log'].includes(cmd)){S.segment='';S.topic=null;S.fixId=null;S.view=cmd;S.finish=false;S.open=-1}
   if(cmd==='minute')S.minute=!S.minute;
   if(!m.end){
    if(['keep','talk','use','unset'].includes(cmd)){E.resolve(m,k,cmd);save();say('Revisão registrada. Confira a ata.')}
    if(cmd==='next'){const e=E.step(m);say(e?.kind==='blocked'?'Correção mantida. A fala está no histórico.':e?.kind==='decision'?'Decisão registrada automaticamente. Você pode desfazer.':'Fala registrada.');save()}
    if(cmd==='send'){S.guard=null;
     if(!S.speech.trim())return say('Digite uma fala para registrar.',true);
     const t=S.speech;S.speech='';return enter(m,S.who,t,'Texto')
    }
    if(cmd==='write'){S.open=i;S.answer=''}
    if(cmd==='close')S.open=-1;
    if(['done','pending','dispute','resume','confirm','reopen'].includes(cmd)){
     if(cmd==='confirm'&&!S.answer.trim())return say('Descreva a decisão.',true);
     E.change(m,i,cmd,S.answer);S.open=-1;S.answer='';save();
     say(m.items[i].label+' · '+(cmd==='resume'?'Automação ativa. Aguardando novas falas.':cmd==='reopen'?'Decisão desfeita. Discussão preservada. Automação pausada.':'Correção registrada. Automação pausada neste item.'))
    }
    if(['extra','later','detour','note'].includes(cmd)){const e=m.entries.find(e=>e.id===k);if(e&&['extra','later','detour','other','note','review'].includes(e.kind)&&!e.conflict){e.kind=cmd;S.segment='';save()}}
    if(cmd==='finish'){if(S.mic||S.starting)return say('Pare a captura na sala antes de encerrar.',true);S.finish=true}
    if(cmd==='end'){
     if(m.items.some((a,i)=>E.conflicts(m,i).length)){S.view='report';S.finish=false;paint();return say('Escolha a versão válida ou deixe o assunto em aberto antes de encerrar.',true)}
     if(pending||S.starting)return say('Aguarde o término do processamento antes de encerrar.',true);
     halt();m.end=Date.now();S.view='report';S.finish=false;save()
    }
    if(cmd==='capture'||cmd==='micOnly'){
      if(S.starting||S.draining)return;
      if(S.mic)return drain(m);
      S.finish=false;S.voiceMessage='';S.onlyMic=cmd==='micOnly';S.consent=false;S.audioInfo='Aguardando áudio…'
    }
    if(cmd==='audio'&&(local||S.prepared)&&!S.starting&&!S.mic&&!S.draining&&!m.demo&&m.timeline!=='import')return begin(m)
   }
  }
  paint(action);if(['keep','talk','use','unset'].includes(cmd)&&S.view==='report')jumpReview()
 }
 function clicked(e){const b=e.target.closest('button[data-action]');if(b&&app.contains(b))act(b.dataset.action).catch(err=>{if(local&&S.auth&&err.status===401){lockAccount();return}say(err.message||'Não foi possível concluir.',true);if(S.auth){S.oldpass=S.newpass=S.repeat='';paint()}})}
function input(e){
 const t=e.target,k=t.dataset.in;
 if(t.dataset.idx!=null){clearTimeout(timer);const d=S.draft[Number(t.dataset.idx)];if(d){d.label=t.value;S.edited=true;S.request++;if(S.generating){S.generating=false;paint()}}return}
 if(['search','speaker','linkTopic','transcript','answer','goal','rename','speech','who','pass','email','oldpass','newpass','repeat','task','person','due'].includes(k))S[k]=t.value;
 if(k==='goal'&&!e.isComposing)schedule()
 if(k==='transcript'&&S.previewRows){S.previewRows=null;paint()}
}
function signout(){session++;dirty=false;frozen=false;baseline.clear();S.toText=null;S.saveError='';S.discard=S.conflict=false;S.byPerson=S.until=S.actionFilter='';S.profiles=local?[[],[]]:S.profiles;resetDraft();
 go(null);S.auth=false;S.meetings=[];S.register=false;S.draft=[];S.request++;S.filter='all';S.includeDemo=false;
 S.pass=S.oldpass=S.newpass=S.email=S.storage=S.goal=S.repeat=S.task=S.person=S.due='';
}
function toggled(e){
 const d=e.target.dataset;
 if(['byPerson','until'].includes(d.in)){S[d.in]=e.target.value;paint();return}
 if(d.in==='byVoice'){S.byVoice=e.target.value;S.fixId=null;paint();return}
 if(d.in==='linkTopic'){S.linkTopic=e.target.value;return}
 if(d.pick!=null){const id=Number(d.pick);S.picks=S.picks.filter(x=>x!==id);if(e.target.checked)S.picks.push(id);return}
 if(d.flag!=null)act('flag:'+d.flag)
 if(d.todo!=null)act('todo:'+d.todo)
 if(d.mark!=null)act((e.target.checked?'done:':'dispute:')+d.mark);
}
 app.addEventListener('change',toggled);
 app.addEventListener('input',input);app.addEventListener('click',clicked);
 function beforeExit(e){if((local||S.standalone)&&(dirty||pending||S.mic||S.starting||S.draining)){e.preventDefault();e.returnValue=''}}
 if(local||S.standalone)window.addEventListener('beforeunload',beforeExit);
 window.addEventListener('pagehide',halt);
 if(S.standalone){try{accept(JSON.parse(localStorage.getItem('pauta.07')||'null'))}catch{status('Somente nesta sessão')}S.auth=true;S.meetings=S.profiles[0];go(null)}
 else if(!local){accept(window.openai?.widgetState);window.addEventListener('openai:set_globals',onState)}
 else loadAccount().catch(e=>{if(!gone&&e.status!==401)say(e.message,true)});
 paint();
 return ()=>{gone=true;clearTimeout(timer);halt();app.removeEventListener('change',toggled);app.removeEventListener('input',input);app.removeEventListener('click',clicked);window.removeEventListener('openai:set_globals',onState);window.removeEventListener('pagehide',halt);if(local||S.standalone)window.removeEventListener('beforeunload',beforeExit)}
}
export {mount,renderParts}
export function createCapture(navigator,AudioContext,MediaStream,AudioWorkletNode,Blob,moduleURL='/pauta-worklet.js'){
function wav(samples){
 const buffer=new ArrayBuffer(44+2*samples.length),v=new DataView(buffer);
 function write(pos,s){for(let i=0;i<s.length;i++)v.setUint8(pos+i,s.charCodeAt(i))}
 write(0,'RIFF');v.setUint32(4,buffer.byteLength-8,true);write(8,'WAVEfmt ');v.setUint32(16,16,true);
 v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);write(36,'data');v.setUint32(40,samples.length*2,true);
 samples.forEach((n,i)=>v.setInt16(44+2*i,Math.max(-1,Math.min(1,n))*32767,true));
 return new Blob([buffer],{type:'audio/wav'})
}
async function capture(send,fail,levels,onlyMic=false,meter=()=>{}){
 const streams=[],nodes=[],level=['—','—'],ticks=new Map(),acks=[];
 let ctx,closed=false,queued=0,queue=Promise.resolve(),finishing,warning='';
 function cleanup(){
   closed=true;
   for(const n of nodes){n.port.onmessage=null;n.disconnect()}
   for(const s of streams)for(const t of s.getTracks()){t.onended=null;t.stop()}
   if(ctx)ctx.close().catch(()=>{})
 }
 function close(){
   if(finishing)return finishing;
   finishing=(async()=>{
     const flushed=nodes.map((node,i)=>new Promise(resolve=>{acks[i]=resolve;node.port.postMessage('finish')}));
     for(const s of streams)for(const t of s.getTracks()){t.onended=null;t.stop()}
     let timeout;
     await Promise.race([Promise.all(flushed),new Promise(r=>{timeout=setTimeout(()=>{warning=warning||'O último trecho pode estar incompleto.';r()},1200)})]);
     clearTimeout(timeout);cleanup();await queue;return warning
   })();
   return finishing
 }
 function interrupt(reason){
   if(warning)return;warning=reason;
   if(!finishing){close();fail(reason)}
 }
 try{
  if(!onlyMic){
  const tab=await navigator.mediaDevices.getDisplayMedia({audio:{suppressLocalAudioPlayback:false},video:true,preferCurrentTab:false,selfBrowserSurface:'exclude',systemAudio:'exclude'});
  streams.push(tab);
  const surface=tab.getVideoTracks()[0]?.getSettings().displaySurface;
  if(surface!=='browser')throw Error('Selecione só a aba do Google Meet.');
  if(!tab.getAudioTracks().length)throw Error('Sem áudio da chamada. Escolha a aba do Meet com a opção de compartilhar áudio.');
  for(const v of tab.getVideoTracks())v.stop();
  }
  const mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});streams.push(mic);
  ctx=new AudioContext({sampleRate:16000});await ctx.resume();
  if(ctx.sampleRate!==16000)throw Error('Taxa de áudio incompatível.');
  await ctx.audioWorklet.addModule(moduleURL);
  for(const [idx,stream] of streams.entries()){
    const track=stream.getAudioTracks()[0];
    if(track.readyState!=='live')throw Error('Perda da fonte de áudio. Tente compartilhar a aba novamente.');
    track.onended=()=>{if(!closed){interrupt('Uma das fontes foi desconectada.')}};
    const from=ctx.createMediaStreamSource(new MediaStream([track])),node=new AudioWorkletNode(ctx,'pauta-capture',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:'explicit'});
    node.onprocessorerror=()=>{if(!closed)interrupt('Falha no processamento do áudio. Inicie a captura novamente.')};nodes.push(node);from.connect(node);node.connect(ctx.destination);
    node.port.onmessage=({data:msg})=>{
     if(closed)return;
     const who=idx||onlyMic?'Meu microfone':'Meet';
     if(msg.end){acks[idx]?.();return}
     if(msg.tick!=null){
       const frame=ticks.get(msg.tick)||{};
       frame[who]=track.muted?null:msg.hot;ticks.set(msg.tick,frame);
       if(Object.keys(frame).length===streams.length){meter(frame);ticks.delete(msg.tick)}
       if(ticks.size>200)ticks.delete(ticks.keys().next().value);
       if(msg.tick%4===0){
         level[idx]=track.muted?'fonte muda':msg.hot?'com som':'baixo';
         levels(onlyMic?'Microfone: '+level[0]:'Meet: '+level[0]+' · Microfone: '+level[1])
       }
       return
     }
     if(!msg.data?.length)return;
     if(queued>=8){interrupt('Fila de áudio cheia. Há trechos sem transcrição.');return}
     queued++;
     const at=Date.now();
     queue=queue.then(()=>send(who,wav(msg.data),msg.more,at)).catch(()=>interrupt('Falha ao transcrever. Confira as lacunas.')).finally(()=>queued--)
    }
  }
  ctx.onstatechange=()=>{if(!closed&&!finishing&&ctx.state!=='running')interrupt('Processamento do áudio interrompido pelo dispositivo.')}
  return close
 }catch(e){cleanup();if(e.name==='NotAllowedError')throw Error('Captura não autorizada. Você pode continuar digitando as falas.');throw e}
}
capture.silent=()=>wav(new Float32Array(16000))
return capture
}
export function start(root){
let guard="";
const capture=(...args)=>createCapture(navigator,window.AudioContext,window.MediaStream,window.AudioWorkletNode,Blob)(...args)
async function req(path,method,body){
 const audio=body instanceof Blob;
 const r=await fetch('/api/'+path,{method,headers:body?{'X-Pauta-Session':guard,'Content-Type':audio?'audio/wav':'application/json'}:{},body:audio?body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(50000)});
 const data=await r.json();if(!r.ok)throw Object.assign(Error(data.error||'Falha no serviço local.'),{status:r.status});return data
}
async function diagnose(){
 const supported=v=>v?'Disponível':'Indisponível'
 const devices=navigator.mediaDevices
 const data=[
   ['Microfone no navegador',supported(devices?.getUserMedia)],
   ['Áudio da aba',supported(devices?.getDisplayMedia)],
   ['Processamento de áudio',supported(window.AudioContext&&window.AudioWorkletNode)]
 ]
 const checks=await Promise.allSettled([
  req('status','GET'),
  req('audio','POST',createCapture(navigator,window.AudioContext,window.MediaStream,window.AudioWorkletNode,Blob).silent())
 ])
 for(const r of checks)if(r.status==='rejected'&&r.reason?.status===401)throw r.reason
 const [services,voice]=checks
 data.push(['Sessão e banco',services.status==='fulfilled'?'Conectados':'Verifique o servidor'],['Whisper · teste com silêncio',voice.status==='fulfilled'?'Respondeu':'Verifique o Whisper'],['Ollama · modelo local',services.status==='fulfilled'?services.value.model:'Não verificado'])
 return data
}
return mount(root,{req,capture,diagnose,bind:v=>{guard=v}},engine(),renderParts)
}

