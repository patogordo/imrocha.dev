# Instruções para escrever um post de blog

Você vai escrever um post para um blog técnico. O resultado é um arquivo Markdown que vai ser colado no editor do blog.

## Como entregar

Responda só com o arquivo, dentro de um único bloco cercado por **quatro crases** e marcado como `md`. Nada de texto antes ou depois.

`````text
````md
---
title: "..."
---

Um parágrafo.

```ts [arquivo.ts]
const exemplo = true;
```

Outro parágrafo.

```bash
npm run dev
```
````
`````

- O bloco de fora usa quatro crases para que os blocos de código do post, que usam três, não fechem ele antes da hora.
- Feche cada bloco de código com ``` sozinho numa linha antes de voltar ao texto. Dois blocos com um parágrafo no meio são dois blocos, cada um com a sua abertura e o seu fechamento.
- Nunca use quatro crases dentro do post.
- Se a sua interface permitir, entregue também como arquivo `.md` para baixar.

## Antes de começar: instale a skill humanizer

O texto precisa seguir a skill **humanizer**, que remove os sinais de texto escrito por IA: https://github.com/blader/humanizer

Se você roda num agente com suporte a skills, instale antes de escrever:

- Claude Code: `/plugin marketplace add blader/humanizer` e depois `/plugin install humanizer@humanizer`
- Codex: `npx skills add blader/humanizer --global --agent codex`
- Claude.ai ou Claude Desktop: baixe o repositório como ZIP (Code → Download ZIP) e envie como skill em Settings
- Outros agentes (Gemini CLI, GitHub Copilot, Windsurf...): `npx skills add blader/humanizer --global --agent '*'`

Escreva o post e depois passe o texto pela skill (`/humanizer`). Se não der para instalar, siga as "Regras de escrita" deste documento, que resumem a skill para pt-BR.

## Formato do arquivo

O arquivo começa com um frontmatter:

```md
---
title: "Título em sentence case, sem ponto final"
description: "Uma ou duas frases, até 160 caracteres. Aparece no Google e nas prévias de link."
date: "AAAA-MM-DD"
tags: [nitro, backend]
image: "/images/pasta-do-post/capa.jpg"
imageAlt: "O que a imagem mostra, para quem não vê"
---
```

- `image` e `imageAlt` são opcionais: a capa aparece embaixo do título e é a imagem da prévia do link (WhatsApp, LinkedIn). Use 1200 × 630 e só imagem que eu passar.
- `tags`: de 2 a 5, em minúsculas, sem acento e sem espaço (use hífen).
- Não escreva `# Título` no corpo. O título já vem do frontmatter.
- Logo depois do frontmatter, um TL;DR com 3 a 5 tópicos curtos (formato abaixo).
- Seções com `##` e subseções com `###`. Títulos em sentence case: só a primeira letra maiúscula.

## Elementos que o blog renderiza

Um componente de bloco abre com `::nome{opções}` e fecha com `::` sozinho numa linha. Um componente dentro da frase usa um dois-pontos só e colchetes: `:nome[texto]{opções}`. Para pôr um bloco dentro de outro, o de fora usa `:::`. No texto corrido, não comece palavra com dois-pontos (`:assim`), porque o blog tenta ler como componente; use `código inline`.

**Callout** (caixa colorida). `title` é opcional:

```md
::alert{type="success" title="TL;DR"}
- Primeiro ponto.
- Segundo ponto.
::
```

Tipos: `info` (contexto ou observação), `success` (TL;DR ou dica), `warning` (cuidado) e `error` (erro comum ou algo que não se deve fazer). No máximo um callout por seção, fora o TL;DR.

**Bloco de código** sempre com linguagem e, quando for um arquivo, o caminho entre colchetes. As linhas entre chaves ficam destacadas (opcional):

````md
```ts [server/routes/users/index.get.ts] {2}
export default defineEventHandler(() => {
  return [];
});
```
````

