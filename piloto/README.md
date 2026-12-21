# Teste do piloto de voz

Abra Pauta-Voz.html no Chrome do computador. Para usar o servidor local, execute `node piloto/iniciar.mjs` na raiz do projeto. O histórico fica separado entre o arquivo e o servidor.

1. Escolha **Usar exemplo** e **Iniciar reunião**. Clique em **Preparar transcrição**. O carregamento da biblioteca e dos modelos usa jsDelivr e Hugging Face e exige cerca de 160 MB. O navegador pode precisar repetir o download.
2. Com **Meu microfone** selecionado, clique em **Iniciar microfone**. Autorize o acesso e diga “Aprovamos a verba de vinte e cinco mil reais para o lançamento”. Faça uma pausa e confira o checklist, a última fala e a ata.
3. Para testar com outras pessoas, selecione **Google Meet**. Avise os participantes, obtenha autorização, use fones e selecione a aba correta com compartilhamento de áudio. O microfone do Pauta continua ativo se você silenciar o Meet. As vozes remotas aparecem juntas.
4. Clique em **Parar captura** e aguarde antes de encerrar. Verifique eventuais erros, decisões, estimativas de horário e falas sem classificação.

O piloto usa Whisper Base multilíngue no computador e regras em português para classificar falas. Use dados fictícios. O texto pode ser lido por outras pessoas com acesso ao perfil do navegador. O piloto não salva gravações para reprodução.

