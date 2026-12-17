<script setup lang="ts">
// Visual mode: the post as the blog shows it, edited in place. Paragraphs, titles, lists and quotes are edited as
// formatted text; the other blocks open their Markdown right there on a click. The text only changes when a block is
// left, and only that block: the rest keeps the author's Markdown, character by character.
import { searchSnippets, type Snippet } from "~/components/editor/SlashMenu.vue";
import { bodyStart, expandSnippet, fromDom, toBlocks, toMarkdown, type Block, type MdNode } from "~/utils/blocks";

const model = defineModel<string>({ required: true });
const { t } = useI18n();
const host = ref<HTMLElement>();

const text = computed(() => model.value.replace(/\r\n/g, "\n"));
const blocks = shallowRef<Block[]>([]);
const extra = shallowRef<MdNode[]>([]);
const title = ref("");
const front = computed(() => bodyStart(text.value) > 0);
// The new text only comes back through v-model on the next tick: two blocks saved in a row build on the last one
let written: string | undefined;
const current = () => written ?? text.value;
function write(value: string) {
  written = value;
  model.value = value;
}
let ready = Promise.resolve();
let run = 0;
watch(
  text,
  (value) => {
    written = undefined;
    ready = parse(value);
  },
  { immediate: true },
);

// Positions count from the end of the frontmatter. Without one, an "\n" before the text: the parser leaves out the
// position of a block that starts at 0.
async function parse(value: string) {
  const id = ++run;
  const start = bodyStart(value);
  try {
    const { parseMarkdown } = await import("@nuxtjs/mdc/runtime");
    const result = await parseMarkdown(start ? value : `\n${value}`, { keepPosition: true });
    if (id !== run) return;
    ({ blocks: blocks.value, extra: extra.value } = toBlocks(value, result.body.children as MdNode[], start || -1));
    title.value = String(result.data?.title ?? "");
  } catch {
    // The frontmatter does not read: the whole text in one block, to fix it here
    if (id !== run) return;
    blocks.value = [{ start: 0, end: value.length, source: value }];
    extra.value = [];
  }
}
const values = computed(() => blocks.value.map((block) => block.node && { body: { type: "root", children: [block.node] } }));
const extraValue = computed(() => ({ body: { type: "root", children: extra.value } }));

// ─── Changing the text ───────────────────────────────────────────────────────

/**
 * Where the block is now. Another block saved a moment ago moves it: its text, unchanged, is searched near where it
 * was. -1 when it is gone.
 */
function locate(block: Block) {
  const value = current();
  if (value.slice(block.start, block.end) === block.source) return block.start;
  let best = -1;
  for (let at = value.indexOf(block.source); at !== -1; at = value.indexOf(block.source, at + 1)) {
    if (best === -1 || Math.abs(at - block.start) < Math.abs(best - block.start)) best = at;
  }
  return best;
}

/** Puts `next` in place of the block; empty takes the block out, with the blank lines before it. */
function replace(block: Block | undefined, next: string) {
  const value = current();
  const start = block ? locate(block) : -1;
  if (!block || start === -1 || next === block.source) return;
  const end = start + block.source.length;
  if (next) return write(value.slice(0, start) + next + value.slice(end));
  const before = value.slice(0, start).trimEnd();
  write(before ? before + value.slice(end) : value.slice(end).trimStart());
}

/** A new block after the block `index`; -1 is an empty post. */
function insertAfter(index: number, next: string) {
  const value = current();
  const previous = blocks.value[index];
  if (!next) return;
  if (!previous) return write(value.trim() ? `${next}\n\n${value}` : `${next}\n`);
  const start = locate(previous);
  if (start === -1) return;
  const end = start + previous.source.length;
  write(`${value.slice(0, end)}\n\n${next}${value.slice(end)}`);
}

/** Waits for the new text to be read and drawn. */
async function settle() {
  await nextTick();
  await ready;
  await nextTick();
}

// ─── Focus ───────────────────────────────────────────────────────────────────
// The block that had the focus, as it was then; elements already handled (Enter, Backspace, "/") do not save on leaving
let focused: { el: HTMLElement; block?: Block } | undefined;
const handled = new WeakSet<HTMLElement>();
const editing = shallowRef<Block>();
const markdown = ref("");
const draft = ref<number>();

