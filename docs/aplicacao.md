# Pauta 0.8.2 — piloto local
Esta versão é para um usuário por sessão no computador. Use dados fictícios. Não exponha os servidores à internet ou à rede local. O login é local, sem verificação de e-mail ou recuperação de senha.
## Teste de voz
Na sala, escolha Meu microfone ou Google Meet, autorize e aguarde a transcrição. O Whisper local precisa estar ativo. Use Parar captura antes de encerrar. A ata lista os trechos vinculados por assunto e horário. A versão com login não usa o serviço de voz do navegador.
## Iniciar
Node 24 com npm e um PostgreSQL local. O caminho automático requer Docker com Compose v2 disponível. Use apenas um ambiente licenciado para sua situação. É possível apontar DATABASE_URL em .env para um banco PostgreSQL vazio exclusivo do projeto e pular o comando do Docker.
1. Na pasta do projeto, execute node scripts/configurar.mjs e rode npm install.
2. Rode npm test e npm run typecheck. Rode npm run db:up se estiver usando Docker.
3. Rode npm run db:init e npm run dev. Acesse http://127.0.0.1:4317 usando exatamente esse endereço.
4. Em outro terminal, opcionalmente, rode npm run test:api. Cria três contas fictícias no banco local. Use um banco de teste. A suíte checa a sessão, o isolamento, o conflito de gravação, o logout, a troca de senha e a revogação das sessões.
5. Antes de distribuir, rode npm run build. Para parar o ambiente use Ctrl+C e, para o Docker, npm run db:stop. O volume preserva os dados.
A criação da configuração não instala nem roda programas externos. A senha do banco é aleatória e fica em .env, excluído do Git. Preserve este arquivo e não compartilhe. As reuniões ficam em JSONB por conta. A API usa o dono da sessão e versão na gravação. Ainda não há políticas por linha, times ou compartilhamento. Não use como serviço de produção. O limite local é de 200 reuniões e 4 MB por conta. Guarde registros curtos.
## IA e captura opcionais
Sem IA, a pauta usa regras locais de português para identificar intenções e separar itens, com limites para textos complexos. Na tela inicial, escreva apenas um parágrafo. Após uma pausa, o checklist aparece. Gerar agora antecipa a sugestão. O título é automático e pode ser alterado em Resumo > Editar título. Revise as sugestões antes de iniciar. No Resumo, adicione ações, responsáveis e prazos. O painel geral agrega as reuniões da conta e permite incluir ou excluir exemplos. A alteração de senha fica em Minha conta e exige a senha atual. A senha é tratada com scrypt e sal individual. Falas digitadas usam regras de palavras que podem errar. Para ativar o modelo local, configure OLLAMA_NO_CLOUD=1 no processo do Ollama, reinicie-o, confirme que o modelo escolhido está instalado localmente e preencha OLLAMA_MODEL em .env com o nome exato retornado por ollama list. Reinicie o Next. Use modelo local, nunca modelo cloud. O endpoint é http://127.0.0.1:11434/api/generate. O sistema guarda a fala inteira e permite desfazer a decisão.
Para áudio, use o whisper-server do whisper.cpp com modelo multilíngue local. Exemplo a partir da pasta do executável no Windows:
.\whisper-server.exe -m .\models\ggml-base.bin --host 127.0.0.1 --port 8080 -l pt
Use ambiente isolado, sem privilégio de administrador. Não ative conversão externa de arquivos. O app envia blocos WAV mono 16 kHz ao endpoint local /inference e não grava áudio bruto no banco.
## Teste de microfone

Com o whisper-server ativo, crie uma reunião fictícia, clique em Meu microfone e confirme. Diga “Aprovamos a verba de quinze mil reais para o lançamento”. Faça uma pausa e aguarde a transcrição. Confira o texto em Meu microfone, o checklist e a ata. Pare a captura em qualquer aba da reunião e aguarde a conclusão da fila. Não é preciso abrir o Meet nesse teste.

## Primeiro teste no Google Meet
Abra uma chamada fictícia em outra aba com fones e uma pessoa avisada. Com autorização de todos, abra uma reunião própria no Pauta. Clique em Google Meet, escolha a aba correta com áudio e permita o microfone. O app não consegue confirmar que a aba escolhida é realmente a do Meet. Confira os dois indicadores. Diga uma frase e peça que a outra pessoa diga outra. Faça uma pausa antes de parar. Confira os rótulos Meu microfone e Meet e depois pare a captura na sala. Não use informações confidenciais.
O áudio é separado por fonte, com detecção de pausas de aproximadamente 0,6 segundo e blocos de até oito segundos. O cliente junta as transcrições contínuas por fonte e tenta concluir os trechos já recebidos ao parar. Fila cheia, perda de permissão, ruído, vozes sobrepostas ou o fechamento da janela podem causar lacunas. O indicador de volume estima períodos com som e com volume baixo. Ele não identifica indivíduos no Meet e não mede produtividade. A duração é o intervalo entre a abertura e o encerramento da reunião.

