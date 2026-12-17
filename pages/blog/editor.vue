<script lang="ts" setup>
import type { MDCParserResult } from "@nuxtjs/mdc";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/vue";
import sample from "~/config/editor-sample.md?raw";
import type { Version } from "~/components/editor/History.client.vue";
import aiBase from "~/config/ai-instructions/base.md?raw";
import firstPerson from "~/config/ai-instructions/voices/first-person.md?raw";
import story from "~/config/ai-instructions/voices/story.md?raw";
import descriptive from "~/config/ai-instructions/voices/descriptive.md?raw";
import publicReport from "~/config/ai-instructions/voices/public-report.md?raw";
import tutorial from "~/config/ai-instructions/voices/tutorial.md?raw";

// Shared format rules + one voice section each
const voices = [
  { id: "first-person", text: firstPerson },
  { id: "story", text: story },
  { id: "descriptive", text: descriptive },
  { id: "public-report", text: publicReport },
  { id: "tutorial", text: tutorial },
] as const;

const { t, locale } = useI18n();
useHead({ title: () => `${t("editor.title")} · Ícaro Rocha` });

// The draft lives only in this browser; storage can be blocked, so every access is guarded
const STORAGE_KEY = "imrocha:editor-draft";
const readDraft = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};
// The untouched sample is not a draft: whoever did not write anything gets the new one when it changes
const saveDraft = (value: string) => {
  try {
    if (value === sample) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, value);
  } catch {}
};

const source = ref(readDraft() ?? sample);

// Versions: one every few minutes of writing, and one before the text is replaced (sample or old version)
const HISTORY_KEY = "imrocha:editor-history";
const HISTORY_MAX = 40;
const HISTORY_EVERY = 3 * 60_000;
const readHistory = (): Version[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((v) => typeof v?.at === "number" && typeof v?.text === "string") : [];
  } catch {
    return [];
  }
};
const versions = ref<Version[]>(readHistory());
const keep = (text: string, force = false) => {
  const last = versions.value.at(-1);
  if (!text.trim() || text === sample || last?.text === text) return;
  if (!force && last && Date.now() - last.at < HISTORY_EVERY) return;
  const next = [...versions.value, { at: Date.now(), text }];
  // When the browser is out of room, drop the oldest until it fits
  while (next.length) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next.slice(-HISTORY_MAX)));
      break;
    } catch {
      next.shift();
      if (!next.length) return;
    }
  }
  versions.value = next.slice(-HISTORY_MAX);
};
const history = ref<{ show: () => void }>();
const code = ref<{ run: (action: "undo" | "redo") => void; focus: () => void }>();
// Ctrl+Z right after goes back to the text of before: the focus goes to the editor once the dialog lets it go
const restoreVersion = (text: string) => {
  keep(source.value, true);
  source.value = text;
  setTimeout(() => code.value?.focus(), 50);
};
const parsed = shallowRef<MDCParserResult | null>(null);
const parseError = ref(false);

// Full screen: only the bar, the editor and the preview. Esc inside the editor belongs to it (it closes the search).
const full = ref(false);
useHead({ htmlAttrs: { class: () => (full.value ? "editor-full" : "") } });
onKeyStroke("Escape", (event) => {
  if (event.defaultPrevented || (event.target as HTMLElement)?.closest?.(".monaco-editor, [role=menu]")) return;
  full.value = false;
});

// Markdown alone, Markdown and preview side by side, the visual editor (formatted text, edited in place) or the
// preview alone. The editor of code stays alive behind the others: its undo and redo still work.
const MODES = [
  { id: "markdown", icon: "tabler:markdown" },
  { id: "split", icon: "tabler:layout-columns" },
  { id: "visual", icon: "tabler:typography" },
  { id: "read", icon: "tabler:eye" },
] as const;
type Mode = (typeof MODES)[number]["id"];
const mode = useLocalStorage<Mode>("imrocha:editor-mode", "split");
if (!MODES.some(({ id }) => id === mode.value)) mode.value = "split";

