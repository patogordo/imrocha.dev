<script lang="ts">
// The elements that "/" inserts, in both editors. `body` is a Monaco snippet: ${1:text} is the first field and Tab goes
// to the next. The names come from editor.elements in the locales, and the sample words from editor.words.
export interface Snippet {
  id: string;
  icon: string;
  group: "text" | "blog";
  body: string;
  /** Goes in the line, without blank lines around it. */
  inline?: boolean;
  /** More words that find it, in both languages. */
  keywords: string;
}

type Translate = (key: string) => string;

export function snippets(t: Translate): Snippet[] {
  const w = (key: string) => t(`editor.words.${key}`);
  return [
    { id: "h2", icon: "tabler:h-2", group: "text", body: `## \${1:${w("title")}}`, keywords: "titulo title heading h2" },
    { id: "h3", icon: "tabler:h-3", group: "text", body: `### \${1:${w("subtitle")}}`, keywords: "subtitulo subtitle heading h3" },
    { id: "list", icon: "tabler:list", group: "text", body: `- \${1:${w("item")}}`, keywords: "lista list bullet ul" },
    { id: "numbered", icon: "tabler:list-numbers", group: "text", body: `1. \${1:${w("item")}}`, keywords: "lista numerada numbered ordered ol" },
    { id: "tasks", icon: "tabler:list-check", group: "text", body: `- [ ] \${1:${w("task")}}`, keywords: "tarefas tasks checklist todo" },
    { id: "quote", icon: "tabler:blockquote", group: "text", body: `> \${1:${w("quote")}}`, keywords: "citacao quote" },
    {
      id: "table",
      icon: "tabler:table",
      group: "text",
      body: `| \${1:${w("column")}} | ${w("column")} |\n| --- | --- |\n| ${w("text")} | ${w("text")} |`,
      keywords: "tabela table",
    },
    { id: "divider", icon: "tabler:separator-horizontal", group: "text", body: "---", keywords: "linha divisoria divider separator hr" },
    { id: "link", icon: "tabler:link", group: "text", body: `[\${1:${w("text")}}](\${2:https://})`, inline: true, keywords: "link url" },
    { id: "image", icon: "tabler:photo", group: "text", body: `![\${1:${w("alt")}}](\${2:/images/})`, keywords: "imagem image foto picture" },
    {
      id: "info",
      icon: "tabler:info-circle",
      group: "blog",
      body: `::alert{type="info" title="\${1:${w("title")}}"}\n\${2:${w("text")}}\n::`,
      keywords: "callout aviso alert info observacao note",
    },
    {
      id: "success",
      icon: "tabler:bulb",
      group: "blog",
      body: `::alert{type="success" title="\${1:${w("tip")}}"}\n\${2:${w("text")}}\n::`,
      keywords: "callout dica tip tldr success",
    },
    {
      id: "warning",
      icon: "tabler:alert-triangle",
      group: "blog",
      body: `::alert{type="warning" title="\${1:${w("careful")}}"}\n\${2:${w("text")}}\n::`,
      keywords: "callout cuidado warning atencao",
    },
    {
      id: "error",
      icon: "tabler:circle-x",
      group: "blog",
      body: `::alert{type="error" title="\${1:${w("dont")}}"}\n\${2:${w("text")}}\n::`,
      keywords: "callout erro error danger",
    },
    { id: "code", icon: "tabler:code", group: "blog", body: "```${1:ts}\n$0\n```", keywords: "codigo code bloco block" },
    {
      id: "code-group",
      icon: "tabler:files",
      group: "blog",
      body: "::code-group\n```bash [${1:npm}]\n$2\n```\n\n```bash [pnpm]\n\n```\n::",
      keywords: "abas tabs code-group versoes",
    },
    {
      id: "diagram",
      icon: "tabler:sitemap",
      group: "blog",
      body: `\`\`\`mermaid\nflowchart LR\n  A[\${1:${w("start")}}] --> B[${w("end")}]\n\`\`\``,
      keywords: "diagrama diagram mermaid fluxo flowchart",
    },
    {
      id: "grid",
      icon: "tabler:layout-columns",
      group: "blog",
      body: `::grid\n![\${1:${w("alt")}}](/images/)\n\n![${w("alt")}](/images/)\n::`,
      keywords: "imagens lado a lado grid images",
    },
    {
      id: "steps",
      icon: "tabler:stairs",
      group: "blog",
      body: `::steps\n1. \${1:${w("step")}}\n2. ${w("step")}\n::`,
      keywords: "passos steps etapas",
    },
    {
      id: "collapse",
      icon: "tabler:fold-down",
      group: "blog",
      body: `::collapse{title="\${1:${w("title")}}"}\n\${2:${w("text")}}\n::`,
      keywords: "recolhivel collapse details sanfona",
    },
    {
      id: "cta",
      icon: "tabler:speakerphone",
      group: "blog",
      body: `::cta{title="\${1:${w("title")}}" button="\${2:${w("button")}}" to="\${3:/blog}"}\n\${4:${w("text")}}\n::`,
      keywords: "chamada cta call to action",
    },
    { id: "button", icon: "tabler:click", group: "blog", body: `:btn[\${1:${w("button")}}]{to="\${2:/blog}"}`, inline: true, keywords: "botao button btn" },
    { id: "kbd", icon: "tabler:keyboard", group: "blog", body: ":kbd[${1:Ctrl}]", inline: true, keywords: "tecla key atalho shortcut kbd" },
    { id: "mark", icon: "tabler:highlight", group: "blog", body: `:mark[\${1:${w("text")}}]`, inline: true, keywords: "marca-texto destaque highlight mark" },
  ];
}

