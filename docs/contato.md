# Envio pelo formulário

A prévia estática abre um rascunho no aplicativo de e-mail do visitante com o nome, o endereço para resposta e a mensagem. O destinatário é `devcaecoimbra@gmail.com`.

Para ativar o envio direto em Cloudflare Pages, publique o projeto pela raiz do repositório com `dist` como diretório de saída e a pasta `functions` ao lado dele. A função `/api/contact` usa a API de Email Sending. Configure o domínio remetente no serviço e, se o plano exigir, verifique o endereço de destino. Na configuração de ambiente de Pages, defina:

- `CONTACT_ACCOUNT_ID`: identificador da conta Cloudflare.
- `CONTACT_FROM`: endereço remetente de um domínio autorizado.
- `CONTACT_EMAIL_TOKEN`: **secret** do servidor com permissão de envio nessa conta.

O domínio do site pode ser diferente do domínio remetente. Confira o plano e os limites da conta e aplique um limite por IP para requisições POST a `/api/contact` na borda antes de abrir o envio público. Depois de disponibilizar a função com essas variáveis, uma consulta GET a `/api/contact` indica `{"available":true}`. A interface passa a oferecer o envio direto. O serviço confirma o aceite quando o provedor informa que entregou ou enfileirou a mensagem para o endereço de Caetano. O endereço do visitante segue no campo de resposta.

Os testes locais exercitam os retornos do provedor com um transporte simulado. Para validar a entrega de ponta a ponta, envie uma mensagem consentida na implantação configurada e confirme o recebimento na caixa de destino.

[Funções de Cloudflare Pages](https://developers.cloudflare.com/pages/functions/) · [API de envio](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/) · [Domínios de envio](https://developers.cloudflare.com/email-service/configuration/domain-configuration/)
