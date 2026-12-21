import {randomBytes} from 'node:crypto'
import {writeFile} from 'node:fs/promises'
const password=randomBytes(24).toString('hex')
const config=[
  'PAUTA_DB_PASSWORD='+password,
  'DATABASE_URL=postgresql://pauta:'+password+'@127.0.0.1:55437/pauta',
  'OLLAMA_MODEL=',
  'NEXT_TELEMETRY_DISABLED=1',
  ''
].join('\n')
try{
  await writeFile(new URL('../.env',import.meta.url),config,{flag:'wx',mode:0o600})
  console.log('Configuração criada. Guarde o arquivo .env somente no seu computador.')
}catch(e){
  if(e.code!=='EEXIST')throw e
  console.log('Configuração existente preservada.')
}
