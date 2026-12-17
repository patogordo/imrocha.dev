// The visual mode of the editor with the real parser of the blog: `yarn test`
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseMarkdown } from "@nuxtjs/mdc/runtime";
import { bodyStart, expandSnippet, inFence, toBlocks, toMarkdown, type MdNode } from "../utils/blocks.ts";

const sample = readFileSync(new URL("../config/editor-sample.md", import.meta.url), "utf8");

async function read(text: string) {
  const start = bodyStart(text);
  const { body } = await parseMarkdown(start ? text : `\n${text}`, { keepPosition: true, highlight: false });
  return toBlocks(text, body.children as MdNode[], start || -1);
}

test("every character of the sample is in a block, in order", async () => {
  const { blocks } = await read(sample);
  let at = 0;
  for (const block of blocks) {
    assert.equal(sample.slice(at, block.start).trim(), "");
    assert.equal(block.source, sample.slice(block.start, block.end));
    at = block.end;
  }
  assert.equal(sample.slice(at).trim(), "");
});

test("text is edited formatted, the rest keeps its Markdown", async () => {
  const { blocks } = await read(sample);
  const rich = (start: string) => {
    const block = blocks.find((item) => item.source.startsWith(start));
    assert.ok(block, start);
    return block.html !== undefined;
  };
  for (const start of ["## Texto", "**Negrito**", "Teclas ficam", "Uma linha que termina", "Para mostrar", "Um [link interno]", "> Uma frase"]) {
    assert.ok(rich(start), start);
  }
  for (const start of ["---\ntitle", "Também dá para usar um [link por referência]", "[doc]:", "- Primeiro item", "- [x]", "::alert", "![Resumo", "| À esquerda"]) {
    assert.ok(!rich(start), start);
  }
});

test("without frontmatter the first block has its place too", async () => {
  const { blocks } = await read("# Oi\n\nTexto");
  assert.deepEqual(
    blocks.map((block) => [block.source, block.html]),
    [["# Oi", "Oi"], ["Texto", "Texto"]],
  );
});

test("what is typed comes back as Markdown", () => {
  const text = (value: string): MdNode => ({ type: "text", value });
  const el = (tag: string, ...children: MdNode[]): MdNode => ({ type: "element", tag, children });
  assert.equal(toMarkdown(el("p", text("5 * 3, snake_case, _x_, :mark e <div>"))), "5 \\* 3, snake_case, \\_x\\_, \\:mark e \\<div>");
  assert.equal(toMarkdown(el("p", el("b", text("negrito ")), text("e mais"))), "**negrito** e mais");
  assert.equal(toMarkdown(el("p", text("a"), el("br"), text("b"), el("br"))), "a\\\nb");
  assert.equal(toMarkdown(el("p", el("strong"), text("x"))), "x");
  assert.equal(toMarkdown(el("h2", el("span", text("Título")))), "## Título");
  const list = { type: "element", tag: "ol", props: { start: "3" }, children: [el("li", text("a")), el("li", text("b"))] };
  assert.equal(toMarkdown(list), "3. a\n4. b");
  assert.equal(toMarkdown(el("blockquote", text("solto"))), "> solto");
});

test("code fences and snippets", () => {
  assert.ok(inFence("texto\n```ts\nconst a = 1;\n"));
  assert.ok(!inFence("```ts\nx\n```\n"));
  const { text, field } = expandSnippet('::alert{title="${1:Título}"}\n${2:Texto}\n$0::');
  assert.equal(text, '::alert{title="Título"}\nTexto\n::');
  assert.equal(text.slice(...field!), "Título");
});
