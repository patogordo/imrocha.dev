<script setup lang="ts">
// The editor of VS Code (Monaco) with only Markdown: multiple cursors, find and replace, folding, command palette (F1).
// It is big, so it loads on its own after the page; until then, or if it fails, a plain textarea takes its place.
import type { editor as MonacoEditor } from "monaco-editor";
import { searchSnippets, type Snippet } from "~/components/editor/SlashMenu.vue";

const model = defineModel<string>({ required: true });
const props = defineProps<{ label: string; placeholder?: string }>();
const { t } = useI18n();

// Menu "/": the bar alone at the end of a line, outside code blocks. Esc closes it until the cursor leaves that line.
const slash = ref<{ line: number; column: number; query: string; at: { left: number; top: number; bottom: number } }>();
const options = computed(() => (slash.value ? searchSnippets(slash.value.query, t) : []));
const menu = ref<{ move: (step: number) => void; choose: () => void }>();
let dismissed = "";

const box = ref<HTMLElement>();
const ready = ref(false);
let editor: MonacoEditor.IStandaloneCodeEditor | undefined;
let gone = false;

onMounted(async () => {
  // Phones are told to open it on a computer: do not download it there
  if (!window.matchMedia("(min-width: 1024px)").matches) {
    const query = window.matchMedia("(min-width: 1024px)");
    query.addEventListener("change", load, { once: true });
    onGone(() => query.removeEventListener("change", load));
    return;
  }
  await load();
});

const cleanups: (() => void)[] = [];
const onGone = (fn: () => void) => cleanups.push(fn);

async function load() {
  try {
    const monaco = await loadMonaco();
    if (gone || !box.value) return;

    editor = monaco.editor.create(box.value, {
      value: model.value,
      language: "markdown",
      theme: "paper",
      ariaLabel: props.label,
      placeholder: props.placeholder,
      automaticLayout: true,
      wordWrap: "on",
      tabSize: 2,
      fontFamily: '"JetBrains Mono", ui-monospace, Menlo, monospace',
      fontSize: 14,
      lineHeight: 24,
      padding: { top: 16, bottom: 16 },
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      smoothScrolling: true,
      lineNumbersMinChars: 3,
      renderLineHighlight: "line",
      overviewRulerLanes: 0,
      // Prose: no suggestions at each word, and accents are not suspicious characters
      quickSuggestions: false,
      wordBasedSuggestions: "off",
      unicodeHighlight: { ambiguousCharacters: false, invisibleCharacters: false },
      fixedOverflowWidgets: true,
    });
    editor.onDidChangeModelContent(() => (model.value = editor!.getValue()));

    // What Markdown editors usually have: bold and italic around what is selected
    const wrap = (mark: string) => () => {
      const text = editor!.getModel()!;
      const edits = editor!.getSelections()!.map((range) => {
        const selected = text.getValueInRange(range);
        const on = selected.length >= mark.length * 2 && selected.startsWith(mark) && selected.endsWith(mark);
        return { range, text: on ? selected.slice(mark.length, -mark.length) : `${mark}${selected}${mark}` };
      });
      editor!.executeEdits("wrap", edits);
    };
    const { CtrlCmd } = monaco.KeyMod;
    editor.addCommand(CtrlCmd | monaco.KeyCode.KeyB, wrap("**"));
    editor.addCommand(CtrlCmd | monaco.KeyCode.KeyI, wrap("*"));
    // The draft saves by itself: this only keeps the browser from saving the page
    editor.addCommand(CtrlCmd | monaco.KeyCode.KeyS, () => {});
    // Redo also with Ctrl+Y on the Mac, as on Windows
    editor.addCommand(CtrlCmd | monaco.KeyCode.KeyY, () => editor!.trigger("keyboard", "redo", null));

    const syncSlash = () => {
      const position = editor!.getPosition();
      const text = editor!.getModel()!;
      const line = position && text.getLineContent(position.lineNumber);
      const match = line != null && editor!.getSelection()!.isEmpty() && editor!.hasTextFocus() ? /^(\s*)\/([\p{L}\d-]*)$/u.exec(line) : null;
      const key = `${position?.lineNumber}:${match?.[1]!.length}`;
      if (key !== dismissed) dismissed = "";
      const before = () => text.getValueInRange({ startLineNumber: 1, startColumn: 1, endLineNumber: position!.lineNumber, endColumn: 1 });
      if (!match || position!.column !== line!.length + 1 || dismissed || inFence(before())) return void (slash.value = undefined);
      const column = match[1]!.length + 1;
      const point = editor!.getScrolledVisiblePosition({ lineNumber: position!.lineNumber, column });
      const box = editor!.getDomNode()!.getBoundingClientRect();
      if (!point) return void (slash.value = undefined);
      const top = box.top + point.top;
      slash.value = { line: position!.lineNumber, column, query: match[2]!, at: { left: box.left + point.left, top, bottom: top + point.height } };
    };
    editor.onDidChangeCursorPosition(syncSlash);
    editor.onDidScrollChange(syncSlash);
    editor.onDidFocusEditorText(syncSlash);
    editor.onDidBlurEditorText(() => (slash.value = undefined));
    // While the menu is open, the arrows, Enter, Tab and Esc are its
    const open = editor.createContextKey("slashMenu", false);
    onGone(watch(() => options.value.length > 0, (value) => open.set(value)));
    const { KeyCode } = monaco;
    editor.addCommand(KeyCode.DownArrow, () => menu.value?.move(1), "slashMenu");
    editor.addCommand(KeyCode.UpArrow, () => menu.value?.move(-1), "slashMenu");
    editor.addCommand(KeyCode.Enter, () => menu.value?.choose(), "slashMenu");
    editor.addCommand(KeyCode.Tab, () => menu.value?.choose(), "slashMenu");
    editor.addCommand(KeyCode.Escape, () => {
      dismissed = `${slash.value?.line}:${(slash.value?.column ?? 1) - 1}`;
      slash.value = undefined;
    }, "slashMenu");

    // The same menu from the right click: a "/" in a line of its own
    editor.addAction({
      id: "imrocha.insert-element",
      label: t("editor.insert-element"),
      contextMenuGroupId: "navigation",
      contextMenuOrder: 0,
      run: (target) => {
        const position = target.getPosition();
        if (!position) return;
        const lineNumber = position.lineNumber;
        const line = target.getModel()!.getLineContent(lineNumber);
        const end = line.length + 1;
        const filled = line.trim() !== "";
        target.executeEdits("element", [
          { range: { startLineNumber: lineNumber, startColumn: filled ? end : 1, endLineNumber: lineNumber, endColumn: end }, text: filled ? "\n\n/" : "/" },
        ]);
        target.setPosition({ lineNumber: filled ? lineNumber + 2 : lineNumber, column: 2 });
        target.focus();
      },
    });

    void document.fonts.load('14px "JetBrains Mono"').then(() => !gone && monaco.editor.remeasureFonts());
    ready.value = true;
  } catch (error) {
    console.error(error); // the textarea stays
  }
}

