# Frequência de análise das reuniões

## Simulação reproduzível

Execute na raiz do projeto com Node.js 24.

```sh
node scripts/benchmark-gemini.mjs
node --test tests/benchmark-gemini.test.mjs
```

O ensaio simula uma hora de reunião, com uma fala pronta a cada seis segundos. O cenário com pausas tem quatro minutos de atividade e um minuto de pausa a cada cinco minutos. O cenário denso tem texto durante toda a reunião. A análise é enviada periodicamente, apenas quando há texto novo. O modelo recebe também até três falas anteriores como contexto. A tabela inclui duas chamadas adicionais para gerar a pauta e a ata.

O tempo de processamento da IA de dois segundos é uma hipótese, não uma medição. A espera começa após a transcrição ficar disponível e termina quando a classificação simulada retorna. Não inclui o tempo do Whisper. P95 representa a espera que 95% das falas não ultrapassam nesse ensaio.

| Intervalo | Chamadas com pausas | Chamadas sem pausas | Espera média com pausas | P95 com pausas |
|---|---:|---:|---:|---:|
| 10 s | 290 | 362 | 7 s | 11 s |
| 15 s | 194 | 242 | 8 s | 14 s |
| 30 s | 98 | 122 | 17 s | 29 s |
| 60 s | 50 | 62 | 32 s | 59 s |

Começar com 30 s é um bom candidato. Comparar com 15 s para encontros curtos e evitar o uso contínuo de 60 s se a demora for perceptível. O intervalo definitivo depende das medições reais.

## Teste com Gemini

1. Abra https://aistudio.google.com/rate-limit e confira as cotas e a modalidade do projeto no AI Studio. Use somente um projeto gratuito, sem faturamento.
2. Crie uma chave em https://aistudio.google.com/api-keys. No arquivo local `.env` na raiz de Pauta, adicione `GEMINI_API_KEY=` seguido da chave. O arquivo está excluído do Git. Não envie a chave pelo chat, nem inclua no HTML.
3. Execute:

```sh
node --env-file=.env scripts/benchmark-gemini.mjs --live --confirm-free
```

O teste real usa Gemini 3.5 Flash-Lite por padrão. Ele classifica 13 falas fictícias de uma reunião de dois minutos, com gabarito definido antes da execução. Compara os quatro intervalos, mede acertos de tópico e tipo, falsas decisões, decisões não detectadas, latência p95, espera estimada e tokens reais retornados pela API. O gabarito não é transmitido à API.

O ensaio faz no máximo 30 chamadas, com 15 s ou mais entre chamadas, e para no primeiro erro. O ritmo de envio do ensaio é propositalmente conservador. A estimativa de espera ao vivo usa os tempos de resposta medidos em cada lote e uma fila, sem incluir o espaçamento artificial do ensaio. A ferramenta não ativa faturamento nem verifica por conta própria a modalidade do projeto. Confirme a modalidade gratuita antes de executar.

Critério inicial: nenhuma falsa decisão, pelo menos 90% de acerto exato e espera p95 de até 35 s depois que o texto estiver disponível. Uma amostra de 13 falas é apenas uma triagem. Antes de usar em produção, ampliar o conjunto para vários assuntos, sotaques, erros de transcrição, interrupções, decisões conflitantes e negações.

Este teste não altera a lógica da sala ou a aplicação HTML. A integração com o fluxo ao vivo será feita após validar a API e os resultados.
