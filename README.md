# infinitimarreta.com.br

Site do CT Infiniti Marretta. Astro + Vue, com uma cena three.js atrás da home.

## Comandos

| Comando            | O que faz                                          |
| ------------------ | -------------------------------------------------- |
| `npm run dev`      | Servidor local em `localhost:4321`                 |
| `npm run build`    | Gera o site em `dist/`                             |
| `npm run preview`  | Serve o que foi gerado                             |
| `npm run lint`     | ESLint                                             |
| `npm run format`   | Prettier                                           |
| `npm run check`    | Tipos dos arquivos Astro e TypeScript              |
| `npm run validate` | Tudo acima, na ordem: formato, lint, tipos e build |

## Onde fica cada coisa

```text
src/
├── theme/       cores, fontes, medidas e estilos base
├── config/      contatos, endereço e menu
├── content/     modalidades, professores, planos, horários e pensamentos
├── components/
│   ├── ui/      botão, seção, chips, janela, logo
│   ├── layout/  topo e rodapé
│   ├── home/    uma seção por arquivo
│   ├── mural/   pensamentos
│   └── trial/   pedido de aula experimental
├── scene/       cena 3D, um módulo por elemento
├── scripts/     comportamento da página sem estado
├── lib/         regras de horários, links e leitura do conteúdo
└── pages/       rotas
```

## Convenções

- **Astro por padrão, Vue quando há estado.** Componente Vue sem `client:*` vira HTML puro.
- **Cores e medidas vêm do theme.** Seções escolhem o fundo pelo `tone` do `Section`.
- **Horário muda em um lugar só:** `src/content/schedule.yaml` alimenta a grade, os painéis e o pedido de aula.
- **Aula experimental:** use `TrialButton` em qualquer lugar; ele abre a janela que está no layout.
- **three.js fixo na 0.128.** As versões novas mudam luz e cor, e a cena foi ajustada nesta.

## Commits

O Husky roda ESLint e Prettier nos arquivos alterados e valida a mensagem com o
[Conventional Commits](https://www.conventionalcommits.org/pt-br/): `feat: adiciona página do mural`.
