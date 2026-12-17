// Visual mode of the editor: the post in the top-level blocks of the blog parser, each with its place in the text, and
// the way back from formatted text to Markdown. A block is edited as formatted text only when its Markdown comes back
// exactly the same, so the rest of the post keeps the author's Markdown. `yarn test` checks it.

/** A node of the parser (MDC) or of the page, with only what the Markdown needs. */
export interface MdNode {
  type: string;
  tag?: string;
  value?: string;
  props?: Record<string, unknown>;
  children?: MdNode[];
  position?: { start: number; end: number };
}

export interface Block {
  start: number;
  end: number;
  /** The text of the block when it was read: an edit only goes in while it is still there. */
  source: string;
  /** What the blog shows. Without it, text that only the Markdown has (frontmatter, link definitions). */
  node?: MdNode;
  /** Inner HTML for editing as formatted text; only when the Markdown comes back the same. */
  html?: string;
}

/** Where the body starts, by the rule of the blog parser (remark-mdc): what comes before is the frontmatter. */
export function bodyStart(text: string) {
  if (!text.startsWith("---")) return 0;
  const end = text.indexOf("\n---");
  return end > 4 ? end + 4 : 0;
}

/** The blocks of `text` from the top-level nodes of the parser, whose positions are `shift` away from the text. */
export function toBlocks(text: string, nodes: MdNode[], shift: number) {
  const blocks: Block[] = [];
  // Made by the parser, with no place in the text (footnotes, colors of the code): shown, not edited
  const extra: MdNode[] = [];
  let at = 0;
  const gap = (to: number) => {
    const piece = text.slice(at, to);
    if (!piece.trim()) return;
    const start = at + piece.length - piece.trimStart().length;
    const end = to - (piece.length - piece.trimEnd().length);
    blocks.push({ start, end, source: text.slice(start, end) });
  };
  for (const node of nodes) {
    if (node.type !== "element" || !node.position) {
      extra.push(node);
      continue;
    }
    const start = node.position.start + shift;
    const end = node.position.end + shift;
    gap(start);
    const source = text.slice(start, end);
    blocks.push({ start, end, source, node, html: toMarkdown(node) === source ? toHtml(node.children) : undefined });
    at = end;
  }
  gap(text.length);
  return { blocks, extra };
}

