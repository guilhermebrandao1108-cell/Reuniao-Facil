import {readFileSync,writeFileSync} from 'node:fs'
import {Script} from 'node:vm'
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8').replaceAll('\r\n','\n')
const cmd=read('Abrir-Reuniao.cmd')
const files={}
for(const name of ['tela.html','audio.js','ata.js','sala.js']){
 files[name]=read('painel/'+name)
 if(name.endsWith('.js'))new Script(files[name])
}
const start=cmd.indexOf('// auth/iniciar.mjs'),end=cmd.indexOf('async function iniciarPainel()')
const base=read('painel/servidor.cjs')
if(!base.includes('/* RECURSOS */')||start<0||end<start)throw Error('Estrutura inesperada')
const server=base.replace('/* RECURSOS */',()=> 'var recursos = '+JSON.stringify(files)+';')
const updated=cmd.slice(0,start)+server+'\n'+read('painel/decision.cjs').trimEnd()+'\n\n'+cmd.slice(end)
new Script(updated.slice(updated.indexOf('/* INICIO DO PAINEL */',updated.indexOf('exit /b 0'))))
if(process.argv.includes('--check')){
 if(updated!==cmd)throw Error('Execute node scripts/montar-painel.mjs')
}else writeFileSync(new URL('../Abrir-Reuniao.cmd',import.meta.url),updated.replaceAll('\n','\r\n'))
