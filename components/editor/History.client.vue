<script setup lang="ts">
// Versions of the draft saved in this browser: pick one, see what changed against now, and bring it back.
// Bringing it back is an edit, so Ctrl+Z in the editor undoes it.
import type { editor as MonacoEditor } from "monaco-editor";

export interface Version { at: number; text: string }
const props = defineProps<{ versions: Version[]; current: string }>();
const emit = defineEmits<{ restore: [text: string] }>();
const { t, locale } = useI18n();

const dialog = ref<HTMLDialogElement>();
const box = ref<HTMLElement>();
const picked = ref(0);
let diff: MonacoEditor.IStandaloneDiffEditor | undefined;

const list = computed(() => [...props.versions].reverse());
const chosen = computed(() => list.value[picked.value]);
const stats = ref({ added: 0, removed: 0 });

const when = (at: number) => {
  const date = new Date(at);
  const today = new Date().toDateString() === date.toDateString();
  const time = date.toLocaleTimeString(locale.value, { hour: "2-digit", minute: "2-digit" });
  return today ? `${t("editor.history-today")}, ${time}` : `${date.toLocaleDateString(locale.value, { day: "numeric", month: "short" })}, ${time}`;
};

async function show() {
  picked.value = 0;
  dialog.value?.showModal();
  const monaco = await loadMonaco();
  if (!box.value || diff) return update();
  diff = monaco.editor.createDiffEditor(box.value, {
    theme: "paper",
    readOnly: true,
    originalEditable: false,
    automaticLayout: true,
    renderSideBySide: true,
    useInlineViewWhenSpaceIsLimited: true,
    wordWrap: "on",
    diffWordWrap: "on",
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    fontFamily: '"JetBrains Mono", ui-monospace, Menlo, monospace',
    fontSize: 13,
    lineHeight: 22,
    unicodeHighlight: { ambiguousCharacters: false, invisibleCharacters: false },
  });
  diff.onDidUpdateDiff(() => {
    const changes = diff!.getLineChanges() ?? [];
    const count = (start: number, end: number) => (end >= start && end > 0 ? end - start + 1 : 0);
    stats.value = {
      added: changes.reduce((s, c) => s + count(c.modifiedStartLineNumber, c.modifiedEndLineNumber), 0),
      removed: changes.reduce((s, c) => s + count(c.originalStartLineNumber, c.originalEndLineNumber), 0),
    };
  });
  update();
}

async function update() {
  if (!diff || !chosen.value) return;
  const monaco = await loadMonaco();
  const old = diff.getModel();
  diff.setModel({ original: monaco.editor.createModel(chosen.value.text, "markdown"), modified: monaco.editor.createModel(props.current, "markdown") });
  old?.original.dispose();
  old?.modified.dispose();
}
watch(picked, update);

function restore() {
  if (!chosen.value) return;
  emit("restore", chosen.value.text);
  dialog.value?.close();
}

onBeforeUnmount(() => {
  const model = diff?.getModel();
  diff?.dispose();
  model?.original.dispose();
  model?.modified.dispose();
});
defineExpose({ show });
</script>

<template>
  <dialog ref="dialog" class="history" :aria-label="$t('editor.history')" @click.self="dialog?.close()">
    <div class="flex items-center justify-between gap-4">
      <h2 class="text-xl font-medium">{{ $t("editor.history") }}</h2>
      <button type="button" class="action" @click="dialog?.close()">
        <Icon name="tabler:x" size="18" />
        {{ $t("blog.close") }}
      </button>
    </div>
    <p class="text-sm mt-1">{{ $t("editor.history-hint") }}</p>

    <div v-if="list.length" class="history-body">
      <ol class="history-list" :aria-label="$t('editor.history-versions')">
        <li v-for="(version, i) in list" :key="version.at">
          <button
            type="button"
            class="w-full px-3 py-2 text-left rounded border transition-colors"
            :class="i === picked ? 'border-ink bg-base-200' : 'border-transparent hover:bg-base-200'"
            :aria-current="i === picked ? 'true' : undefined"
            @click="picked = i"
          >
            <span class="block text-sm font-medium">{{ when(version.at) }}</span>
            <span class="block text-xs truncate text-muted">{{ version.text.match(/^title:\s*"?(.*?)"?\s*$/m)?.[1] || $t("editor.history-untitled") }}</span>
          </button>
        </li>
      </ol>
      <div class="flex flex-col min-w-0 gap-3">
        <div class="flex flex-wrap items-center justify-between gap-3 text-sm">
          <span>
            {{ $t("editor.history-compare", { when: chosen ? when(chosen.at) : "" }) }}
            <strong class="text-[#2e7d32]">+{{ stats.added }}</strong>
            <strong class="ml-1 text-error-500">−{{ stats.removed }}</strong>
          </span>
          <button type="button" class="btn-primary !h-11" @click="restore">
            {{ $t("editor.history-restore") }}
          </button>
        </div>
        <div ref="box" class="flex-1 min-h-0 rounded overflow-hidden border border-base-100" />
      </div>
    </div>
    <p v-else class="mt-6">{{ $t("editor.history-empty") }}</p>
  </dialog>
</template>

<style lang="scss" scoped>
.history {
  width: min(100vw - 3rem, 1400px);
  height: min(100vh - 3rem, 900px);
  max-width: none;
  max-height: none;
  padding: 1.5rem;
  color: var(--text-color);
  background: var(--base-300);
  border: 1px solid var(--ink);
  border-radius: 0.375rem;

  &[open] {
    display: flex;
    flex-direction: column;
  }

  &::backdrop {
    background: rgb(23 27 56 / 45%);
  }
}

.history-body {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 16rem 1fr;
  gap: 1rem;
  margin-top: 1rem;
}

.history-list {
  display: grid;
  align-content: start;
  gap: 0.25rem;
  overflow-y: auto;
}
</style>