/** The caret at the start or at the end, everything selected, or the Markdown open with `field` selected. */
async function focusBlock(index: number, where: "start" | "end" | "all" | "markdown", field?: [number, number]) {
  await settle();
  const block = blocks.value[index];
  if (!block) return;
  if (where === "markdown" || (block.html === undefined && where === "all" && field)) return open(block, field);
  const el = host.value?.querySelector<HTMLElement>(`[data-index="${index}"]`);
  if (!el?.isContentEditable) return;
  el.focus();
  const range = document.createRange();
  range.selectNodeContents(el);
  if (where !== "all") range.collapse(where === "start");
  getSelection()?.removeAllRanges();
  getSelection()?.addRange(range);
}

async function open(block: Block, field?: [number, number]) {
  // A block that was being edited saves first, and the click came from the drawing of before
  await settle();
  const start = locate(block);
  const fresh = blocks.value.find((item) => item.start === start);
  if (!fresh) return;
  editing.value = fresh;
  markdown.value = fresh.source;
  await nextTick();
  const area = host.value?.querySelector("textarea");
  area?.focus();
  if (field) area?.setSelectionRange(...field);
}

function close() {
  const block = editing.value;
  editing.value = undefined;
  replace(block, markdown.value.replace(/^\n+|\s+$/g, ""));
}

async function openDraft(index: number) {
  await settle();
  draft.value = index;
  await nextTick();
  host.value?.querySelector<HTMLElement>("[data-draft]")?.focus();
}

function enter(event: FocusEvent, block?: Block) {
  const el = event.currentTarget as HTMLElement;
  handled.delete(el);
  focused = { el, block };
}

function leave(event: FocusEvent) {
  const el = event.currentTarget as HTMLElement;
  if (slash.value?.el === el) slash.value = undefined;
  if (handled.has(el) || focused?.el !== el) return;
  const { block } = focused;
  focused = undefined;
  const next = (toMarkdown(fromDom(el)) ?? "").trim();
  if (block) return replace(block, next);
  const at = draft.value;
  draft.value = undefined;
  if (at !== undefined) insertAfter(at, next);
}

// ─── Keys ────────────────────────────────────────────────────────────────────
/** What comes before and after the caret, in Markdown; the part after leaves the element. */
function split(el: HTMLElement) {
  const range = getSelection()!.getRangeAt(0);
  range.deleteContents();
  const tail = document.createRange();
  tail.setStart(range.startContainer, range.startOffset);
  tail.setEnd(el, el.childNodes.length);
  const after = tail.extractContents();
  const rest = after.textContent?.trim() ? toMarkdown({ type: "element", tag: "p", children: fromDom(after).children })! : "";
  return { head: toMarkdown(fromDom(el)) ?? "", rest };
}

/** Is the caret (or the start of the selection) before any text of the element? */
function atStart(el: HTMLElement) {
  const before = document.createRange();
  const range = getSelection()!.getRangeAt(0);
  before.setStart(el, 0);
  before.setEnd(range.startContainer, range.startOffset);
  return !before.toString().trim();
}

function onKey(index: number | undefined, event: KeyboardEvent) {
  const el = event.currentTarget as HTMLElement;
  if (event.isComposing) return;
  if (slash.value && options.value.length) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step) menu.value?.move(step);
    else if (event.key === "Enter" || event.key === "Tab") menu.value?.choose();
    else if (event.key === "Escape") {
      dismissed = el;
      slash.value = undefined;
    } else return;
    return event.preventDefault();
  }
  if (event.key === "Escape") {
    event.preventDefault();
    return el.blur();
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    const url = window.prompt(t("editor.visual-link"));
    if (url) document.execCommand("createLink", false, url);
    return;
  }
  const block = index === undefined ? undefined : focused?.block;
  if (event.key === "Backspace" && !el.textContent) {
    event.preventDefault();
    handled.add(el);
    if (!block) {
      const at = draft.value ?? -1;
      draft.value = undefined;
      return focusBlock(at, "end");
    }
    replace(block, "");
    return focusBlock(index! - 1, "end");
  }
  if (event.key !== "Enter" || event.shiftKey || !getSelection()?.rangeCount) return;
  if (/^(UL|OL|BLOCKQUOTE)$/.test(el.tagName)) {
    // A new item is the browser's; Enter on an empty one leaves the list
    let line = getSelection()!.anchorNode;
    while (line && line.parentNode !== el) line = line.parentNode;
    if (!line || line.nodeType !== 1 || line.textContent?.trim()) return;
    event.preventDefault();
    (line as Element).remove();
    handled.add(el);
    const next = (toMarkdown(fromDom(el)) ?? "").trim();
    replace(block, next);
    return openDraft(next ? index! : index! - 1);
  }
  event.preventDefault();
  // At the start there is nothing to split: Markdown has no empty paragraph
  if (atStart(el)) return;
  const { head, rest } = split(el);
  const parts = [head.trim(), rest.trim()].filter(Boolean);
  handled.add(el);
  if (!block) {
    const at = draft.value!;
    draft.value = undefined;
    insertAfter(at, parts.join("\n\n"));
    return rest.trim() ? focusBlock(at + parts.length, "start") : openDraft(at + 1);
  }
  replace(block, parts.join("\n\n"));
  return rest.trim() ? focusBlock(index! + parts.length - 1, "start") : openDraft(index!);
}

