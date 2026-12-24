import {createGemini,GeminiError} from '../app/gemini.mjs'
const client=createGemini({key:process.env.GEMINI_API_KEY,model:process.env.GEMINI_MODEL})
try {
  console.log('Teste com texto fictício. Uma chamada ao Gemini.')
  const {topics}=await client.agenda('Precisamos definir o orçamento do lançamento, justificar o valor e decidir onde aplicar a verba.')
  console.log('Gemini respondeu. Checklist recebido')
  topics.forEach((t,i)=>console.log(i+1,t.replace(/[\x00-\x1f\x7f]/g,'')))
} catch(e) {
  console.error(e instanceof GeminiError?e.message:'Falha ao executar o teste.')
  process.exitCode=1
}
