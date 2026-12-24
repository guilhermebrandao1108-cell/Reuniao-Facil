// Fluxos e blocos de áudio existem apenas em memória. O módulo entrega texto ao aplicativo.
;(() => {
  async function reconhecer() {
    try {
      const base='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/'
      const {pipeline,env}=await import(base+'transformers.min.js')
      env.allowLocalModels=false
      env.backends.onnx.wasm.numThreads=1
      env.backends.onnx.wasm.proxy=false
      const tamanhos=new Map()
      let ultimo=0
      const modelo=await pipeline('automatic-speech-recognition','onnx-community/whisper-base',{
        device:'wasm',dtype:'q8',
        progress_callback:p=>{
          if(p.status!=='progress'||!p.loaded)return
          tamanhos.set(p.file,p.loaded)
          if(Date.now()-ultimo>600){
            ultimo=Date.now()
            postMessage({mb:Math.round([...tamanhos.values()].reduce((a,b)=>a+b,0)/1e6)})
          }
        }
      })
      self.onmessage=async({data})=>{
        try{
          const r=await modelo(data,{language:'portuguese',task:'transcribe',do_sample:false})
          postMessage({texto:(r.text||'').trim()})
        }catch{postMessage({erro:'Não foi possível transcrever um trecho. Tente reiniciar a captura.'})}
      }
      postMessage({pronto:true})
    }catch{postMessage({erro:'Não consegui carregar o Whisper local. Confira a conexão com Hugging Face e jsDelivr e tente no Chrome atualizado.'})}
  }
  function processador(){
    class Entrada extends AudioWorkletProcessor{
      constructor(){
        super()
        // Quadros de 20 ms. A posição no relógio de amostras não depende de atrasos na interface.
        this.dados=new Float32Array(Math.round(sampleRate*.020))
        this.pos=0
        this.port.onmessage=()=>{
          if(this.pos)this.port.postMessage({dados:this.dados.slice(0,this.pos),frame:this.frame})
          this.port.postMessage(null)
          this.fim=true
        }
      }
      process(inputs){
        if(this.fim)return false
        const canais=inputs[0]
        if(canais?.length){
          for(let i=0;i<canais[0].length;i++){
            if(!this.pos)this.frame=currentFrame+i
            let s=0
            for(const c of canais)s+=c[i]
            this.dados[this.pos++]=s/canais.length
            if(this.pos===this.dados.length){
              this.port.postMessage({dados:this.dados,frame:this.frame})
              this.pos=0
            }
          }
        }
        return true
      }
    }
    registerProcessor('rf-entrada',Entrada)
  }
  const codigo=f=>URL.createObjectURL(new Blob(['('+f.toString()+')()'],{type:'text/javascript'}))
  const mensagem=e=>e?.name==='NotAllowedError'?'Acesso não autorizado. Verifique a permissão do microfone ou o compartilhamento da aba.':
    e?.name==='NotFoundError'?'Não encontrei um microfone disponível.':
    e?.name==='NotReadableError'?'Não consegui acessar o áudio. Confira o dispositivo selecionado.':
    e?.message||'Falha ao iniciar a captura.'
  let emUso=false
  window.capturar=async function(modo,onFala,onStatus=()=>{},onNivel=()=>{},signal){
    if(emUso)throw Error('Já existe uma captura em andamento.')
    const md=navigator.mediaDevices
    if(!md?.getUserMedia||!window.AudioWorkletNode||!window.Worker)throw Error('Abra pelo endereço local no Chrome ou Edge atualizado.')
    if(!['mic','meet'].includes(modo))throw Error('Escolha o microfone ou o Meet.')
    if(signal?.aborted)throw Error('Preparação cancelada.')
    emUso=true
    const streams=[],entradas=[],urls=[],fila=[]
    let ctx,worker,encerrou,parando=false,ocupado=false,falhou='',ativo=false,tempoExec,tempoCarga,terminouFila,relogio=0
    const inicio=performance.now(),decorrido=()=>Math.max(0,(performance.now()-inicio)/1000)
    let resolver,rejeitar
    const pronto=new Promise((ok,erro)=>{resolver=ok;rejeitar=erro})
    pronto.catch(()=>{})
    const status=s=>{try{onStatus(s)}catch{}}
    const nivel=n=>{try{onNivel(n)}catch{}}
    function liberar(){
      for(const {stream} of streams)for(const t of stream.getTracks())t.stop()
      if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{})
    }
    function encerrarExterno(motivo){
      if(parando)return
      status(motivo)
      parar().catch(()=>{}).finally(()=>{
        window.dispatchEvent(new CustomEvent('rf-captura-encerrada',{detail:{motivo:falhou||motivo}}))
      })
    }
    function erro(msg){
      falhou=msg
      rejeitar(Error(msg))
      ocupado=false;fila.length=0;terminouFila?.()
      if(ativo)encerrarExterno(msg)
    }
    const cancelar=()=>encerrarExterno('Captura interrompida.')
    function acompanhar(stream,autor){
      if(parando){
        stream.getTracks().forEach(t=>t.stop())
        throw Error('Captura cancelada.')
      }
      streams.push({stream,autor})
      if(!stream.getAudioTracks().length)throw Error('Escolha a aba do Meet e marque “Compartilhar áudio da guia”.')
      for(const t of stream.getTracks())t.addEventListener('ended',()=>encerrarExterno('A captura terminou. Confira o microfone ou compartilhe novamente a aba.'))
    }
    function avancar(){
      if(ocupado||falhou)return
      if(!fila.length){terminouFila?.();return}
      ocupado=true
      const {pcm,autor,segundo,fim}=fila.shift()
      status((parando?'Finalizando':'Ouvindo')+' · transcrevendo '+autor+(fila.length?' · '+fila.length+' na fila':''))
      tempoExec=setTimeout(()=>erro('O Whisper excedeu o tempo de processamento. Há trechos sem transcrição.'),90000)
      worker.onmessage=async({data})=>{
        clearTimeout(tempoExec)
        if(data.erro)return erro(data.erro)
        if(data.texto){
          try{await onFala(autor,data.texto,segundo,fim)}
          catch{return erro('Não foi possível registrar a transcrição. Verifique a sessão.')}
        }
        ocupado=false
        if(!parando&&!fila.length)status('Ouvindo · Whisper local')
        avancar()
      }
      worker.postMessage(pcm,[pcm.buffer])
    }
    function entrada({stream,autor}){
      const fonte=ctx.createMediaStreamSource(stream)
      const node=new AudioWorkletNode(ctx,'rf-entrada',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]})
      const taxa=ctx.sampleRate
      let partes=[],n=0,voz=0,quieto=0,antes=[],tempo=0,ultimo=0,ruido=.001,finalizado
      function enviar(){
        if(voz>=.16*taxa&&!falhou){
          if(fila.length>=8){erro('A transcrição local não acompanhou o áudio. Há trechos sem transcrição.');return}
          const raw=new Float32Array(n)
          let i=0
          for(const p of partes){raw.set(p,i);i+=p.length}
          const pcm=new Float32Array(Math.round(n*16000/taxa))
          for(let j=0;j<pcm.length;j++)pcm[j]=raw[Math.min(raw.length-1,Math.floor(j*taxa/16000))]
          // O contexto de áudio antes e depois da voz ajuda o modelo, mas não conta como fala.
          fila.push({autor,segundo:tempo,fim:ultimo,pcm})
          avancar()
        }
        partes=[];n=voz=quieto=0
      }
      const e={rms:0,flush:()=>new Promise(resolve=>{
        let fim=false
        const done=()=>{
          if(fim)return
          fim=true;node.port.onmessage=null;fonte.disconnect();node.disconnect();enviar();resolve()
        }
        finalizado=done
        setTimeout(done,450)
        node.port.postMessage('fim')
      })}
      node.port.onmessage=({data})=>{
        if(data===null){finalizado?.();return}
        const {dados:x,frame}=data
        if(!x.length||falhou)return
        let energia=0
        for(const s of x)energia+=s*s
        e.rms=Math.sqrt(energia/x.length)
        nivel(Math.min(1,Math.max(e.rms,...entradas.map(a=>a.rms))*8))
        const fala=e.rms>Math.max(.004,ruido*3.4)
        if(!n&&!fala){
          ruido=ruido*.98+.02*e.rms
          antes.push(x)
          if(antes.length>16)antes.shift()
          return
        }
        if(!n){
          partes=antes;antes=[];n=partes.reduce((a,p)=>a+p.length,0)
          tempo=Math.max(0,relogio+frame/taxa)
        }
        partes.push(x);n+=x.length
        if(fala){
          voz+=x.length;quieto=0
          ultimo=relogio+(frame+x.length)/taxa
        }else quieto+=x.length
        if(quieto>=taxa*.68||n>=taxa*8)enviar()
      }
      node.onprocessorerror=()=>erro('O processamento de áudio parou. Tente iniciar novamente.')
      fonte.connect(node);node.connect(ctx.destination)
      return e
    }
    function parar(){
      if(encerrou)return encerrou
      parando=true
      rejeitar(Error('Captura interrompida.'))
      clearTimeout(tempoCarga)
      signal?.removeEventListener('abort',cancelar)
      window.removeEventListener('pagehide',cancelar)
      liberarTracks()
      encerrou=(async()=>{
        try{
          await Promise.all(entradas.map(e=>e.flush()))
          nivel(0)
          if(ocupado||fila.length)await new Promise(resolve=>{terminouFila=resolve;avancar()})
          if(falhou)throw Error(falhou)
          if(ativo)status('Microfone desligado · transcrição concluída')
        }finally{
          liberar()
          clearTimeout(tempoExec);worker?.terminate()
          urls.forEach(url=>URL.revokeObjectURL(url))
          emUso=false
        }
      })()
      return encerrou
    }
    function liberarTracks(){for(const {stream} of streams)stream.getTracks().forEach(t=>t.stop())}
    try{
      signal?.addEventListener('abort',cancelar,{once:true})
      window.addEventListener('pagehide',cancelar,{once:true})
      ctx=new AudioContext({sampleRate:16000})
      const retomar=ctx.resume()
      retomar.catch(()=>{})
      if(modo==='meet'){
        if(!md.getDisplayMedia)throw Error('Compartilhamento indisponível neste navegador.')
        status('Selecione a aba do Meet com áudio da guia.')
        const tela=await md.getDisplayMedia({audio:true,video:true,selfBrowserSurface:'exclude',systemAudio:'exclude'})
        acompanhar(tela,'Meet')
        const video=tela.getVideoTracks()[0]
        const tipo=video?.getSettings().displaySurface
        if(tipo&&tipo!=='browser')throw Error('Selecione somente a aba do Meet.')
        // Nenhum quadro de vídeo é lido. A trilha existe só para vincular o fim do compartilhamento.
        if(video)video.enabled=false
      }
      status('Preparando Whisper local · primeiro download pode demorar. Aguarde antes de falar.')
      urls.push(codigo(reconhecer),codigo(processador))
      worker=new Worker(urls[0],{type:'module'})
      worker.onerror=()=>erro('Não foi possível iniciar o reconhecimento local. Confira a conexão.')
      worker.onmessage=({data})=>{
        if(data.pronto)resolver()
        else if(data.erro)erro(data.erro)
        else if(data.mb)status('Preparando Whisper · '+data.mb+' MB carregados. Aguarde antes de falar.')
      }
      tempoCarga=setTimeout(()=>erro('O modelo demorou para carregar. Verifique sua conexão.'),300000)
      await Promise.all([pronto,retomar,ctx.audioWorklet.addModule(urls[1])])
      clearTimeout(tempoCarga)
      if(parando)throw Error('Captura cancelada.')
      status('Autorize o microfone para começar.')
      acompanhar(await md.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}}),'Você')
      if(falhou)throw Error(falhou)
      relogio=decorrido()-ctx.currentTime
      for(const s of streams)entradas.push(entrada(s))
      ativo=true
      status('Ouvindo · '+(modo==='meet'?'microfone e Meet':'microfone')+' · Whisper local')
      return parar
    }catch(e){
      await parar().catch(()=>{})
      throw Error(falhou||mensagem(e))
    }
  }
})()
