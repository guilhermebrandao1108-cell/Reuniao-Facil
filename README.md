# Reunião Fácil

Acompanhe uma reunião em português, veja quais assuntos já foram discutidos e confira a fala que sustenta cada decisão na ata.

**[Testar no navegador](https://guilhermebrandao1108-cell.github.io/Reuniao-Facil/)** · [Baixar HTML offline](https://github.com/guilhermebrandao1108-cell/Reuniao-Facil/raw/refs/heads/main/docs/index.html) · [Código do checklist](painel/decision.cjs) · [Testes](tests/checklist.test.mjs)

A demonstração funciona sem conta, microfone, instalação ou chave de API. Ela reproduz uma reunião fictícia com respostas simuladas da IA e os estados calculados pelo código do aplicativo. Para usá-la offline, baixe o HTML e abra no navegador.

[![Demonstração da reunião com checklist e transcrição lado a lado](docs/previa.png)](https://guilhermebrandao1108-cell.github.io/Reuniao-Facil/)

## O que observar em um minuto

1. Clique em **Reiniciar** e **Reproduzir**. A primeira fala adia dois assuntos. Ambos permanecem pendentes.
2. Avance até **00:24**. O orçamento recebe um check quando o grupo discute custos. A decisão só aparece aos **00:48**.
3. Abra **Ata final**. Clique no horário de uma evidência para voltar à transcrição. A coordenação foi discutida sem definição de responsável. O canal de vendas ficou para outra reunião.

## Como funciona a aplicação

O usuário escreve um objetivo, revisa a pauta gerada e inicia a captura. O navegador transcreve o áudio com Whisper. Com autorização do usuário, o servidor envia os textos ao Gemini. A sala valida a classificação, associa evidências e respeita correções manuais. A ata mantém os horários para conferência.

| Componente | Implementação |
| --- | --- |
| [Interface](painel/tela.html) e [sala](painel/sala.js) | JavaScript, edição de tópicos, captura e histórico |
| [Transcrição](painel/audio.js) | Microfone e áudio da aba compartilhada, Whisper no navegador |
| [Servidor](painel/servidor.cjs) | Node.js, OAuth do Google, PostgreSQL e geração da pauta |
| [Análise](painel/decision.cjs) | Gemini Decision 2, avaliação de contexto, confiança e evidências |
| [Ata](painel/ata.js) | Decisões, tarefas, links para falas e indicadores de participação |

## Como avaliar a lógica

Com Node.js 24, execute na raiz do repositório. Os testes abaixo não precisam de credenciais ou pacotes externos.

```sh
npm test
```

O [roteiro](tests/reuniao-simulada.json) contém 18 falas e cinco tópicos. A [reprodução automatizada](tests/replay-original.mjs) confere o estado de cada tópico após cada fala. O resultado esperado ao final é de quatro assuntos discutidos e três decisões. A cada execução, um erro persistente conta em todos os instantes afetados.

| Cenário simulado | Checks corretos em 0.9.1 | Checks corretos em 0.9.2 |
| --- | ---: | ---: |
| Respostas de referência | 80/90 | 90/90 |
| Oito classificações incorretas introduzidas no teste | 51/90 | 90/90 |

Esses resultados medem as regras locais no roteiro usado durante o desenvolvimento. A precisão do modelo em outras reuniões e a qualidade do áudio real ainda precisam de validação.

## Executar o piloto completo no Windows

1. Instale Node.js 24 e configure um banco PostgreSQL de testes. A conta deve poder criar as tabelas do piloto.
2. Crie um cliente OAuth Web com retorno em `http://127.0.0.1:4317/auth/google/callback`.
3. Crie um arquivo `.env` privado na raiz. Preencha os quatro campos abaixo com suas próprias credenciais.
4. Abra `Abrir-Reuniao.cmd`. Mantenha o terminal aberto e acesse [a sala local](http://127.0.0.1:4317).

```dotenv
DATABASE_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GEMINI_API_KEY=
```

Use dados fictícios e obtenha permissão dos participantes. O primeiro uso da transcrição baixa o modelo. As vozes do Meet ficam agrupadas. A análise online exige acesso aos modelos e consome a cota do projeto configurado. O piloto não garante um teto financeiro. A demonstração offline não faz chamadas externas.

## Desenvolvimento

O piloto 0.9.2 usa os fontes de [painel](painel/). Após editar, rode `npm run painel` para reconstruir o iniciador com o pacote PostgreSQL já incorporado e `npm run demo` para atualizar [docs/index.html](docs/index.html). A demonstração pode ser publicada como página estática a partir de `docs/`.

A [versão anterior](docs/versao-0.8.md) inclui os experimentos com Next.js em `app/` e o piloto de voz em `piloto/`. O comando `npm run dev` inicia essa versão anterior.