// Pasting one line is text; several lines are Markdown, as in the editor of code
function onPaste(index: number | undefined, event: ClipboardEvent) {
  event.preventDefault();
  const el = event.currentTarget as HTMLElement;
  const pasted = (event.clipboardData?.getData("text/plain") ?? "").replace(/\r\n?/g, "\n");
  if (!pasted.includes("\n") || !/^(P|H[1-6])$/.test(el.tagName) || !getSelection()?.rangeCount) {
    return void document.execCommand("insertText", false, pasted.replace(/\s*\n\s*/g, " "));
  }
  const { head, rest } = split(el);
  const next = `${head}${pasted}${rest}`.trim();
  handled.add(el);
  if (index !== undefined) return replace(focused?.block, next);
  const at = draft.value!;
  draft.value = undefined;
  insertAfter(at, next);
}

// ─── Menu "/" ────────────────────────────────────────────────────────────────
// A paragraph with only the bar and what comes after it. Esc closes it until the paragraph changes.
const slash = ref<{ el: HTMLElement; index?: number; query: string; at: { left: number; top: number; bottom: number } }>();
const options = computed(() => (slash.value ? searchSnippets(slash.value.query, t) : []));
const menu = ref<{ move: (step: number) => void; choose: () => void; id: string; activeId?: string }>();
let dismissed: HTMLElement | undefined;
/** The list belongs to the paragraph where "/" was typed: screen readers follow the option it is on. */
const menuFor = (index: number | undefined) =>
  slash.value && slash.value.index === index && options.value.length
    ? { "aria-expanded": "true", "aria-autocomplete": "list", "aria-controls": menu.value?.id, "aria-activedescendant": menu.value?.activeId }
    : {};

function onInput(index: number | undefined, event: Event) {
  const el = event.currentTarget as HTMLElement;
  const match = el.tagName === "P" ? /^\/([\p{L}\d-]*)$/u.exec(el.textContent ?? "") : null;
  if (!match || dismissed === el) {
    if (!match) dismissed = undefined;
    return void (slash.value = undefined);
  }
  const box = el.getBoundingClientRect();
  slash.value = { el, index, query: match[1]!, at: { left: box.left, top: box.top, bottom: box.bottom } };
}

// A block with more than one field (link, button, CTA) or inline opens in Markdown to fill in; the rest is selected
function insertElement(item: Snippet) {
  const state = slash.value;
  slash.value = undefined;
  if (!state) return;
  handled.add(state.el);
  const { text: next, field } = expandSnippet(item.body);
  const where = item.inline || item.body.includes("${2") ? "markdown" : "all";
  if (state.index !== undefined) {
    replace(focused?.block, next);
    return focusBlock(state.index, where, field);
  }
  const at = draft.value!;
  draft.value = undefined;
  insertAfter(at, next);
  return focusBlock(at + 1, where, field);
}
</script>

