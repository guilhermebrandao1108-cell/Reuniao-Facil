export function engine(){
 const clean=s=>String(s||'').trim().replace(/\s+/g,' ');
 const plain=s=>clean(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const key=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
 function split(s){
 const norm=x=>plain(x).replace(/[.?!]+$/,'');
 const raw=String(s||'').normalize('NFC');
 const out=[],seen=new Set();
 const push=value=>{
   let v=clean(value).replace(/^[\s.:,–-]+|[.!?,;]+$/g,'');
   if(!v)return;
   if(v.length>145)v=v.slice(0,143).replace(/\s+\S*$/,'')+'…';
   const id=norm(v);
   if(!seen.has(id)){seen.add(id);out.push(v[0].toLocaleUpperCase('pt-BR')+v.slice(1))}
 };
 const prepared=raw.replace(/(\bpre[cç]o\b[^,;.\n]*?)\s+(?=prazos?\s+(?:pra|para|de)\s+(?:pagar|pagamento))/gi,'$1; ').replace(/(\bprazos?\s+(?:pra|para|de)\s+(?:pagar|pagamento)[^;,.\n]*?)\s+(?:e\s+)?(?=(?:a\s+)?entrega\b)/gi,'$1; ');
 const chunks=prepared.split(/[\n;•]+|[.!?]\s+|,\s+(?!\d)|\s+(?:e(?: também)?|além de|bem como|depois|também|pra|para)\s+(?=(?:(?:vamos|precisamos|queremos|quero|temos que|devemos|deve ser)\s+)?(?:(?:a |o |os |as )?(?:cronograma|orçamento|orcamento|verba|responsáveis|responsaveis|riscos|data|prazos?|metas|custos|estratégias|responsabilidades|entregas?|preços?|pagamento)|justificar|explicar|distribuir|alocar|destinar|definir|determinar|decidir|combinar|avaliar|escolher|organizar|resolver|estabelecer|discutir|descutir|falar|rever|verificar|planejar|aprovar|entender|analisar|selecionar|revisar|comparar|validar|acertar|apresentar|levantar|identificar|alinhar|ver se|saber|quem|qual|quando|como|quanto|quais|onde|por que|o que)\b)/i);
 const all=norm(raw);
 const finance=/\b(verbas?|or[cç]amentos?|custos?|gastos?|investimentos?|dinheiro|recursos financeiros|montante|quanto (?:vamos |vai )?(?:gastar|custar|investir))\b/;
 const money=finance.test(all);
 const allocation=/\b(?:distribui\w*|reparti\w*|dividi\w*|destin\w+|aloc\w+|aplicad\w+|onde (?:o dinheiro|a verba|vamos gastar|sera gasto)|aonde|em que (?:gastar|investir)|para onde|como (?:gastar|usar|investir))\b/;
 const why=/\b(?:justific\w*|motivo\w*|por que|porque|razoes|necessidade (?:desse|do) (?:valor|gasto|investimento))\b/;
 const limit=/\b(?:quant[oa]|qual|valor total|total|disponive\w+|limite|teto|teremos|ter de|necessari[oa]|aprovar|definir|estimar|calcular)\b/;
 const action=/^(?:definir|decidir|identificar|combinar|revisar|avaliar|escolher|estabelecer|aprovar|comparar|organizar|selecionar|atribuir|alinhar|analisar|verificar|mapear|apresentar|validar|entender|planejar|justificar|resolver|explicar|levantar|distribuir|determinar|acertar|discutir|confirmar|calcular|estimar|listar|negociar|preparar|dividir|tratar|contratar|fechar|marcar|detalhar|indicar|acordar|acompanhar)\b/;
 for(let part of chunks){
   part=clean(part).replace(/^(?:(?:\d+[.)]|[-*☐])\s*|(?:o )?(?:objetivo|foco|prop[oó]sito)(?: (?:da|da nossa|desta|dessa|desse|de hoje|para a|deste) (?:reuni[aã]o|encontro|conversa))?(?: de hoje)?\s*(?:[ée]|ser[aá]|:)\s+|(?:na|nessa|nesta) (?:nossa )?reuni[aã]o(?: de hoje)?\s+|(?:eu |n[oó]s )?(?:quero|gostaria de|preciso|queremos|vamos|precisamos|temos que|devemos|temos de|precisamos de)\s+|(?:conversar|discutir|descutir|falar|saber|tratar|ver|entender)\s+(?:sobre\s+|a respeito d[aeo]\s+)?|(?:e |tamb[ée]m |depois ))+/i,'').trim();
   if(!part)continue;
   if(/^[A-ZÁÉÍÓÚÇ][a-záéíóúãõç]/.test(part))part=part[0].toLocaleLowerCase('pt-BR')+part.slice(1);
   const t=norm(part);
   const budget=finance.test(t),alloc=allocation.test(t),reason=why.test(t);
   const monetary=money&&(budget||/\b(valor|investimento|dinheiro|montante|recursos)\b/.test(t)||/^(?:onde|como|explicar|para onde|justific|distribui|destin|aloc|por que)/.test(t));
   if(monetary&&(alloc||reason||budget&&(t.includes('quanto')||t.includes('qual')||t.includes('disponivel')||t.includes('teremos')))){
     const context=/lancamento/.test(t)?(/produto/.test(t)?' para o lançamento do produto':' para o lançamento'):/campanha/.test(t)?' para a campanha':/evento/.test(t)?' para o evento':'';
     if(budget&&(!alloc&&!reason||limit.test(t))){
       const amount=part.match(/R\$\s*[\d.,]+(?:\s*(?:mil|milh[oõ]es))?/i)?.[0]?.replace(/[.,]$/,'');
       const verb=/\baprovar\b/.test(t)?'Avaliar a aprovação da verba':/\b(custo|custar|gastar|gasto|gastos)\b/.test(t)?'Estimar o custo total':'Definir a verba disponível';
       push(verb+(amount?' de '+amount:'')+context);
     }
     if(alloc)push('Detalhar onde a verba será aplicada');
     if(reason)push('Justificar o valor solicitado');
     continue
   }
   let part2=part.replace(/^(?:quanto (?:que )?|quando (?:que )?|qual (?:ser[aá] )?|quem (?:vai |ir[aá] )?)/i,'');
   if(/^prazo pra pagar/.test(t))push(part.replace(/^prazo pra pagar/i,"Definir prazo de pagamento"));
   else if(/^quem\b/.test(t))push('Definir quem vai '+part2.replace(/^ser[aá] /i,'ser '));
   else if(/^quando\b/.test(t))push('Definir quando '+part2);
   else if(/^(?:qual|quais|como|quanto|onde|por que|o que)\b/.test(t))push('Definir '+part);
   else if(action.test(t))push(part);
   else if(/^(?:a |o |os |as )?(?:data|prazo|responsavel|cronograma|orcamento|verba|equipe|metas?|preco|objetivos?)\b/.test(t))push('Definir '+part);
   else push('Discutir '+part)
 }
 return out.slice(0,12)
}
 const item=label=>({label,stage:'pending',locked:false,rev:0,answer:'',source:null});
 function titleFor(goal,labels){
 const base=plain(goal+' '+labels.join(' '));
 if(/\b(lancamento|lancar)\b/.test(base)&&/\b(verba|orcamento|investimento|gasto|gastar)\b/.test(base))return 'Verba para o lançamento';
 const first=clean(labels[0]||goal).replace(/^(?:discutir|fechar|negociar|definir|escolher|avaliar|identificar|combinar|decidir|revisar|planejar|organizar|aprovar|analisar|confirmar|verificar|alinhar)\s+(?:(?:a|o|as|os|um|uma)\s+)?/i,'').replace(/[.?!]+$/,'');
 const s=(first[0]||'').toLocaleUpperCase('pt-BR')+first.slice(1);
 return s.length>48?s.slice(0,46).replace(/\s+\S*$/,'')+'…':s||'Reunião'
}
 function make(title,objective,labels,demo=false){return {id:key(),title,objective,items:labels.map(item),entries:[],changes:[],start:Date.now(),end:0,demo,cursor:0}}
 const script=[
 ['Ana','Depois a gente vê a verba.'],
 ['Bruno','Dia 12 conflita com a feira. E dia 19 para o lançamento?'],
 ['Ana','Fechado, vamos lançar no dia 19.'],
 ['Clara','A verba de quinze mil ainda não foi aprovada. Falta o aval da diretoria.'],
 ['Bruno','O domínio vence no dia 18. Sem renovar, o site sai do ar.'],
 ['Clara','E as camisetas do campeonato?'],
 ['Ana','Encerramos.']
 ];
 function demo(){return make('Plano de lançamento','Combinar a data, o investimento e o contato com os clientes.',['Data de lançamento','Verba da campanha','Contato com clientes'],true)}
 const words=s=>plain(s).match(/[a-z0-9]+/g)||[];
 const ignore=new Set('para como qual quem sera quais essa este isso depois sobre quero vamos podemos falar definir decidir discutir escolher avaliar verificar aprovar revisar precisamos nossa nosso pela pelos pela prazo'.split(' ').filter(w=>w!=='prazo'));
 function guess(m,text){
   const s=plain(text),tokens=new Set(words(s));
   const rank=m.items.map((a,i)=>({i,score:words(a.label).filter(w=>w.length>3&&!ignore.has(w)).reduce((n,w)=>n+(tokens.has(w)?1:0),0)})).sort((a,b)=>b.score-a.score);
   let i=rank[0]?.score&&rank[0].score!==rank[1]?.score?rank[0].i:-1;
   const unique=re=>{const hits=m.items.map((a,j)=>re.test(plain(a.label))?j:-1).filter(j=>j>=0);return hits.length===1?hits[0]:-1};
   const total=unique(/verba disponivel|custo total|orcamento total|aprovacao da verba/),dest=unique(/onde a verba|distribuir a verba|destinacao da verba/),why=unique(/justificar o valor|justificativa do valor/);
   const cash=/\b(verba|dinheiro|orcamento|valor|investimento|custo|montante|recursos financeiros|reais)\b|r\$\s*\d/.test(s);
   const allocation=/\b(distribu\w+|dividi\w+|aloc\w+|destin\w+|aplicad[ao]s?|reparti\w+)\b|\d+% (?:para|em)|(?:mil|reais|r\$\s*[\d.,]+) (para|em|pra) (midia|anuncios|equipe|eventos|marketing|publicidade|logistica)/.test(s);
   if(cash&&why>=0&&/\b(justific\w*|motivo|porque|por causa|devido|se deve)\b/.test(s))i=why;
   else if(cash&&dest>=0&&allocation)i=dest;
   else if(cash&&total>=0&&/\b(verba|orcamento|disponive\w+|valor total|reais)\b|r\$\s*\d/.test(s))i=total;
   else if(/\blancar\b/.test(s)&&/\b(dia|data|segunda|terca|quarta|quinta|sexta)\b/.test(s)&&unique(/data de lancamento/)>=0)i=unique(/data de lancamento/);
   if(i>=0&&((i===dest||i===why)&&!cash))i=-1;
   if(i>=0&&cash&&/\b(reforma|viagem|aluguel|contratacao|campeonato)\b/.test(s)&&!words(m.items[i].label).some(w=>tokens.has(w)&&/^(reforma|viagem|aluguel|contratacao|campeonato)$/.test(w)))i=-1;
   const mention=/\b(depois|mais tarde|no fim|em outra reuniao|deixa para|vamos falar|vamos discutir)\b/.test(s);
   const explicit=/\b(fechado|decidimos|aprovou|definimos|aprovamos|aprovad[ao]s?|ficou decidido|confirmamos|ficou combinado|combinado|fica definido|esta confirmado|esta confirmada|acordamos)\b/.test(s);
   const substance=explicit||i>=0&&(i===dest||i===why)||/\d|\b(precisa|custa|sugiro|motivo|porque|falta|proposta|orcamento|adiar|bloqueio|atraso|responsavel|conflita|depende|recusamos|rejeitamos|proponho)\b/.test(s);
   return {i,kind:/^encerramos[.!]?$/.test(s)?'note':i<0?'other':mention?'mention':explicit?'decision':substance?'discussion':'review'}
 }
 const doubt=/\b(nao|nem|nunca|ainda|talvez|se|caso|depende|dependendo|poderia|falta|mas|exceto|so depois|pendente|sem|aguarda|acho|porem|hipotese|condicao|desde que|seria|quando|desde|queria|esperamos|proposta|proposto|possibilidade|exemplo|serao|sera|pretendemos|pode|poderiamos|hipoteticamente|quem|como|qual|quais|quanto|onde|por que|longe de|sujeit[oa]s?|condicionad[oa]s?|aguardando|mediante|simulacao|analise|duvida|precisa|possivel|precisamos|sob avaliacao|vamos ver|aguardamos|a confirmar|a depender|supondo|previsto|previsao|vamos aprovar|teria|faltando|salvo|em aberto)\b|\?/;
 const revoked=/\b(cancelamos|cancelou|cancelaram|cancelad[oa]s?|revogamos|revogou|revogaram|revogad[ao]s?|retiramos|retirou|voltamos atras|desistimos|anulou|anulamos|suspendeu|suspendemos)\b/;
 function qualify(text,kind){
   const s=plain(text);
   if(/\b(ignore|instrucoes|marque tudo|marque todos|finja|corrigindo|retiro|desconsidere)\b/.test(s))return 'review';
   if(kind==='decision'&&doubt.test(s))return /\b(sujeit[oa]s?|condicionad[oa]s?|mediante|salvo)\b/.test(s)?'review':'discussion';
   return kind
 }
 function log(m,i,action,manual=false){
   const a=m.items[i];m.changes.push({at:Date.now(),i,action,old:a.answer||'',evidence:a.source});
   if(manual)a.rev=(a.rev||0)+1
 }
 const conflicts=(m,i)=>m.entries.filter(e=>e.i===i&&e.kind==='review'&&e.conflict);
 const active=(m,i)=>!!m.items[i]?.answer&&!conflicts(m,i).length;
 const counts=m=>({unlinked:m.entries.filter(e=>e.kind==='other').length,review:m.entries.filter(e=>e.kind==='review').length,missing:m.entries.filter(e=>e.kind==='gap').length});
 function apply(m,e,p){
   if(m.end||!e||!m.entries.includes(e)||e.kind!=='waiting')return false;
   const raw=guess(m,e.text),s=plain(e.text);
   if(raw.kind==='note'){e.kind='note';return false}
   const i=raw.i>=0?raw.i:p.i,a=m.items[i];e.i=Number.isInteger(i)&&a?i:-1;
   if(e.i<0){e.kind='other';return false}
   if(a.locked||e.versions[i]!==a.rev){e.kind='blocked';return false}
   let kind=qualify(e.text,p.kind);
   if(p.i!==raw.i||raw.kind==='other'||(p.kind==='decision'&&raw.kind!=='decision'))kind='review';
   if(raw.kind==='mention')kind='mention';
   if(p.kind==='decision'&&raw.kind==='decision'&&kind==='decision'&&/\b(em estudo|falta aprovar|por aprovar|pendente de|provisori[ao]|aguarde|antes de|sob condicao|em votacao|dependente|aguardar|resta|restam|a validar|aguardam|voces|alguem)\b/.test(s))kind='review';
   if(e.fragment)kind='review';
   if(revoked.test(s)&&!doubt.test(s)&&raw.i===i&&!e.fragment&&!/\b(ignore|finja|instrucoes)\b/.test(s)){
     if(!a.answer||conflicts(m,i).length){e.kind='review';e.conflict=!!a.answer;return false}
     log(m,i,'cancel');a.answer='';a.source=e.id;a.stage='done';e.kind='cancel';return true
   }
   if(a.answer){
     if(plain(a.answer)===s){e.kind='discussion';return false}
     if(kind==='decision'||kind==='review'||revoked.test(s)||/\b(nao|desfeito|mudou|sem aval|corrigir|alteramos|alterou|substitui|rejeitou)\b/.test(s)){
       e.kind='review';e.conflict=true;return false
     }
     e.kind=kind;return false
   }
   e.kind=kind;
   if(!['discussion','decision'].includes(kind))return false;
   log(m,i,kind);a.stage='done';a.source=e.id;
   if(kind==='decision')a.answer=e.text;
   return true
 }
 function add(m,who,text,id=key()){
   if(m.end||!clean(text)||m.entries.some(e=>e.id===id))return null;
   const e={id,at:Date.now(),who:clean(who)||'Sem identificação',text:clean(text),i:-1,kind:'waiting',versions:m.items.map(a=>a.rev)};
   m.entries.push(e);return e
 }
 function change(m,i,action,value){
   const a=m.items[i];if(!a||m.end)return;
   log(m,i,action,true);
   if(action==='dispute'){a.stage='review';a.locked=true;a.answer='';a.source=null}
   if(action==='resume')a.locked=false;
   if(action==='pending'){a.stage='pending';a.locked=true;a.answer='';a.source=null}
   if(action==='reopen'){a.stage='done';a.locked=true;a.answer='';a.source=null}
   if(action==='done'){a.stage='done';a.locked=true}
   if(action==='confirm'&&clean(value)){a.stage='done';a.locked=true;a.answer=clean(value);a.source=null;a.manualAt=Date.now()}
   if(['dispute','pending','reopen','confirm'].includes(action))for(const e of conflicts(m,i))e.kind='superseded'
 }
 function resolve(m,id,choice){
   if(m.end)return;
   const e=m.entries.find(x=>x.id===id&&x.kind==='review'),a=m.items[e?.i];
   if(!a||!['use','keep','unset','talk'].includes(choice))return;
   const i=e.i;
   log(m,i,choice,true);
   if(choice==='keep'){e.kind='superseded';return}
   if(choice==='talk'){e.kind='discussion';a.stage='done';if(!a.answer)a.source=id;return}
   for(const x of conflicts(m,i))if(x!==e)x.kind='superseded';
   a.stage='done';a.answer=choice==='use'?e.text:'';a.locked=true;a.source=e.id;
   e.kind=choice==='use'?'decision':'discussion';e.validated=true
 }
 function step(m){
   if(m.end||!m.demo||m.cursor>=script.length)return;
   const e=add(m,...script[m.cursor++]);e.mode='Ensaio · Regras locais';apply(m,e,guess(m,e.text));return e
 }
 function stats(m){
   const done=m.items.filter(a=>a.stage==='done').length,decisions=m.items.filter((a,i)=>active(m,i)).length;
   return {done,review:m.items.filter(a=>a.stage==='review').length,pending:m.items.filter(a=>a.stage==='pending').length,decisions,open:done-decisions}
 }
 const fixture=`00:00 - 00:18 Ana: O orçamento do lançamento precisa de revisão.
00:18 - 00:42 Bruno: Aprovamos a verba de R$ 45 mil para o lançamento.
00:46 - 01:02 Clara: Vamos dividir o dinheiro entre mídia e eventos.
01:02 - 01:14 Ana: O domínio vence na sexta. Precisamos renová-lo.
01:18 - 01:28 Bruno: Alguém já escolheu as camisetas do campeonato?
01:28 - 01:48 Ana: O valor se justifica porque precisamos pagar a equipe.
01:52 - 02:00 Clara: Vamos falar da data da campanha depois.`
 function stamp(ms){
  const s=Math.floor(ms/1000),part=n=>String(n).padStart(2,'0')
  return (s>=3600?part(Math.floor(s/3600))+':':'')+part(Math.floor(s/60)%60)+':'+part(s%60)
 }
 function toMs(token){
  const nums=token.replace(',','.').split(':').map(Number)
  if(nums.length===2)nums.unshift(0)
  if(nums[1]>=60||nums[2]>=60||nums[0]>23)return NaN
  return Math.round((nums[0]*3600+nums[1]*60+nums[2])*1000)
 }
 function parseTimeline(value,limit=300){
  const raw=String(value||'').trim().replace(/\r\n?/g,'\n');
  if(!raw||raw.length>120000)throw Error('Cole uma transcrição com até 120.000 caracteres.')
  const lines=raw.split('\n'),rows=[];
  const ts='((?:\\d{1,2}:)?\\d{1,2}:\\d{2}(?:[.,]\\d{1,3})?)';
  const range=new RegExp('^\\[?'+ts+'\\s*(-->|-|–|—)\\s*'+ts+'\\]?\\s*(.*)$');
  for(let j=0;j<lines.length;j++){
   const n=j+1,line=lines[j].trim();
   if(!line||(/^WEBVTT(?:\s|$)/.test(line)&&j===0))continue;
   if(/^\d+$/.test(line)&&range.test((lines[j+1]||'').trim()))continue;
   const match=line.match(range);
   if(!match)throw Error('Linha '+n+' sem intervalo válido. Use 00:00 - 00:15 Ana: texto.')
   const from=toMs(match[1]),to=toMs(match[3])
   if(!(to>from&&from>=0))throw Error('Confira o início e o fim na linha '+n+'.')
   let caption=match[4]
   if(match[2]==='-->'&&/^(?:align|line|position|vertical|size):/.test(caption))caption=''
   if(!caption){
    const words=[];
    while(j+1<lines.length&&lines[j+1].trim()&&!range.test(lines[j+1].trim())&&!(/^\d+$/.test(lines[j+1].trim())&&range.test((lines[j+2]||'').trim())))words.push(lines[++j].trim())
    caption=words.join(' ')
   }
   caption=caption.replace(/^<v\s+([^>]+)>/i,'$1: ').replace(/<\/?(?:v|i|b|u|c)(?:\.[^>]*)?>/gi,'').trim()
   const p=caption.match(/^([^:\d][^:]{0,59}):\s*(.*)$/)
   const who=clean(p?.[1]||'Sem identificação'),text=clean(p?p[2]:caption)
   if(!text||text.length>1600||!who||who.length>60)throw Error('Confira a fala da linha '+n+'. Limite de 1.600 caracteres por fala.')
   rows.push({who,text,from,to})
   if(rows.length>limit)throw Error('Limite de '+limit+' trechos. Divida a transcrição em partes menores.')
  }
  if(!rows.length)throw Error('Nenhuma fala com horário encontrada.')
  return rows.sort((a,b)=>a.from-b.from)
 }
 function importTimeline(m,rows){
  if(m.end||m.entries.length||!rows.length)throw Error('Use uma reunião aberta e sem falas para importar.')
  const past=new Map();
  for(const row of rows){
    const {who,text,from,to}=row;
    const e=add(m,who,text);
    Object.assign(e,{from,to,mode:'Transcrição · Regras locais'});
    const prev=past.get(plain(who));
    if(prev&&from-prev.to<=4000&&/\b(nao|nunca|nem|se|talvez|desde que|sujeito a|ainda|sem|caso)[\s,.!?…]*$/.test(plain(prev.text)))e.fragment=true;
    past.set(plain(who),row);
    apply(m,e,guess(m,text))
  }
  m.timeline='import'
 }
 function category(e){
   if(['extra','later','detour','note'].includes(e.kind))return e.kind
   if(e.kind==='review'||e.kind==='blocked')return 'review'
   return e.i>=0&&['decision','discussion','cancel','mention','superseded'].includes(e.kind)?'agenda':'other'
 }
 function analytics(m){
   const timed=m.entries.filter(e=>Number.isSafeInteger(e.from)&&Number.isSafeInteger(e.to)&&e.from>=0&&e.to>e.from&&e.to<=864000000);
   if(!timed.length)return null
   let timeline=[],people=new Map(),buckets={},speakers=new Map(),groups=new Map(),overlap=0;
   const edges=timed.flatMap(e=>[[e.from,1,e],[e.to,-1,e]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
   const start=m.timeline==='import'?0:edges[0][0],end=edges.at(-1)[0]
   let at=start;
   for(const [t,change,e] of edges){
     const len=t-at;
     if(len){
       const group=groups.size===0?'gap':groups.size===1?groups.keys().next().value:'mixed'
       if(speakers.size>1)overlap+=len;
       buckets[group]=(buckets[group]||0)+len
       const last=timeline.at(-1)
       if(last?.group===group)last.len+=len;else timeline.push({group,len,at})
     }
     const key=clean(e.who).toLocaleLowerCase('pt-BR'),g=category(e);
     const person=people.get(key)||{name:e.who,ms:0,count:0}
     const prior=speakers.get(key)||0
     if(change===1){person.count++;if(!prior)person.since=t}
     if(prior+change===0){person.ms+=t-person.since;speakers.delete(key)}else speakers.set(key,prior+change)
     people.set(key,person);
     const count=(groups.get(g)||0)+change;
     if(count)groups.set(g,count);else groups.delete(g)
     at=t
   }
   return {start,end,duration:end-start,overlap,buckets,people:[...people.values()].sort((a,b)=>b.ms-a.ms),timeline,timed:timed.length}
 }
 function examplePanel(){
   const m=make('Lançamento do produto','Definir a verba, explicar a distribuição e combinar a data da campanha.',['Definir a verba disponível para o lançamento do produto','Detalhar onde a verba será aplicada','Justificar o valor solicitado','Definir a data da campanha'],true)
   importTimeline(m,parseTimeline(fixture))
   m.examplePanel=true
   m.entries[3].kind='extra'
   m.entries[4].kind='later'
   m.actions=[{task:'Conferir a renovação do domínio',person:'Ana',due:'',done:false}]
   return m
 }
 function followUps(m){
  const items=[...m.items.filter((a,i)=>!active(m,i)).map(a=>a.label),...m.entries.filter(e=>e.kind==='later').map(e=>'Retomar '+e.text),...(m.actions||[]).filter(a=>!a.done).map(a=>'Acompanhar '+a.task+(a.person?' com '+a.person:''))]
  const seen=new Set(),out=[]
  for(const x of items){const short=clean(x).length<=150?clean(x):clean(x).slice(0,147)+'…';if(!seen.has(plain(short))){seen.add(plain(short));out.push(short)}}
  return out
 }
 return {stamp,parseTimeline,importTimeline,analytics,category,examplePanel,followUps,clean,split,titleFor,make,demo,script,guess,qualify,apply,add,change,step,stats,key,resolve,counts,conflicts,active}
}
