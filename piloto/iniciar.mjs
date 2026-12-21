import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
const html=readFileSync(new URL('Pauta-Voz.html',import.meta.url))
const host='127.0.0.1',port=4328,origin='http://'+host+':'+port
const server=createServer((req,res)=>{
 if(req.headers.host!==host+':'+port||req.url!=='/'||!['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'})
 res.end(html)
})
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'A porta 4328 já está em uso.':e.message);process.exitCode=1})
server.listen(port,host,async()=>{
 console.log('Pauta disponível em '+origin+' · Ctrl+C para sair')
 if(process.argv.includes('--test')){
   try{const response=await fetch(origin);if(!Buffer.from(await response.arrayBuffer()).equals(html))throw Error('Conteúdo incorreto');const no=await fetch(origin+'/private');if(no.status!==404)throw Error('Rota inesperada');console.log('Teste local OK')}finally{server.close()}
 }else if(process.platform==='win32'){
   const child=spawn('rundll32.exe',['url.dll,FileProtocolHandler',origin],{windowsHide:true,stdio:'ignore'})
   child.on('error',()=>console.log('Abra pelo navegador o endereço acima.'))
 }
})