<template>
  <div ref="host" class="visual overflow-y-auto p-6 border border-base-100 rounded" @dragover.prevent @drop.prevent>
    <div class="prose-content mx-auto max-w-[46rem]">
      <template v-for="(block, index) in blocks" :key="`${block.start}:${block.source}`">
        <textarea
          v-if="editing === block"
          v-model="markdown"
          :rows="markdown.split('\n').length + 1"
          spellcheck="false"
          :aria-label="t('editor.visual-markdown')"
          class="markdown"
          @blur="close"
          @keydown.esc.prevent="($event.target as HTMLElement).blur()"
        />
        <component
          :is="block.node!.tag"
          v-else-if="block.html !== undefined"
          :data-index="index"
          :start="block.node!.props?.start"
          contenteditable="true"
          class="rich"
          v-bind="menuFor(index)"
          v-html="block.html"
          @focusin="enter($event, block)"
          @focusout="leave"
          @keydown="onKey(index, $event)"
          @input="onInput(index, $event)"
          @paste="onPaste(index, $event)"
        />
        <div v-else class="block" @click.capture.prevent.stop="open(block)">
          <ContentRenderer v-if="block.node" :value="values[index]" />
          <template v-else-if="index === 0 && front && title">
            <h1 class="title">{{ title }}</h1>
            <p class="mt-2 text-sm text-muted">{{ t("editor.visual-frontmatter") }}</p>
          </template>
          <pre v-else class="raw">{{ block.source }}</pre>
          <button type="button" class="edit" :aria-label="t('editor.visual-edit')" :title="t('editor.visual-edit')">
            <Icon name="tabler:markdown" size="18" />
          </button>
        </div>
        <p
          v-if="draft === index"
          data-draft
          contenteditable="true"
          class="rich"
          :data-placeholder="t('editor.visual-placeholder')"
          v-bind="menuFor(undefined)"
          @focusin="enter($event)"
          @focusout="leave"
          @keydown="onKey(undefined, $event)"
          @input="onInput(undefined, $event)"
          @paste="onPaste(undefined, $event)"
        />
      </template>
      <p
        v-if="draft === -1"
        data-draft
        contenteditable="true"
        class="rich"
        :data-placeholder="t('editor.visual-placeholder')"
        v-bind="menuFor(undefined)"
        @focusin="enter($event)"
        @focusout="leave"
        @keydown="onKey(undefined, $event)"
        @input="onInput(undefined, $event)"
        @paste="onPaste(undefined, $event)"
      />
      <ContentRenderer v-if="extra.length" :value="extraValue" />
      <button type="button" class="add" @click="openDraft(blocks.length - 1)">
        <Icon name="tabler:plus" size="18" />
        {{ t("editor.visual-add") }}
      </button>
    </div>
    <EditorSlashMenu v-if="slash && options.length" ref="menu" :items="options" :at="slash.at" @pick="insertElement" />
  </div>
</template>

<style lang="scss" scoped>
.rich {
  border-radius: 0.25rem;
  outline: none;
  transition: background-color 0.15s;

  &:hover,
  &:focus {
    background: var(--base-200);
    box-shadow: 0 0 0 0.375rem var(--base-200);
  }
}

[data-draft]:empty::before {
  content: attr(data-placeholder);
  color: var(--muted);
  pointer-events: none;
}

.block {
  position: relative;
  border-radius: 0.25rem;
  cursor: pointer;

  &:hover,
  &:focus-within {
    outline: 1px dashed var(--muted);
    outline-offset: 0.375rem;
  }
}

.edit {
  position: absolute;
  top: 0;
  right: 0;
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.25rem;
  background: var(--base-300);
  border: 1px solid var(--base-100);
  opacity: 0;
  transition: opacity 0.15s;

  .block:hover &,
  &:focus-visible {
    opacity: 1;
  }
}

.raw,
.markdown {
  font-family: "JetBrains Mono", ui-monospace, Menlo, monospace;
  font-size: 0.875rem;
  line-height: 1.5rem;
  white-space: pre-wrap;
}

.raw {
  padding: 0.75rem 1rem;
  background: var(--base-200);
  color: var(--muted);
  border-radius: 0.25rem;
}

.markdown {
  display: block;
  width: 100%;
  margin-block: 1.25rem;
  padding: 0.75rem 1rem;
  background: var(--base-200);
  border: 1px solid var(--primary-500);
  border-radius: 0.25rem;
  resize: vertical;
}

.add {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 2rem;
  padding: 0.5rem 0;
  font-size: 0.875rem;
  color: var(--muted);

  &:hover {
    color: var(--ink);
  }
}
</style>
