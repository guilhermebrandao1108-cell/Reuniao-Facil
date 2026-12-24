# Reunião Fácil

O Pauta transforma um objetivo em checklist, registra falas e agrupa decisões e trechos da reunião por assunto na ata. A versão 0.8.4 usa uma interface em preto e branco e permite preparar o Whisper ao abrir o HTML no Chrome.

## Teste rápido

Abra [Pauta-Voz.html](../piloto/Pauta-Voz.html) no Chrome depois de baixar o projeto. Também é possível iniciar o piloto com Node.js 24.

```sh
node piloto/iniciar.mjs
```

Acesse [o piloto local](http://127.0.0.1:4328). Selecione **Usar exemplo**, **Iniciar reunião** e **Preparar transcrição**. Na primeira vez, o navegador precisa de internet para baixar a biblioteca e o modelo Whisper. Veja o [roteiro de teste de voz](../piloto/README.md).

Use dados fictícios. O piloto salva texto no navegador, sem conta privada. Ao compartilhar o áudio da aba do Meet, obtenha autorização de todos e use fones. As vozes remotas ficam agrupadas. Silenciar o Meet não desliga o microfone do Pauta.

## Aplicação com login

A aplicação usa Node.js 24, Next.js e PostgreSQL. Na raiz do projeto, execute cada comando após a conclusão do anterior. Os comandos de banco abaixo pressupõem Docker Compose. Para usar um banco local próprio, consulte o [guia da aplicação](aplicacao.md).

```sh
node scripts/configurar.mjs
npm install
npm test
npm run typecheck
npm run db:up
npm run db:init
npm run dev
```

Abra [a aplicação local](http://127.0.0.1:4317). A configuração gera uma senha local sem substituir um arquivo `.env` existente. O fluxo de áudio da aplicação com login usa um servidor local whisper.cpp. O piloto HTML usa Transformers.js no navegador.

## Verificação

Os testes abaixo rodam sem instalar pacotes externos.

```sh
node --test tests/agenda.test.mjs tests/fluxos.test.mjs tests/voz.test.mjs
node piloto/iniciar.mjs --test
node tests/piloto.mjs
```

Os testes usam eventos e áudio simulados. Ainda é preciso validar qualidade e latência com voz real, integração com o Meet e o banco. Os horários são aproximados. Confira os trechos de origem das decisões antes de compartilhar a ata. Não use as estimativas de tempo para avaliar desempenho individual.

## Histórico

- **0.7** introduziu a sala em duas colunas e a navegação por abas.
- **0.8** trouxe captura de voz e trechos por assunto na ata.
- **0.8.1** reuniu a seleção da fonte de áudio e a última fala no painel original da sala.
- **0.8.2** removeu o botão de tela cheia e manteve a largura adaptável da interface.
- **0.8.3** fixa o tema claro e corrige a inicialização do Whisper no piloto local.
- **0.8.4** simplifica o formulário e as reuniões recentes e diferencia as faixas do painel por tons e padrões.
