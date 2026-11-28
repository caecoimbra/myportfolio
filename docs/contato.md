# Envio pelo formulário

A prévia estática e a hospedagem pública encaminham nome, e-mail e mensagem para `devcaecoimbra@gmail.com` pelo FormSubmit, com envio AJAX e retorno na própria página. O botão exibe “Enviar” em português e “Send” em inglês. O endereço do visitante permite responder diretamente a quem entrou em contato.

No primeiro envio, o FormSubmit pede ao titular do endereço uma confirmação por e-mail. A ativação precisa ser concluída pelo link recebido no Gmail antes de receber os contatos normalmente. Mensagens de ativação e falhas preservam os campos preenchidos. O formulário também funciona com POST nativo se JavaScript estiver desabilitado, usando a página de retorno e a proteção do provedor. Consulte a [documentação](https://formsubmit.co/documentation) e as [orientações de ativação](https://formsubmit.co/help).

Para ativar o envio direto em Cloudflare Pages, publique o projeto pela raiz do repositório com `dist` como diretório de saída e a pasta `functions` ao lado dele. A função `/api/contact` usa a API de Email Sending. Configure o domínio remetente no serviço e, se o plano exigir, verifique o endereço de destino. Na configuração de ambiente de Pages, defina:

- `CONTACT_ACCOUNT_ID`: identificador da conta Cloudflare.
- `CONTACT_FROM`: endereço remetente de um domínio autorizado.
- `CONTACT_EMAIL_TOKEN`: **secret** do servidor com permissão de envio nessa conta.

O domínio do site pode ser diferente do domínio remetente. Confira o plano e os limites da conta e aplique um limite por IP para requisições POST a `/api/contact` na borda antes de abrir o envio público. Depois de disponibilizar a função com essas variáveis, uma consulta GET a `/api/contact` indica `{"available":true}`. A interface passa a oferecer o envio direto. O serviço confirma o aceite quando o provedor informa que entregou ou enfileirou a mensagem para o endereço de Caetano. O endereço do visitante segue no campo de resposta.

Os testes locais exercitam os retornos do provedor com um transporte simulado. Para validar a entrega de ponta a ponta, envie uma mensagem consentida na implantação configurada e confirme o recebimento na caixa de destino.

[Funções de Cloudflare Pages](https://developers.cloudflare.com/pages/functions/) · [API de envio](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/) · [Domínios de envio](https://developers.cloudflare.com/email-service/configuration/domain-configuration/)