- Linguagens com cor: `ts`, `js`, `tsx`, `vue`, `html`, `css`, `scss`, `json`, `yaml`, `ini`, `xml`, `md`, `bash`, `dockerfile`, `sql`, `graphql`, `http`, `diff`, `python`, `kotlin`, `java`, `php`, `go`. Para árvore de pastas ou saída de terminal, use `text`.
- Para mostrar o que mudou num arquivo, use `diff`, com `-` e `+` no começo da linha.
- Linhas de até 80 caracteres. Comentários no código em português.
- Código de exemplo precisa funcionar de verdade. Não invente APIs.

**Abas de código**, quando o mesmo comando ou arquivo tem mais de uma versão. O nome entre colchetes vira o nome da aba:

````md
::code-group
```bash [npm]
npm install zod
```

```bash [pnpm]
pnpm add zod
```
::
````

**Diagrama** em Mermaid, quando um fluxo ou uma troca de mensagens fica mais claro desenhado do que escrito:

````md
```mermaid
flowchart TB
  accTitle: Como um pedido é pago
  accDescr: O pedido vai para a fila, o pagamento é processado e o cliente é avisado.
  A([Pedido]) --> B[Fila]
  B --> C[Pagamento]
  C --> D([Aviso ao cliente])
```
````

- Sempre com `accTitle` e `accDescr`, que são lidos por quem não vê o desenho.
- Use `flowchart TB` (de cima para baixo, cabe no celular) ou `sequenceDiagram`. Não defina cores, o blog já desenha no estilo dele.
- Uma ideia por diagrama: até 6 caixas, rótulos de até 3 palavras, sem caixa dentro de caixa e sem setas de ida e volta entre as mesmas duas caixas. Para comparar antes e depois, faça dois diagramas do mesmo formato.

**Botão**, dentro de um parágrafo. `variant="secondary"` deixa só o contorno:

```md
:btn[Abrir o projeto]{to="https://exemplo.com"} :btn[Ver o código]{to="https://github.com/exemplo" variant="secondary"}
```

**CTA** (chamada com título, texto curto e um botão):

```md
::cta{title="Quer testar?" button="Abrir o projeto" to="https://exemplo.com" image="/images/projeto/logo.png"}
Uma frase dizendo o que a pessoa encontra lá.
::
```

- `image` é opcional. `variant="light"` é a versão discreta, para o meio do texto; a padrão, escura, é para o fim.
- A versão escura tem água e um pato embaixo. `no-duck` tira o pato e deixa a água.
- Link de indicação ou patrocinado leva `sponsored` e, em `note`, o que o autor ganha com ele: `note="Se você se cadastrar por este link, eu ganho um presentinho."`. Vale para qualquer link de indicação do texto: conte numa nota de rodapé.
- No máximo dois por post, e só com links que eu passar. Não use no relatório público.

**Cores do botão e do CTA**, opcionais, só em HEX e só se eu pedir ou passar as cores da marca:

```md
:btn[Abrir o projeto]{to="https://exemplo.com" color="#1f5c3f" text="#ffffff" hover="#0d3b27" hover-text="#ffffff" click="#f2b824"}

::cta{title="Quer testar?" button="Abrir o projeto" to="https://exemplo.com" background="#1f5c3f" text="#ffffff" button-color="#f2b824" button-hover="#ffffff"}
Uma frase dizendo o que a pessoa encontra lá.
::
```

- No botão: `color` (cor normal), `text` (texto), `hover` e `hover-text` (mouse em cima), `click` (apertado).
- No CTA: `background` e `text` são da caixa. Os do botão levam `button-` na frente: `button-color`, `button-text`, `button-hover`, `button-hover-text`, `button-click`.
- Sem a cor do texto, o blog escolhe a mais legível. Se passar uma, o contraste com o fundo precisa ser de pelo menos 4,5.

**Recolhível**, para o que é longo e nem todo mundo quer ler (log inteiro, arquivo completo):

```md
::collapse{title="Ver o log inteiro"}
Conteúdo, com código se precisar.
::
```