const normalize = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** The elements whose name or keywords start with what was typed after the bar, without minding accents. */
export function searchSnippets(query: string, t: Translate) {
  const term = normalize(query);
  return snippets(t).filter((item) =>
    normalize(`${t(`editor.elements.${item.id}`)} ${item.id} ${item.keywords}`)
      .split(/[\s-]+/)
      .some((word) => word.startsWith(term)),
  );
}
</script>

<script setup lang="ts">
// The list itself. Focus stays in the editor: it sends the arrows, Enter and Tab here through move and choose.
const props = defineProps<{ items: Snippet[]; at: { left: number; top: number; bottom: number } }>();
const emit = defineEmits<{ pick: [item: Snippet] }>();
const { t } = useI18n();
const id = useId();

const active = ref(0);
watch(
  () => props.items,
  () => (active.value = 0),
);
const groups = computed(() =>
  (["text", "blog"] as const)
    .map((group) => ({ group, items: props.items.filter((item) => item.group === group) }))
    .filter((group) => group.items.length),
);
// Below the line when it fits, above when it does not, and always inside the window (the line can be out of it)
const HEIGHT = 324;
const style = computed(() => {
  const { innerHeight, innerWidth } = window;
  const left = `${Math.max(8, Math.min(props.at.left, innerWidth - 296))}px`;
  if (props.at.bottom + 4 + HEIGHT <= innerHeight) return { left, top: `${Math.max(8, props.at.bottom + 4)}px` };
  return { left, bottom: `${Math.max(8, innerHeight - props.at.top + 4)}px` };
});
const optionId = (item: Snippet) => `${id}-${item.id}`;
const activeId = computed(() => props.items[active.value] && optionId(props.items[active.value]!));

const move = async (step: number) => {
  active.value = (active.value + step + props.items.length) % props.items.length;
  await nextTick();
  if (activeId.value) document.getElementById(activeId.value)?.scrollIntoView({ block: "nearest" });
};
const choose = () => props.items[active.value] && emit("pick", props.items[active.value]!);
defineExpose({ move, choose, id, activeId });
</script>

<template>
  <div
    :id="id"
    role="listbox"
    :aria-label="t('editor.insert-element')"
    class="fixed z-[70] w-72 max-h-80 overflow-y-auto p-1 bg-base-300 border border-ink rounded shadow-lg"
    :style="style"
    @mousedown.prevent
  >
    <div v-for="{ group, items: list } in groups" :key="group" role="group" :aria-labelledby="`${id}-${group}`">
      <p :id="`${id}-${group}`" class="px-2 pt-2 pb-1 text-xs text-muted">{{ t(`editor.element-groups.${group}`) }}</p>
      <div
        v-for="item in list"
        :id="optionId(item)"
        :key="item.id"
        role="option"
        :aria-selected="item === items[active]"
        class="flex items-center gap-2.5 min-h-9 px-2 text-sm rounded cursor-pointer select-none"
        :class="item === items[active] ? 'bg-base-200 text-ink' : ''"
        @mousemove="active = items.indexOf(item)"
        @click="emit('pick', item)"
      >
        <Icon :name="item.icon" size="18" class="shrink-0" />
        {{ t(`editor.elements.${item.id}`) }}
      </div>
    </div>
  </div>
</template>
