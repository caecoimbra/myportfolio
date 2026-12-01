# Envio pelo formulário

O formulário publica em `/api/contact` no próprio site. O Worker de produção e a função da revisão usam o mesmo handler. O Turnstile só carrega quando o visitante tenta enviar um formulário válido. O servidor verifica o token com o Siteverify, confere o hostname e a ação `contact`, e encaminha a mensagem ao Resend. O destinatário é sempre `devcaecoimbra@gmail.com`. O e-mail do visitante entra em `reply_to` quando ele escolhe receber a resposta por esse canal.

## Configuração em cada ambiente

| Variável | Tipo | Valor |
| --- | --- | --- |
| `TURNSTILE_SITE_KEY` | Pública | Chave do widget autorizado para o hostname do site |
| `TURNSTILE_SECRET_KEY` | Secret | Segredo do mesmo widget |
| `RESEND_API_KEY` | Secret | Chave do Resend com permissão de envio |
| `CONTACT_FROM` | Variável | Endereço remetente autorizado no Resend |

Configure as variáveis no ambiente que vai testar e publique uma versão que as utilize. Na revisão, `GET /api/contact` informa `available: true` e a chave pública quando as quatro configurações estão presentes. Para o primeiro teste na própria caixa, o Resend permite usar `onboarding@resend.dev` se o destino for o endereço da conta Resend. Para produção, use um remetente de domínio verificado.

A tela confirma o aceite quando o Resend devolve um ID de mensagem. Em caso de falha, preserva o formulário e oferece abrir o texto no aplicativo de e-mail do visitante. Os testes automatizados usam respostas simuladas dos provedores. Na implantação configurada, valide com uma mensagem consentida e confira sua chegada na caixa de destino.

[Verificação de tokens no servidor](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) · [Envio com o Resend](https://resend.com/docs/api-reference/emails/send-email) · [Limites do remetente de teste](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain)
