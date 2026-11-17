# Direção do novo portfólio

Pesquisa e decisões para a primeira prévia, em 16 de novembro de 2026. Alguns elementos evoluíram desde então; consulte `MEMORIA_PORTFOLIO.md` para o estado mais recente. As propostas abaixo são julgamento de projeto aplicado ao contexto de Caetano, não garantia de contratação.

## O que demonstrar

O guia oficial do GitHub recomenda selecionar projetos relevantes e tornar sua apresentação fácil de entender, com README útil, execução, demonstração e documentação. Aplicação aqui: publicar poucos projetos novos quando estiverem prontos, descrevendo problema, público, contribuição, decisões, testes e limitações. O uso de IA deve ser transparente, e Caetano deve conseguir explicar e modificar o que apresenta.

Fonte: [GitHub — Using your GitHub profile to enhance your resume](https://docs.github.com/en/account-and-profile/tutorials/using-your-github-profile-to-enhance-your-resume).

A trajetória em Customer Experience, treinamento e supervisão sugere um diferencial para projetos que exigem entender usuários e processos. Esta é uma interpretação do histórico confirmado. Não equivale a experiência profissional em UX research ou product design, nem comprova competências técnicas atuais.

## Identidade e composição

Escala, hierarquia, equilíbrio e contraste ajudam a orientar a leitura. A aplicação usa um nome com grande destaque, títulos curtos, duas famílias tipográficas do sistema, espaçamento consistente e seções com funções claras.

Fonte: [Nielsen Norman Group — 5 Principles of Visual Design in UX](https://www.nngroup.com/articles/principles-visual-design/).

O site [vicbaetasdev.com](https://vicbaetasdev.com) foi observado como referência de identidade coerente, organização e apresentação de projetos. A nova direção tem composição, paletas, ilustração e tipografia próprias; não reproduz código, textos, imagens ou marca da referência.

A proposta editorial conecta artes, linguagem e histórias ao repertório de Caetano. Folhas, órbitas e uma bússola aparecem como detalhes geométricos discretos. A composição evita ambientação de jogo exagerada, cursores especiais, áudio automático e gráficos de atividade usados como prova de capacidade. O estudo separado da trajetória usa partículas discretas no rastro do marcador, como efeito decorativo opcional.

| Paleta | Cores e sensação pretendida |
| --- | --- |
| Cobre | Grafite, marfim, cobre e verde acinzentado; calor e sobriedade |
| Neblina | Papel, azul petróleo e terracota; clareza e caráter editorial |
| Íris | Azul muito escuro, violeta e ciano; maior proximidade com o universo digital |

As três opções existem para avaliação na própria página. A marca `Caê` foi escolhida depois da primeira pesquisa; as cores finais continuam abertas à avaliação.

## Acessibilidade e desempenho

O contraste mínimo de texto comum é 4,5:1; para texto grande, 3:1. As funções também precisam ser utilizáveis pelo teclado. A implementação adota elementos nativos, foco visível, link de salto e diálogo com fechamento por Escape. Os pares de cores de texto devem ser conferidos nos três temas; isto não substitui uma auditoria completa.

Fontes: [W3C — Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) e [W3C — Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html).

O site respeita `prefers-reduced-motion`. A flutuação contínua da moeda tem controle de pausa; o halo contínuo do protótipo separado também tem controle próprio. Os movimentos não são essenciais à compreensão. Fonte: [web.dev — Motion and animation](https://web.dev/learn/accessibility/motion).

O código evita downloads de bibliotecas, fontes e imagens pesadas para este escopo. Core Web Vitals avaliam carregamento, interação e estabilidade visual; nenhum resultado foi presumido a partir do tamanho dos arquivos. Medições de campo exigem uma versão publicada e dados reais. Fonte: [web.dev — Web Vitals](https://web.dev/articles/vitals).

## Projetos novos: propostas para discutir

1. **Base de conhecimento para atendimento.** Aplicação em React com busca, categorias, artigos e estados vazios/erro; dados demonstrativos e armazenamento local no primeiro escopo. Usa o repertório de CX sem expor material ou informações de empregadores. Permite demonstrar componentes, estado, filtros, acessibilidade e testes do comportamento de busca.
2. **Caderno de sessão de RPG.** Aplicação pequena para preparar e consultar personagens, locais e acontecimentos, com busca e registro de notas. Usa um interesse real para sustentar o estudo. O primeiro escopo não inclui captura de áudio, integração com Discord ou um copiloto de IA em tempo real.

Nenhuma das propostas está implementada ou constitui trabalho publicado. Fazer uma por vez. A primeira entrega deve conter um fluxo completo e utilizável antes de ampliar funcionalidades. A ideia de apresentação em roleta foi registrada em `MEMORIA_PORTFOLIO.md` para discussão posterior, sem decisão de implementação.

## Critérios para cada estudo de caso

- Problema, pessoa atendida e escopo.
- Demonstração utilizável e repositório organizado.
- Contribuição pessoal e forma de uso de IA ou outras colaborações.
- Decisões técnicas e suas consequências.
- Evidências: testes relevantes, revisão de acessibilidade e métricas medidas quando existirem.
- Limitações conhecidas e próximos passos concretos.