// The bar in the middle: how much of the width is the editor. CSS keeps the minimum of each side.
const MIN = 25;
const MAX = 75;
const split = useLocalStorage("imrocha:editor-split", 50);
const panes = ref<HTMLElement>();
const dragging = ref(false);
const setSplit = (value: number) => {
  split.value = Math.round(Math.min(MAX, Math.max(MIN, Number.isFinite(value) ? value : 50)));
};
setSplit(split.value);
const startDrag = (event: PointerEvent) => {
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  dragging.value = true;
};
const drag = (event: PointerEvent) => {
  if (!dragging.value || !panes.value) return;
  const { left, width } = panes.value.getBoundingClientRect();
  setSplit(((event.clientX - left) / width) * 100);
};

// Same parser and components as the published posts, so the preview matches the blog
let run = 0;
watchDebounced(
  source,
  async (markdown) => {
    const id = ++run;
    saveDraft(markdown);
    keep(markdown);
    try {
      const { parseMarkdown } = await import("@nuxtjs/mdc/runtime");
      const result = await parseMarkdown(markdown);
      if (id !== run) return; // a newer edit already started parsing
      parsed.value = result;
      parseError.value = false;
    } catch {
      if (id === run) parseError.value = true; // keep the last good preview
    }
  },
  { debounce: 200, immediate: true },
);