// Changed from outside (restore sample): as an edit, so Ctrl+Z brings the text back
watch(model, (value) => {
  if (!editor || value === editor.getValue()) return;
  const range = editor.getModel()!.getFullModelRange();
  editor.pushUndoStop();
  editor.executeEdits("outside", [{ range, text: value }]);
  editor.pushUndoStop();
  editor.setScrollTop(0);
});

// Replaces the "/" and what was typed after it; a block gets a blank line before and after
function insertElement(item: Snippet) {
  const state = slash.value;
  if (!editor || !state) return;
  slash.value = undefined;
  const text = editor.getModel()!;
  const blank = (line: number) => line < 1 || line > text.getLineCount() || !text.getLineContent(line).trim();
  const body = item.inline ? item.body : `${blank(state.line - 1) ? "" : "\n"}${item.body}${blank(state.line + 1) ? "" : "\n"}`;
  editor.setSelection({ startLineNumber: state.line, startColumn: state.column, endLineNumber: state.line, endColumn: text.getLineMaxColumn(state.line) });
  editor.focus();
  const snippets = editor.getContribution("snippetController2") as { insert?: (template: string) => void } | null;
  if (snippets?.insert) snippets.insert(body);
  else editor.executeEdits("element", [{ range: editor.getSelection()!, text: expandSnippet(body).text }]);
}

// The undo and redo buttons of the bar
const run = (action: "undo" | "redo") => {
  editor?.focus();
  editor?.trigger("toolbar", action, null);
};
const focus = () => editor?.focus();
defineExpose({ run, focus });

onBeforeUnmount(() => {
  gone = true;
  cleanups.forEach((fn) => fn());
  editor?.getModel()?.dispose();
  editor?.dispose();
});
</script>

<template>
  <div class="relative h-full overflow-hidden rounded bg-base-200">
    <textarea
      v-if="!ready"
      v-model="model"
      spellcheck="false"
      :aria-label="label"
      :placeholder="placeholder"
      class="plain absolute inset-0 w-full h-full p-4 text-sm leading-6 bg-transparent resize-none"
    />
    <div ref="box" class="h-full" :class="ready ? '' : 'invisible'" />
    <EditorSlashMenu v-if="slash && options.length" ref="menu" :items="options" :at="slash.at" @pick="insertElement" />
  </div>
</template>

<style lang="scss" scoped>
.plain,
.plain::placeholder {
  font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}
</style>
