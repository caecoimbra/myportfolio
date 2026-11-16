# Diretrizes do projeto Trajetória profissional

Estas diretrizes se aplicam ao desenvolvimento de código neste projeto. A instrução do usuário prevalece sobre decisões de implementação anteriores.

## Princípios de desenvolvimento

- **Clean Code:** favoreça nomes que expressem intenção, responsabilidades claras, funções coesas e código legível. Mantenha funções pequenas quando isso melhorar a compreensão, sem extrair trechos por uma regra mecânica. Comentários devem explicar decisões ou contexto que o código não esclareça por si só.
- **KISS:** escolha a solução mais simples que cumpra os requisitos reais, incluindo acessibilidade, segurança e manutenção. Menos linhas, isoladamente, não comprovam simplicidade.
- **DRY:** evite duplicar conhecimento e regras que precisariam mudar juntas. Reutilize quando houver uma responsabilidade compartilhada, mas não una trechos apenas por parecerem semelhantes nem crie abstrações prematuras.
- **YAGNI:** implemente necessidades presentes, evitando funcionalidades, parâmetros e generalizações para cenários apenas imaginados. Isso não dispensa boas práticas, testes proporcionais, acessibilidade nem manter o código fácil de modificar.
- **Refatoração:** melhore a estrutura interna em passos pequenos preservando o comportamento observável; mudanças de funcionalidade ou conteúdo são alterações separadas, mesmo quando feitas no mesmo trabalho. Valide os comportamentos afetados antes e depois quando pertinente.

## Forma de trabalhar

- Explique decisões de forma que Caetano possa entender e revisar; preserve seu controle sobre identidade, conteúdo e prioridades.
- Não invente projetos, competências, resultados ou formação; não use projetos antigos como evidência de competências atuais. O curso da Trybe não foi concluído: foram concluídos três de quatro módulos. Wexark foi voluntária; Penumbra Digital, freelancer remunerado por entrega.
- Preserve versões PT/EN, responsividade, navegação por teclado, toque e redução de movimento. Teste as interações afetadas e relate limitações de verificação.
- Mantenha as alterações do portfólio na branch `portfolio-refresh-2026` durante a revisão. O site não será divulgado antes de haver pelo menos quatro projetos novos; a seção e a ideia de roleta são assuntos para decisão futura.
- Não trate estas diretrizes como meta de minimizar linhas ou testes. Prefira clareza e uma solução adequada ao problema.

## Referências

- [Robert C. Martin: tópicos de Clean Code](https://cleancoder.com/files/cleanCodeCourse.md).
- [The Pragmatic Programmer: DRY e duplicação de conhecimento](https://media.pragprog.com/titles/tpp20/dry.pdf).
- [Martin Fowler: YAGNI](https://martinfowler.com/bliki/Yagni.html).
- [Martin Fowler: definição de refatoração](https://martinfowler.com/bliki/DefinitionOfRefactoring.html).
- [Extreme Programming: desenho simples](http://www.extremeprogramming.org/rules/simple.html).
