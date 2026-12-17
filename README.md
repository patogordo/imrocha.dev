# imrocha.dev

[![Ícaro Rocha, engenheiro de software em fintech e meios de pagamento](public/og/pt.jpg)](https://imrocha.dev)

Meu portfólio e blog, em português e inglês: [imrocha.dev](https://imrocha.dev).

O desenho parte do retrato a caneta: o fundo é o papel dele, o azul é o da caneta e o amarelo é marca-texto.
Tem um pato nadando no rodapé. Não clique demais nele.

## Como rodar

Precisa do Node 22.5 ou mais novo, porque o blog usa o SQLite do próprio Node.

```bash
yarn install
cp .env.example .env
yarn dev
```

`yarn build` gera a versão de produção e `node --env-file=.env .output/server/index.mjs` sobe ela.

## Variáveis

| Variável | Para quê |
| --- | --- |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | Enviar o formulário de contato. Sem elas, ele mostra erro. |
| `GITLAB_TOKEN` | Opcional, só com o escopo `read_user`. Conta também as contribuições privadas do GitLab. Sem ele, vale o calendário público. |

## Onde fica cada coisa

| Para mudar | Arquivo |
| --- | --- |
| Textos | `i18n/locales/pt.json` e `en.json`, sempre com as mesmas chaves |
| Destaque em amarelo no título | O trecho entre `*asteriscos*` em `hero.title` |
| Projetos | `components/projects/Index.vue` e a imagem (1600 × 900) em `public/images` |
| Tecnologias | `components/skills/Index.vue` e os ícones próprios em `assets/icons` |
| Posts | `content/blog`, em Markdown, e a tradução em inglês no mesmo caminho dentro de `content/en` (o endereço é o mesmo, o idioma escolhe a versão). `image` e `imageAlt` no frontmatter dão a capa e a imagem de compartilhamento. Os elementos (callout, CTA, abas, diagramas...) ficam em `components/content` e `assets/scss/prose.scss` |
| Instruções para IA e exemplo do editor | `config/ai-instructions` e `config/editor-sample.md` |
| Elementos do menu `/` do editor | `components/editor/SlashMenu.vue`, com os nomes em `editor.elements` nos textos |
| Modo Visual do editor | `components/editor/Visual.client.vue` e `utils/blocks.ts` (`yarn test` confere) |
| Cores | `assets/scss/variables.scss` |
| Animações | `assets/scss/motion.scss` |
| Pato | `components/site/Pond.vue` |
| Contribuições (GitHub e GitLab) | `server/api/activity.get.ts` |
| SEO e imagem de compartilhamento | `server/plugins/seo.ts` e `public/og` |

Feito com Nuxt 4, Nuxt Content, Tailwind e Sass. Todas as animações respeitam a opção "reduzir movimento" do sistema.