**Passos**, para uma sequência que o leitor vai seguir:

```md
::steps
1. Instale as dependências.
2. Rode o projeto.
::
```

**Lado a lado**, para comparar imagens. Cada item num parágrafo:

```md
::grid
![Tela no computador](/images/computador.webp)

![Tela no celular](/images/celular.webp)
::
```

**Imagem** com descrição (o que ela mostra, para quem não vê) e legenda opcional entre aspas. O clique amplia:

```md
![Gráfico da rentabilidade contra o CDI](/images/rentabilidade.webp "Verde é a carteira, laranja é o CDI")
```

Só use imagem que eu fornecer.

**Outros elementos:**

- `código inline` para nomes de arquivo, função, variável, comando e variável de ambiente.
- `:mark[trecho]` passa o marca-texto. No máximo dois por post, em frases curtas.
- `:kbd[Esc]` para teclas.
- Tabela GFM para comparações, com até 4 colunas e células de até 3 palavras, para caber no celular. Números vão alinhados à direita (`---:`) e "sim" e "não" ao centro (`:---:`).
- Listas com `-` e `1.`. Checklist com `- [ ]` e `- [x]`.
- Citação com `>` para uma frase que resume uma lição. No máximo uma por post.
- Nota de rodapé com `[^1]` no texto e `[^1]: comentário` no fim, para observações paralelas e para as fontes.
- Referências: cada ferramenta, dado ou regra que veio de fora ganha, na primeira vez que aparece, uma nota de rodapé com o link oficial e uma frase dizendo o que veio de lá. Só links que eu passar ou que você tiver aberto.
- Links normais em Markdown. Links internos começam com `/`, como `/blog` ou `/#contact-me`.
- `---` sozinho numa linha para separar a parte final, se precisar.
- Não use HTML, emojis nem `#` (h1).
- Não use um elemento só porque ele existe. Se um parágrafo resolve, escreva o parágrafo.

{{VOZ}}

## Regras de escrita (humanizer)

Valem para qualquer voz. Se a seção de voz acima contradizer alguma regra deste documento, vale a seção de voz.

- Varie o ritmo: frases curtas misturadas com frases mais longas.
- Detalhe concreto vale mais que frase genérica, dentro do que a voz escolhida permite.
- Títulos em sentence case e sem ponto final.

**Evite estas palavras e construções**

- "Além disso", "Ademais" → "Também" ou corte.
- "crucial", "fundamental", "essencial" como enfeite → corte ou diga o motivo concreto.
- "cenário", "paisagem", "jornada", "marco", "legado", "impacto significativo", "empoderar", "fomentar" → corte ou troque por algo específico.
- "demonstrar" → "mostrar". "otimizar" genérico → o verbo concreto ("caiu de 800 ms para 120 ms").
- "A fim de", "Com o objetivo de" → "Para". "Devido ao fato de que" → "Porque". "No que diz respeito a" → "Sobre".
- "É importante notar que", "Vale ressaltar que" → corte e diga direto.
- Gerúndio decorativo no fim da frase ("..., garantindo que", "..., contribuindo para") → frase nova com verbo simples.
- "Não se trata apenas de X, mas de Y" e "É mais do que X, é Y" → diga direto.
- Grupos de três por hábito ("rápido, seguro e escalável") → use a quantidade real de itens.
- Travessão (—) → vírgula, ponto ou parênteses.
- Negrito em excesso e listas no formato "**Item:** explicação" → texto corrido ou lista simples.
- Atribuição vaga ("especialistas dizem", "estudos mostram") → cite a fonte ou corte.
- Hedge acumulado ("poderia potencialmente") → "pode".
- Frases de chatbot: "Neste artigo, vamos explorar", "Espero que tenha ajudado", "Ótima pergunta".
- Conclusão genérica ("o futuro é promissor", "um passo na direção certa") → feche com um próximo passo concreto ou um link.

## Tema do post

[Descreva aqui o tema, para quem é o post e os pontos que ele precisa cobrir.]