## Primeiro roteiro de revisão da versão 0.6

1. Entre e clique em Ver painel de exemplo. O ensaio identificado como fictício tem 120 segundos, com 86 na pauta, 12 de assunto extra, 10 para depois e 12 sem transcrição. Abra as categorias para conferir as falas. As duas classificações externas desse exemplo são marcações ilustrativas. O restante passa pelo motor local.
2. Na aba Falas, pesquise por domínio. Use Revisar fala para trocar o nome do participante. Nos registros sem tópico você pode também indicar a qual item pertencem. Antes de encerrar, confira os valores e a ata.
3. Depois de encerrar, clique em Selecionar pendências. Prepare uma nova pauta com assuntos sem decisão, ações abertas e temas adiados. Confira o rascunho antes de iniciar. Um rascunho sem reunião criada é temporário.
4. Em outra reunião, antes de inserir qualquer fala, clique em Colar transcrição com horários. Aceita até 300 trechos ou 120.000 caracteres, com 1.600 caracteres por fala. Use blocos simples de SRT e WebVTT, ou um intervalo por linha como abaixo. As marcações são posições relativas ao início. O texto é analisado pelas regras locais e não é enviado ao Ollama.

00:00 - 00:12 Ana: Aprovamos a verba de R$ 45 mil para o lançamento.
00:14 - 00:20 Bruno: Vamos dividir o dinheiro entre mídia e eventos.

5. O painel mede os intervalos fornecidos, sem contar duas vezes o tempo em comum. Sobreposições entre categorias aparecem separadas. Falas simultâneas de pessoas diferentes contam para cada uma. A participação percentual usa a soma dos tempos de cada voz. Intervalo sem texto não é prova de ociosidade. O áudio ao vivo estima os tempos pelos blocos transcritos e pode incluir pausas. A fonte Meet agrega vozes remotas, sujeitas à identificação manual. Não há reconhecimento automático individual.
6. Para verificar o ambiente, abra a sala e selecione Verificar ambiente. O teste consulta a sessão, o banco, o modelo configurado em Ollama e os recursos disponíveis no navegador. Envia um segundo de silêncio sintético ao Whisper local, sem usar o microfone nem gravar histórico. Um retorno do servidor não garante a qualidade da transcrição. Verifique com áudio fictício.

## Outros testes

- Rode npm test para testar a classificação e os fluxos com interface, rede e áudio simulados. Rode npm run test:api contra um banco PostgreSQL de teste para conferir isolamento e gravação incremental.
- Em Preencher com exemplo, inicie a reunião. Registre duas aprovações diferentes. Em Resumo, escolha qual fala confirmar, mantenha a anterior ou deixe a questão em aberto. Um conflito impede a conclusão da ata. Confirmar uma correção manual pausa a automação naquele item até você reativá-la.
- Em Painel geral, filtre ações por responsável, vencimento ou situação. Em Resumo, baixe a ata em texto com os horários, autores disponíveis, ações, revisões e cancelamentos.
- O cliente envia as reuniões alteradas e os IDs removidos. O banco mantém um documento JSONB por conta e uma versão para detectar conflitos. Não há mesclagem automática. Se a gravação falhar, mantenha a janela aberta e tente salvar novamente. Em conflito entre abas, preserve uma cópia JSON antes de recarregar. Ela contém dados privados, sem senha e sem áudio bruto. Não há importação automática. Uma sessão expirada pode exigir nova autenticação e perder alterações não gravadas.
- O teste com microfone, navegador real, Google Meet, PostgreSQL, Ollama e Whisper ainda precisa ser realizado antes do uso profissional. Ensaios usam as mesmas regras locais das falas digitadas sem modelo. Revise a ata antes de compartilhá-la.
## Conferência
1. Cadastrar, salvar uma pauta, fechar e entrar de novo. Conferir isolamento com outro perfil.
2. Aprovamos a verba da campanha de R$ 15 mil. Deve gerar uma decisão se o tópico Verba da campanha estiver cadastrado.
3. Desfazer decisão. Deve manter o ✓ e pausar a automação. Reativar e dizer Ainda não aprovamos a verba da campanha. Deve continuar sem decisão.
4. Testar interrupção, microfone negado, erro no Whisper e uma hora de captura antes de avaliar uso real.
## Referências
https://nextjs.org/docs/app/getting-started/installation
https://node-postgres.com/features/queries
https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia
https://github.com/ggml-org/whisper.cpp/blob/master/examples/server/README.md
https://docs.ollama.com/faq
https://docs.ollama.com/api/generate

https://docs.ollama.com/api/tags
