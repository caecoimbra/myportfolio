# Portfólio — Caetano Coimbra

Portfólio pessoal em português e inglês, com minha trajetória e projetos. Desenvolvido com HTML, CSS e JavaScript, com assistência de IA na implementação e revisão.

## Executar localmente

Requer Node.js 20 ou superior. Na raiz do repositório, execute:

```sh
npm run dev
```

A prévia fica em http://127.0.0.1:4177/. Para verificar a sintaxe e executar os testes:

```sh
npm run check
```

## Estrutura

- `dist/`: arquivos do site, prontos para publicação estática.
- `scripts/`: servidor local de prévia.
- `tests/`: testes automatizados com o Node.js.
- `prototypes/`: estudos de interface usados durante o desenvolvimento.
- `DESIGN_RESEARCH.md` e `MEMORIA_PORTFOLIO.md`: pesquisas e registro de decisões do projeto.

O código do site não possui etapa de compilação. A publicação utiliza os arquivos de `dist/`.