const date = computed(() => {
  const value = parsed.value?.data?.date;
  if (!value) return "";
  const parsedDate = new Date(`${String(value).slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(parsedDate.getTime())
    ? ""
    : parsedDate.toLocaleDateString(locale.value, {
        timeZone: "UTC",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
});
const tags = computed(() =>
  Array.isArray(parsed.value?.data?.tags) ? (parsed.value.data.tags as string[]) : [],
);

// shortcut: counts fence lines only, a 4-backtick block that shows ``` inside would trip it
const unclosedFence = computed(
  () => (source.value.match(/^ {0,3}(`{3,}|~{3,})/gm)?.length ?? 0) % 2 === 1,
);

const markdownClipboard = useClipboard({ copiedDuring: 2000, legacy: true });
const aiClipboard = useClipboard({ copiedDuring: 2000, legacy: true });
const copyInstructions = (voice: (typeof voices)[number]) =>
  aiClipboard.copy(aiBase.replace("{{VOZ}}", voice.text.trim()));

const resetToSample = () => {
  if (source.value === sample || window.confirm(t("editor.reset-confirm"))) {
    keep(source.value, true);
    source.value = sample;
  }
};
</script>

<template>
  <!-- Wider than the rest of the site: breaks out of the layout padding -->
  <section class="editor" :class="{ full }">
    <div class="print:hidden">
      <div :class="full ? 'sr-only' : ''" :inert="full">
        <nuxt-link
          to="/blog"
          class="link inline-flex items-center gap-1 py-2.5"
        >
          <Icon name="tabler:arrow-left" size="16" />
          {{ $t("blog.back") }}
        </nuxt-link>
        <h1 class="title mt-4 mb-3">{{ $t("editor.title") }}</h1>
        <p>{{ $t("editor.description") }}</p>
      </div>

      <div class="max-lg:hidden flex flex-wrap gap-2" :class="full ? '' : 'mt-4'">
        <button
          type="button"
          class="action"
          @click="markdownClipboard.copy(source)"
        >
          <Icon
            :name="markdownClipboard.copied.value ? 'tabler:check' : 'tabler:markdown'"
            size="18"
          />
          {{
            $t(
              markdownClipboard.copied.value
                ? "blog.copied-markdown"
                : "blog.copy-markdown",
            )
          }}
        </button>
        <Menu as="div" class="relative">
          <MenuButton class="action">
            <Icon
              :name="aiClipboard.copied.value ? 'tabler:check' : 'tabler:sparkles'"
              size="18"
            />
            {{ $t(aiClipboard.copied.value ? "editor.copied-ai" : "editor.copy-ai") }}
            <Icon name="tabler:chevron-down" size="16" />
          </MenuButton>
          <MenuItems
            class="absolute z-40 mt-2 w-80 max-w-[calc(100vw-4rem)] p-2 bg-base-300 border border-ink rounded focus:outline-none left-0"
          >
            <p class="px-3 pt-1 pb-2 text-xs">{{ $t("editor.voice-hint") }}</p>
            <MenuItem v-for="voice in voices" :key="voice.id" v-slot="{ active }">
              <button
                type="button"
                class="w-full px-3 py-2 text-left rounded transition-colors"
                :class="active ? 'bg-base-200' : ''"
                @click="copyInstructions(voice)"
              >
                <span class="block text-sm font-semibold">
                  {{ $t(`editor.voices.${voice.id}.name`) }}
                </span>
                <span class="block text-xs mt-0.5">
                  {{ $t(`editor.voices.${voice.id}.hint`) }}
                </span>
              </button>
            </MenuItem>
          </MenuItems>
        </Menu>
        <button
          type="button"
          class="action"
          @click="exportPdf(parsed?.data?.title ? String(parsed.data.title) : undefined)"
        >
          <Icon name="tabler:file-type-pdf" size="18" />
          {{ $t("blog.export-pdf") }}
        </button>
        <button type="button" class="action" @click="history?.show()">
          <Icon name="tabler:history" size="18" />
          {{ $t("editor.history") }}
        </button>
        <button type="button" class="action" @click="resetToSample">
          <Icon name="tabler:restore" size="18" />
          {{ $t("editor.reset") }}
        </button>
      </div>
    </div>

    <!-- The bar of the work area: how to see the text, what to do in this mode, undo and full screen -->
    <div class="workbar max-lg:hidden print:hidden" :class="full ? '' : 'mt-8'">
      <div role="group" :aria-label="$t('editor.mode')" class="modes">
        <button
          v-for="item in MODES"
          :key="item.id"
          type="button"
          :aria-pressed="mode === item.id"
          :title="$t(`editor.modes.${item.id}.hint`)"
          @click="mode = item.id"
        >
          <Icon :name="item.icon" size="18" />
          {{ $t(`editor.modes.${item.id}.name`) }}
        </button>
      </div>
      <p class="flex items-center gap-2 min-w-0 text-sm leading-snug text-muted">
        <Icon name="tabler:info-circle" size="16" class="shrink-0" />
        {{ $t(`editor.modes.${mode}.tip`) }}
      </p>
      <div class="flex gap-2 ml-auto">
        <button
          type="button"
          class="tool"
          :aria-label="$t('editor.undo')"
          :title="`${$t('editor.undo')} (${$t('editor.undo-keys')})`"
          @click="code?.run('undo')"
        >
          <Icon name="tabler:arrow-back-up" size="20" />
        </button>
        <button
          type="button"
          class="tool"
          :aria-label="$t('editor.redo')"
          :title="`${$t('editor.redo')} (${$t('editor.redo-keys')})`"
          @click="code?.run('redo')"
        >
          <Icon name="tabler:arrow-forward-up" size="20" />
        </button>
        <button
          type="button"
          class="tool"
          :aria-label="$t(full ? 'editor.exit-full' : 'editor.full')"
          :title="$t(full ? 'editor.exit-full' : 'editor.full')"
          :aria-pressed="full"
          @click="full = !full"
        >
          <Icon :name="full ? 'tabler:minimize' : 'tabler:maximize'" size="20" />
        </button>
      </div>
    </div>

    <p class="lg:hidden print:hidden flex items-start gap-3 mt-6 p-5 bg-base-200 rounded">
      <Icon name="tabler:device-desktop" size="24" class="shrink-0 mt-0.5" />
      {{ $t("editor.desktop-only") }}
    </p>

    <div
      ref="panes"
      class="editor-panes"
      :class="{ dragging, solo: mode !== 'split' }"
      :style="{ '--split': `${split}%` }"
    >
      <!-- A class and not v-show: the wrapper of a .client component does not pass the directive on -->
      <EditorCode
        ref="code"
        v-model="source"
        :class="mode === 'markdown' || mode === 'split' ? 'print:hidden' : 'hidden'"
        :label="$t('editor.write')"
        :placeholder="$t('editor.placeholder')"
      />

      <div
        v-show="mode === 'split'"
        class="editor-bar print:hidden"
        role="separator"
        tabindex="0"
        aria-orientation="vertical"
        :aria-label="$t('editor.resize')"
        :title="$t('editor.resize-hint')"
        :aria-valuenow="split"
        :aria-valuemin="MIN"
        :aria-valuemax="MAX"
        @pointerdown.prevent="startDrag"
        @pointermove="drag"
        @pointerup="dragging = false"
        @pointercancel="dragging = false"
        @dblclick="setSplit(50)"
        @keydown.left.prevent="setSplit(split - 2)"
        @keydown.right.prevent="setSplit(split + 2)"
        @keydown.home.prevent="setSplit(MIN)"
        @keydown.end.prevent="setSplit(MAX)"
      />

      <div
        v-show="mode === 'split' || mode === 'read'"
        class="editor-preview relative min-w-0 overflow-y-auto p-6 border border-base-100 rounded"
        :class="{ reading: mode === 'read' }"
        aria-live="polite"
      >
        <p
          v-if="parseError"
          class="mb-4 px-3 py-2 text-sm rounded border border-warning-500 text-warning-400 print:hidden"
        >
          {{ $t("editor.parse-error") }}
        </p>
        <p
          v-if="unclosedFence"
          class="mb-4 px-3 py-2 text-sm rounded border border-warning-500 text-warning-400 print:hidden"
        >
          {{ $t("editor.unclosed-fence") }}
        </p>

        <h1
          v-if="parsed?.data?.title"
          class="title"
        >
          {{ parsed.data.title }}
        </h1>
        <div
          v-if="date || tags.length"
          class="flex flex-wrap items-center gap-x-3 gap-y-2 mt-4 text-sm"
        >
          <time v-if="date">{{ date }}</time>
          <span
            v-for="tag in tags"
            :key="tag"
            class="text-muted"
          >
            #{{ tag }}
          </span>
        </div>

        <img
          v-if="parsed?.data?.image"
          :src="String(parsed.data.image)"
          :alt="String(parsed.data.imageAlt ?? '')"
          class="w-full h-auto aspect-[1200/630] object-cover mt-8 rounded border border-base-100"
        />
        <!-- Same renderer as the posts, so ::alert and the custom Prose components resolve -->
        <ContentRenderer
          v-if="parsed"
          :value="{ ...parsed.data, body: parsed.body }"
          class="prose-content"
          :class="parsed.data?.title ? 'mt-10' : ''"
        />
        <p v-if="!source.trim()" class="text-sm">{{ $t("editor.empty") }}</p>
      </div>
      <EditorVisual v-if="mode === 'visual'" v-model="source" class="min-w-0 print:hidden" />
    </div>
    <EditorHistory ref="history" :versions="versions" :current="source" @restore="restoreVersion" />
  </section>
</template>

<style lang="scss" scoped>
// Wider than the rest of the site: goes over the padding of the layout, without a transform (the menus of the editor
// and the full screen are position: fixed)
.editor {
  --wide: min(100vw - 2 * var(--gut), 1600px);
  width: var(--wide);
  margin-inline: calc((100% - var(--wide)) / 2);
  padding-block: 2.5rem;
}

.editor-panes {
  display: none;
  grid-template-columns: minmax(20rem, calc(var(--split) - 0.75rem)) 1.5rem minmax(26rem, 1fr);
  height: max(30rem, 100vh - 21rem);
  margin-top: 0.75rem;

  @media (min-width: 1024px) {
    display: grid;
  }

  &.dragging {
    cursor: col-resize;
    user-select: none;
  }

  &.solo {
    grid-template-columns: minmax(0, 1fr);
  }
}

// Alone, the preview has the width of a post
.reading > * {
  max-width: 46rem;
  margin-inline: auto;
}

.workbar {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

// Segmented: the mode in use is a sheet of paper on the darker strip
.modes {
  @apply inline-flex shrink-0 gap-1 p-1 rounded bg-base-200;

  button {
    @apply inline-flex items-center gap-2 h-9 px-3 rounded text-sm font-medium text-muted transition-colors;

    &:hover {
      @apply text-ink;
    }

    &[aria-pressed="true"] {
      @apply bg-base-300 text-ink;
      box-shadow: 0 0 0 1px var(--base-100);
    }
  }
}

.tool {
  @apply grid place-items-center size-11 border border-base-100 rounded transition-colors hover:border-ink;
}

.editor-bar {
  position: relative;
  cursor: col-resize;
  touch-action: none;

  &::after {
    content: "";
    position: absolute;
    inset-block: 0;
    left: calc(50% - 1px);
    width: 2px;
    border-radius: 1px;
    background: var(--base-100);
    transition: background-color 0.15s;
  }

  &:hover::after,
  .dragging > &::after {
    background: var(--primary-500);
  }
}

@media screen and (min-width: 1024px) {
  .editor.full {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    width: auto;
    margin: 0;
    padding: 0.75rem;
    background: var(--base-300);

    .editor-panes {
      flex: 1;
      min-height: 0;
      height: auto;
      margin: 0;
    }
  }
}
</style>
