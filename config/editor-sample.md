---
title: "Tudo que dá para usar num post"
description: "Um post de teste com todos os elementos que o blog sabe mostrar."
date: "2026-12-01"
tags: [exemplo, markdown]
image: "/images/reinvisto/capa.jpg"
imageAlt: "A capa do post: aparece embaixo do título e na prévia do link"
---

::alert{type="success" title="TL;DR"}
- Escreva no editor e veja o post do jeito que vai ficar no blog.
- O rascunho fica salvo neste navegador.
- "Copiar instruções para IA" leva o formato e o estilo para qualquer IA.
- O editor é o do VS Code: `F1` abre a paleta com todos os comandos.
::

Cada parte deste rascunho mostra um elemento. Apague o que não for usar.

## Texto

**Negrito**, *itálico*, ***os dois juntos***, ~~riscado~~, `código inline` e um :mark[trecho com marca-texto].

Teclas ficam assim: :kbd[Ctrl] + :kbd[F] procura no editor e :kbd[Alt] + :kbd[clique] cria outro cursor.

Uma linha que termina com barra invertida\
continua embaixo, no mesmo parágrafo.

Para mostrar um símbolo sem efeito, use a barra antes: \*sem itálico\*.

### Um subtítulo

#### E um título menor

## Links

Um [link interno](/blog), um [link para uma seção](/#contact-me), um [link externo](https://github.com/patogordo) e um endereço solto: https://imrocha.dev.

Também dá para usar um [link por referência][doc] e escrever o endereço no fim.

[doc]: https://www.markdownguide.org "Guia de Markdown"

## Listas

- Primeiro item
- Segundo item
  - Item dentro do segundo
    - E mais um nível

1. Instale as dependências
2. Rode o projeto
   - Com um detalhe no meio
3. Abra no navegador

- [x] Escrever o rascunho
- [ ] Revisar com a skill humanizer

## Citação

> Uma frase que resume a lição do post.
>
> A citação pode ter mais de um parágrafo e **formatação**.

## Callouts

::alert{type="info" title="Contexto"}
`info` é para uma observação.
::

::alert{type="success" title="Dica"}
`success` é para o TL;DR ou uma dica.
::

::alert{type="warning" title="Cuidado"}
`warning` é para o que pode dar errado.
::

::alert{type="error" title="Não faça"}
`error` é para um erro comum.
::

::alert
Sem tipo e sem título, vira um `info` simples.
::

## Código

```ts [server/routes/hello.get.ts] {2}
export default defineEventHandler(() => {
  return { message: "Olá!" }; // a linha entre chaves fica destacada
});
```

O que mudou num arquivo:

```diff [nuxt.config.ts]
- ssr: true,
+ ssr: false,
```

Árvore de pastas ou saída de terminal:

```text
projeto/
├── server/
└── app/
```

O mesmo comando em várias versões:

::code-group
```bash [npm]
npm install zod
```

```bash [pnpm]
pnpm add zod
```

```bash [yarn]
yarn add zod
```
::

Outras linguagens com cor:

::code-group
```vue [Vue]
<script setup lang="ts">
const count = ref(0);
</script>

<template>
  <button @click="count++">{{ count }}</button>
</template>
```

```json [JSON]
{ "name": "projeto", "private": true }
```

```sql [SQL]
select id, total from pedidos where pago = true;
```

```python [Python]
def soma(a: int, b: int) -> int:
    return a + b
```

```css [CSS]
.botao:hover { background: #1f45c9; }
```

```http [HTTP]
GET /api/pedidos HTTP/1.1
Host: exemplo.com
```
::

## Diagramas

```mermaid
flowchart TB
  accTitle: Como um pedido é pago
  accDescr: O pedido vai para a fila, o pagamento é processado e o cliente é avisado.
  A([Pedido]) --> B[Fila]
  B --> C[Pagamento]
  C --> D([Aviso ao cliente])
```

```mermaid
sequenceDiagram
  accTitle: Login com token
  accDescr: O navegador manda a senha, a API confere no banco e devolve um token.
  participant N as Navegador
  participant A as API
  participant B as Banco
  N->>A: Usuário e senha
  A->>B: Confere
  B-->>A: Tudo certo
  A-->>N: Token
```

## Imagens

![Resumo de uma carteira fictícia no Reinvisto](/images/reinvisto/resumo.webp "A legenda é opcional, e o clique amplia")

Lado a lado:

::grid
![Perguntas de sim ou não que dão a nota](/images/reinvisto/notas.webp)

![Proventos mês a mês](/images/reinvisto/proventos.webp "Também com legenda")
::

## Tabelas

| À esquerda | No centro | À direita |
| :--------- | :-------: | --------: |
| Texto      |    Sim    |     R$ 10 |
| **Negrito** |   Não    | R$ 1.250 |
| `código`   |    Sim    |       42% |

## Passos e recolhíveis

::steps
1. Instale as dependências.
2. Rode o projeto e aperte :kbd[Esc] para sair.
3. Confira o resultado.
::

::collapse{title="Ver o log inteiro"}
O que é longo fica fechado até alguém clicar. Cabe código também:

```bash
npm run build
```
::

::collapse{title="Este já começa aberto" open}
Com `open`, aparece aberto.
::

Um bloco dentro de outro: o de fora leva um dois-pontos a mais.

:::collapse{title="Com um callout dentro"}
::alert{type="info" title="Aqui dentro"}
O callout funciona normalmente.
::
:::

## Botões

:btn[Principal]{to="/blog"} :btn[Secundário]{to="https://github.com/patogordo" variant="secondary"}

Com cores em HEX. Sem a cor do texto, o blog escolhe a mais legível:

:btn[Verde]{to="/blog" color="#1f5c3f" hover="#f2b824" click="#b3261e"} :btn[Só o contorno]{to="/blog" variant="secondary" color="#b3261e"} :btn[Todas as cores]{to="/blog" color="#171b38" text="#f2b824" hover="#f2b824" hover-text="#171b38" click="#1f45c9"}

## CTAs

::cta{title="Uma chamada discreta" button="Abrir o blog" to="/blog" variant="light"}
A versão clara é para o meio do texto.
::

::cta{title="Quer conversar?" button="Enviar mensagem" to="/#contact-me"}
A versão escura é para o fim do post.
::

::cta{title="Com imagem e as cores da marca" button="Abrir o Reinvisto" to="https://reinvisto.imrocha.dev" image="/images/reinvisto/logo.png" background="#1f5c3f" text="#f6f0e1" button-color="#f2b824" button-text="#171b38" button-hover="#ffffff" button-hover-text="#1f5c3f" button-click="#b7d77a"}
Fundo, texto e botão aceitam HEX.
::

::cta{title="Colorido, sem o pato" button="Abrir o blog" to="/blog" background="#1f45c9" button-color="#f2b824" no-duck}
Com `no-duck`, fica só a água.
::

::cta{title="Link de indicação" button="Conhecer" to="https://exemplo.com" variant="light" sponsored note="Se você se cadastrar por este link, eu ganho um presentinho."}
Com `sponsored`, o leitor fica sabendo, e `note` diz o que você ganha.
::

## Notas de rodapé

A fonte de um dado vai para o fim do post[^fonte], e uma observação também[^1].

---

A linha acima separa a parte final.

[^fonte]: [Guia de Markdown](https://www.markdownguide.org), com o endereço de onde a informação saiu.
[^1]: E o texto da nota aceita *formatação*.
