<script lang="ts" setup>
import type { MDCParserResult } from "@nuxtjs/mdc";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/vue";
import sample from "~/config/editor-sample.md?raw";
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
const saveDraft = (value: string) => {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {}
};

const source = ref(readDraft() ?? sample);
const parsed = shallowRef<MDCParserResult | null>(null);
const parseError = ref(false);
const tab = ref<"write" | "preview">("write");

// Same parser and components as the published posts, so the preview matches the blog
let run = 0;
watchDebounced(
  source,
  async (markdown) => {
    const id = ++run;
    saveDraft(markdown);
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
    source.value = sample;
  }
};
</script>

<template>
  <!-- Wider than the rest of the site: breaks out of the layout padding -->
  <section
    class="editor relative left-1/2 -translate-x-1/2 w-[calc(100vw-2*var(--gut))] max-w-[1600px] py-10"
  >
    <div class="print:hidden">
      <div>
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

      <div class="flex flex-wrap gap-2 mt-4">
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
        <button type="button" class="action" @click="resetToSample">
          <Icon name="tabler:restore" size="18" />
          {{ $t("editor.reset") }}
        </button>
      </div>
    </div>

    <div class="flex gap-2 mt-6 lg:hidden print:hidden" role="tablist">
      <button
        v-for="name in ['write', 'preview'] as const"
        :key="name"
        type="button"
        role="tab"
        :aria-selected="tab === name"
        class="flex-1 min-h-11 text-sm font-medium rounded border transition-colors"
        :class="
          tab === name
            ? 'border-ink bg-base-200'
            : 'border-base-100'
        "
        @click="tab = name"
      >
        {{ $t(`editor.${name}`) }}
      </button>
    </div>

    <div class="grid lg:grid-cols-2 gap-6 mt-6">
      <label class="print:hidden" :class="tab === 'preview' ? 'max-lg:hidden' : ''">
        <span class="sr-only">{{ $t("editor.write") }}</span>
        <textarea
          v-model="source"
          spellcheck="false"
          :placeholder="$t('editor.placeholder')"
          class="editor-input w-full h-[70vh] lg:h-[calc(100vh-24rem)] p-4 text-sm leading-6 rounded resize-none"
        />
      </label>

      <div
        class="editor-preview relative h-[70vh] lg:h-[calc(100vh-24rem)] overflow-y-auto p-6 border border-base-100 rounded"
        :class="tab === 'write' ? 'max-lg:hidden' : ''"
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

        <!-- Same renderer as the posts, so ::alert and the custom Prose components resolve -->
        <ContentRenderer
          v-if="parsed"
          :value="{ ...parsed.data, body: parsed.body }"
          class="prose-content"
          :class="parsed.data?.title ? 'mt-10' : ''"
        />
        <p v-if="!source.trim()" class="text-sm">{{ $t("editor.empty") }}</p>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.editor-input {
  background: var(--base-200);

  &,
  &::placeholder {
    font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  }
}
</style>