const ESCAPES: [RegExp, string][] = [
  [/ /g, " "],
  [/[\\*`[\]~]/g, "\\$&"],
  [/(?<![\p{L}\d])_|_(?![\p{L}\d])/gu, "\\_"],
  // `:name` would become a component and `<tag` HTML
  [/(^|\s):(?=\p{L})/gu, "$1\\:"],
  [/<(?=[\p{L}/!?])/gu, "\\<"],
];
const escape = (text: string) => ESCAPES.reduce((out, [pattern, to]) => out.replace(pattern, to), text);
const plain = (node: MdNode): string =>
  node.type === "text" ? (node.value ?? "").replace(/ /g, " ") : (node.children ?? []).map(plain).join("");

function inline(nodes: MdNode[] = []): string {
  return (
    nodes
      .map(mark)
      .join("")
      // The text after a line break already starts with the new line; a break at the end is the browser's
      .replace(/\\\n[ \t]*\n/g, "\\\n")
      .replace(/(?:\\\n)+$/, "")
  );
}

function mark(node: MdNode): string {
  if (node.type === "text") return escape(node.value ?? "");
  if (node.type !== "element") return "";
  // A space selected with the word stays outside the marks, or they stop working
  const wrap = (open: string, close = open) => {
    const [, lead, core, trail] = /^(\s*)([\s\S]*?)(\s*)$/.exec(inline(node.children))!;
    return core ? `${lead}${open}${core}${close}${trail}` : `${lead}${trail}`;
  };
  switch (node.tag) {
    case "strong":
    case "b":
      return wrap("**");
    case "em":
    case "i":
      return wrap("*");
    case "del":
    case "s":
    case "strike":
      return wrap("~~");
    case "mark":
    case "kbd":
      return wrap(`:${node.tag}[`, "]");
    case "code": {
      const code = plain(node);
      const tick = code.includes("`") ? "``" : "`";
      return code ? tick + code + tick : "";
    }
    case "br":
      return "\\\n";
    case "a": {
      const href = String(node.props?.href ?? "");
      const title = node.props?.title ? ` "${node.props.title}"` : "";
      const label = inline(node.children);
      if (!label) return "";
      return !title && label === href && /^https?:\/\/\S+$/.test(href) ? href : `[${label}](${href}${title})`;
    }
    // span, font and div that the browser puts in: only what is inside
    default:
      return inline(node.children);
  }
}

/** Markdown of a block of text (paragraph, title, list, quote); null for the others. */
export function toMarkdown(node: MdNode): string | null {
  const heading = /^h([1-6])$/.exec(node.tag ?? "");
  if (node.tag === "p") return inline(node.children);
  if (heading) return `${"#".repeat(Number(heading[1]))} ${inline(node.children)}`;
  const items = (node.children ?? []).filter((child) => child.type === "element");
  if (node.tag === "ul" || node.tag === "ol") {
    const first = Number(node.props?.start ?? 1);
    return items
      .map((item, index) => {
        const marker = node.tag === "ul" ? "- " : `${first + index}. `;
        return marker + inline(item.children).replace(/\n/g, `\n${" ".repeat(marker.length)}`);
      })
      .join("\n");
  }
  if (node.tag === "blockquote") {
    // Text right inside the quote (the browser does that when everything is erased) is one paragraph
    const loose = node.children?.some((child) => child.type === "text" && child.value?.trim());
    const paragraphs = loose ? [node] : items;
    return paragraphs
      .map((paragraph) =>
        inline(paragraph.children)
          .split("\n")
          .map((line) => (line ? `> ${line}` : ">"))
          .join("\n"),
      )
      .join("\n>\n");
  }
  return null;
}

const ATTRIBUTE = /[&<>"]/g;
const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const html = (text: string) => text.replace(ATTRIBUTE, (char) => ENTITIES[char]!);

/** HTML of the inside of a block that `toMarkdown` gives back the same: only the tags it knows, with href and title. */
export function toHtml(nodes: MdNode[] = []): string {
  return nodes
    .map((node) => {
      if (node.type === "text") return html(node.value ?? "");
      if (node.type !== "element" || !node.tag || !/^(strong|em|del|mark|kbd|code|a|br|li|p)$/.test(node.tag)) {
        return toHtml(node.children);
      }
      if (node.tag === "br") return "<br>";
      const attributes = (["href", "title"] as const)
        .filter((name) => node.props?.[name])
        .map((name) => ` ${name}="${html(String(node.props![name]))}"`)
        .join("");
      return `<${node.tag}${attributes}>${toHtml(node.children)}</${node.tag}>`;
    })
    .join("");
}

/** The page back to nodes, for `toMarkdown`. */
export function fromDom(node: Node): MdNode {
  if (node.nodeType === 3) return { type: "text", value: node.nodeValue ?? "" };
  const element = node as HTMLElement;
  const props: Record<string, unknown> = {};
  for (const name of ["href", "title", "start"]) {
    const value = element.getAttribute?.(name);
    if (value) props[name] = value;
  }
  return {
    type: node.nodeType === 1 || node.nodeType === 11 ? "element" : "comment",
    tag: element.tagName?.toLowerCase(),
    props,
    children: [...node.childNodes].map(fromDom),
  };
}

/** Is the end of `before` inside a code block that is still open? */
export function inFence(before: string) {
  let fence = "";
  for (const line of before.split("\n")) {
    const mark = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (!mark) continue;
    if (!fence) fence = mark;
    else if (mark[0] === fence[0] && mark.length >= fence.length) fence = "";
  }
  return fence !== "";
}

/** A Monaco snippet (`${1:text}`, `$0`) as plain text, and where its first field is. */
export function expandSnippet(snippet: string) {
  let text = "";
  let field: [number, number] | undefined;
  let last = 0;
  for (const match of snippet.matchAll(/\$\{(\d+):([^}]*)\}|\$(\d+)/g)) {
    text += snippet.slice(last, match.index);
    const value = match[2] ?? "";
    if (!field && (match[1] ?? match[3]) === "1") field = [text.length, text.length + value.length];
    text += value;
    last = match.index + match[0].length;
  }
  text += snippet.slice(last);
  return { text, field };
}
