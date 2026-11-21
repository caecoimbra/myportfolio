# Caetano Coimbra · portfolio v2

Primeira versão visual de um portfólio novo, criada do zero. O conteúdo distingue experiência profissional anterior, atuação voluntária e projetos futuros. Os projetos antigos não compõem a nova seleção. A identidade visual ainda está em avaliação por Caetano.

## Rodar e editar

Requer Node.js 20 ou superior. Não há dependências para instalar.

```sh
cd portfolio-v2
npm run dev
```

Abra http://127.0.0.1:4177/. O servidor recarrega a página quando um arquivo de `dist` ou do protótipo muda. A variável `PORT` permite escolher outra porta. Para encerrar, use Ctrl+C.

```sh
npm run check
```

O comando verifica a sintaxe e executa testes automatizados com recursos do próprio Node. Os testes exercitam a lógica de idioma, temas, navegação, moeda, trajetória, protótipo e servidor em ambiente simulado. Eles não substituem a revisão visual, os gestos em dispositivos reais nem uma auditoria de acessibilidade ou desempenho.

## Estrutura

| Arquivo | Responsabilidade |
| --- | --- |
| `dist/index.html` | Conteúdo semântico, navegação, trajetória e estrutura dos projetos |
| `dist/styles.css` | Layout responsivo, tipografia e três paletas |
| `dist/app.js` | Traduções PT/EN, preferências, menus, diálogo e cópia do e-mail |
| `dist/timeline.js` | Controle da trajetória deslizante e suas animações |
| `dist/assets/Caetano-Coimbra-Curriculo.pdf` | Currículo em português |
| `dist/assets/cae-logo.png` | Imagem transparente da marca experimental no cabeçalho |
| `scripts/preview.mjs` | Servidor local, atualização ao salvar e isolamento da pasta pública |
| `prototypes/estudos-trajetoria.html` | Estudo separado da nova trajetória, disponível apenas na prévia local |
| `tests/` | Testes da lógica de interações e do servidor, sem dependências externas |
| `DESIGN_RESEARCH.md` | Fontes, decisões e próximos projetos propostos |
| `docs/preview.jpg` | Registro visual da primeira versão |

O estudo original continua disponível em http://127.0.0.1:4177/estudos-trajetoria.html. A opção de painel deslizante foi integrada à seção de trajetória do portfólio, adaptada aos idiomas e paletas. O servidor expõe apenas esse arquivo de `prototypes`; a pasta não faz parte da publicação.

`dist` contém o código fonte publicável: este projeto não tem etapa de compilação. HTML, CSS e JavaScript atendem ao escopo atual sem um framework. Os próximos aplicativos podem usar React quando houver uma necessidade concreta de componentes e estado mais complexo.

## Funcionalidades

- Paletas Cobre, Neblina e Íris, com preferência persistida neste navegador.
- Moeda da apresentação com a marca Caê e detalhes de gravação na frente e um espaço provisório para foto no verso. Passar o mouse, clicar, tocar, usar o teclado ou arrastar horizontalmente alterna as faces, com algumas rotações. Como experiência em avaliação, o primeiro gesto de rolagem para baixo com a moeda visível pode ser usado para girá-la; o gesto seguinte rola normalmente. A intervenção não ocorre após interação anterior nem com movimento reduzido. Alguns meios de rolagem, como a barra do navegador, seguem nativos. O botão com ícone pausa a flutuação.
- Conteúdo em português e inglês, com idioma persistido.
- Entrada sutil dos títulos e textos de algumas seções ao aparecerem na tela, uma vez por carregamento. Os textos permanecem disponíveis sem JavaScript e não se movem quando a preferência por movimento reduzido está ativa.
- Navegação móvel, trajetória deslizante com painel animado e seletor de idioma adicional na seção pessoal. As datas também podem ser selecionadas por teclado ou clique; há controle para pausar o halo e uma versão de detalhes expansíveis se o JavaScript não carregar.
- Download do currículo, contatos diretos e botão de copiar e-mail com retorno de sucesso ou alternativa manual.
- Link para pular ao conteúdo, foco visível e respeito à preferência de movimento reduzido.
- Sem analytics, formulários de captura, fontes externas ou bibliotecas de terceiros.

As traduções são constantes locais. O uso de HTML nas traduções não aceita entrada externa.

## Conteúdo e integridade

Wexark é apresentada como atuação voluntária; Penumbra Digital como trabalho freelancer remunerado por entrega. A experiência com HTML, CSS, JavaScript e React é descrita como anterior. O portfólio não afirma domínio atual de ferramentas ainda não demonstrado, graduação em andamento ou projetos que não existem.

A área de projetos permanece reservada até existirem entregas funcionais e explicáveis. Caetano informou posteriormente que concluiu o curso da Trybe; o currículo registra a conclusão sem presumir data. Não há métricas de resultados inventadas. CX, treinamento, liderança, inglês, artes e criação de histórias compõem o contexto profissional e pessoal confirmado.

As diretrizes de desenvolvimento estão em `../AGENTS.md` e a continuidade das decisões do site em `MEMORIA_PORTFOLIO.md`.

## Participação no desenvolvimento

Caetano Coimbra definiu a direção criativa, os requisitos e as decisões de conteúdo, acompanhando e avaliando as alterações. O desenvolvimento contou com assistência de IA, incluindo implementação e revisão de código. A atribuição dos commits à conta de Caetano não representa, por si só, implementação independente.

## Verificações desta versão

Na atualização de novembro de 2026, a prévia foi conferida visualmente em largura de desktop e de celular, com verificação da troca PT/EN pelos dois seletores e da abertura e do fechamento da trajetória por clique e teclado. A paleta Neblina também foi conferida e a preferência anterior foi restaurada.

A moeda foi adicionada depois dessas verificações. A lógica de giro na rolagem, interação, arraste, pausa e movimento reduzido foi conferida isoladamente; ainda falta a revisão visual e de gestos no navegador e em dispositivo de toque.

As larguras de 390 e 320 pixels foram verificadas sem rolagem horizontal após um ajuste no título para telas estreitas. A visão normal também foi conferida. HTML, CSS, JavaScript e PDF responderam com HTTP 200. Os 21 pares de cores de texto verificados nos três temas superaram 4,5:1; isso não cobre todos os critérios de acessibilidade. A atualização automática ao salvar foi observada durante a correção.

## Hospedagem e publicação

Qualquer hospedagem estática compatível pode servir o conteúdo de `dist` na raiz de um domínio. Para hospedar em um subdiretório, ajuste os caminhos absolutos dos recursos. O servidor de prévia escuta apenas em `127.0.0.1` e não deve ser usado como servidor de produção.

Na preparação desta versão, a prévia local funcionou. O envio ao serviço de hospedagem integrado falhou por conexão com o repositório de origem; nenhum endereço permanente foi publicado. Os arquivos foram preparados para revisão na branch `portfolio-refresh-2026` do repositório privado `caetcoimbra/myportfolio`, dentro de `portfolio-v2`.

## Antes de apresentar a recrutadores

Concluir pelo menos quatro projetos novos, revisar seus estudos de caso, confirmar a identidade visual com Caetano e publicar uma versão acessível por HTTPS. Medir desempenho e executar uma auditoria de acessibilidade na versão publicada; esta prévia não representa certificação WCAG nem pontuação Lighthouse.
