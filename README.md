# Reunião Fácil

**Português** · [English](README.en.md) &nbsp; | &nbsp; [Baixar demonstração](https://github.com/guilhermebrandao1108-cell/Reuniao-Facil/raw/refs/heads/main/docs/index.html) · [Ver ata de exemplo](docs/ata-exemplo.png) · [Explorar o código](painel/)

O Reunião Fácil acompanha a pauta de reuniões em português e separa o que foi **mencionado, discutido ou aprovado**. Na ata, cada decisão aponta para as falas que a sustentam. Um clique no horário leva de volta à transcrição.

🏆 **Origem do projeto** — A ideia nasceu em um hackathon que minha equipe venceu. Este repositório apresenta a evolução da proposta em um piloto com transcrição local e análise de texto assistida por IA.

**JavaScript · Node.js · Whisper · Gemini · PostgreSQL · Google OAuth**

[![Demonstração de uma reunião sobre lançamento de produto. À esquerda, três de cinco assuntos discutidos. À direita, as falas que confirmam a data.](docs/previa.png)](docs/ata-exemplo.png)

## Quando uma proposta vira decisão?

Abra a [demonstração em HTML](docs/index.html) no navegador depois de baixar o arquivo. Ela funciona offline, sem cadastro, microfone ou chave de API. A reunião é fictícia e as respostas da IA são simuladas. O próprio código do piloto calcula os estados da pauta.

Clique em **Reiniciar** e depois em **Reproduzir**. Acompanhe o primeiro item da pauta.

| Tempo | O que acontece | Resultado |
| --- | --- | --- |
| 00:24 | Lia apresenta um teto de R$ 30 mil para o lançamento. | O orçamento foi discutido. |
| 00:32 | Bruno esclarece que o grupo ainda aguarda um desconto. | A aprovação continua em aberto. |
| 00:48 | Lia confirma a resposta do estúdio e a aprovação do valor. | A decisão entra na ata com a fala de origem. |

Em **Ata final**, clique em **00:48** para conferir a confirmação. Ao fim da simulação, quatro dos cinco assuntos foram discutidos e três tiveram decisão. A equipe discutiu a coordenação, mas não escolheu um responsável.

<details>
<summary>Ver a ata completa da simulação</summary>

![Ata com as decisões, as falas de cada participante e os horários de referência](docs/ata-exemplo.png)

</details>

## Como o piloto trata uma decisão

1. **Captura e transcrição.** O [módulo de áudio](painel/audio.js) usa Whisper no navegador para transcrever o microfone e, opcionalmente, o áudio de uma aba compartilhada.
2. **Análise de contexto.** Com autorização do usuário, o [servidor Node.js](painel/servidor.cjs) envia texto ao Gemini para relacionar as falas aos itens da pauta. O servidor também gerencia login com Google e persistência em PostgreSQL.
3. **Validação.** O [classificador](painel/decision.cjs) confere a evidência e a confiança da resposta. Uma pergunta sobre aprovação pode contar como discussão. Uma aprovação sujeita a uma condição recebe um estado próprio.
4. **Revisão.** A [sala](painel/sala.js) preserva correções manuais. A [ata](painel/ata.js) reúne decisões, tarefas e links para as falas originais.

## Testes reproduzíveis

Execute `npm test` na raiz com **Node.js 24**. A suíte roda sem credenciais ou instalação de pacotes. Na versão 0.9.2, os **19 testes passaram**.

O [teste de reprodução](tests/replay-original.mjs) percorre [18 falas e cinco tópicos](tests/reuniao-simulada.json). Após cada fala, verifica em cada tópico se houve discussão e se houve aprovação.

| Cenário simulado | Comparações por tópico e instante | Erros de discussão | Erros de aprovação |
| --- | ---: | ---: | ---: |
| Respostas de referência | 90 | 0 | 0 |
| Classificações incorretas injetadas | 90 | 0 | 0 |
| Mesmos erros com vozes remotas agrupadas como Meet | 90 | 0 | 0 |

Os três cenários usam o mesmo roteiro de desenvolvimento. O resultado mede as regras locais nesse roteiro. A precisão do Gemini em novas reuniões e a qualidade da transcrição em áudio real ainda precisam de avaliação.

[Casos de teste do checklist](tests/checklist.test.mjs) · [Simulação de frequência de análise](docs/benchmark-gemini.md)

## Executar o piloto completo

<details>
<summary>Configuração no Windows, privacidade e comandos de desenvolvimento</summary>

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

</details>
