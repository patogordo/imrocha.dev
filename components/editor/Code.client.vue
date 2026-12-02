<script setup lang="ts">
// The editor of VS Code (Monaco) with only Markdown: multiple cursors, find and replace, folding, command palette (F1).
// It is big, so it loads on its own after the page; until then, or if it fails, a plain textarea takes its place.
import type { editor as MonacoEditor } from "monaco-editor";

const model = defineModel<string>({ required: true });
const props = defineProps<{ label: string; placeholder?: string }>();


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
  </div>
</template>

<style lang="scss" scoped>
.plain,
.plain::placeholder {
  font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}
</style>
