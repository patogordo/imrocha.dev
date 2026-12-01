<script setup lang="ts">
const props = defineProps({
  code: { type: String, default: "" },
  language: { type: String, default: null },
  filename: { type: String, default: null },
  highlights: { type: Array, default: () => [] },
  meta: { type: String, default: null },
  class: { type: String, default: null },
});

const { copy, copied } = useClipboard({ copiedDuring: 2000 });

// O diagrama é desenhado como o resto do site: papel, tinta e traço de caneta (assets/scss/variables.scss)
const pen = {
  look: "handDrawn",
  handDrawnSeed: 7,
  theme: "base",
  fontFamily: '"Rethink Sans", system-ui, sans-serif',
  flowchart: { useMaxWidth: false, wrappingWidth: 260, nodeSpacing: 30 },
  sequence: { useMaxWidth: false },
  themeVariables: {
    background: "#f6f2e8",
    primaryColor: "#f6f2e8",
    primaryTextColor: "#171b38",
    primaryBorderColor: "#171b38",
    lineColor: "#1f45c9",
    textColor: "#171b38",
    mainBkg: "#f6f2e8",
    clusterBkg: "#ece6d7",
    clusterBorder: "#d3cbb6",
    edgeLabelBackground: "#ece6d7",
    actorBkg: "#f6f2e8",
    actorBorder: "#171b38",
    actorLineColor: "#555a76",
    signalColor: "#1f45c9",
    signalTextColor: "#171b38",
    noteBkgColor: "#f2b824",
    noteTextColor: "#171b38",
  },
} as const;

// ```mermaid vira diagrama (só no navegador; até lá, e se o texto for inválido, aparece o código)
const diagram = ref("");
async function draw() {
  if (props.language !== "mermaid") return;
  try {
    const { default: mermaid } = await import("mermaid");
    mermaid.initialize({ startOnLoad: false, securityLevel: "strict", suppressErrorRendering: true, ...pen });
    const id = `mmd-${Math.random().toString(36).slice(2)}`;
    diagram.value = (await mermaid.render(id, props.code)).svg;
  } catch {
    diagram.value = "";
  }
}
onMounted(draw);
watch(() => props.code, draw);
</script>

<template>
  <div v-if="diagram" class="mermaid-diagram" v-html="diagram" />
  <div v-else class="code-block">
    <div class="code-block-header">
      <span>{{ props.filename || props.language || "text" }}</span>
      <button
        type="button"
        class="code-block-copy print:hidden"
        :aria-label="$t(copied ? 'blog.copied' : 'blog.copy')"
        @click="copy(props.code)"
      >
        <Icon :name="copied ? 'tabler:check' : 'tabler:copy'" size="16" />
        {{ $t(copied ? "blog.copied" : "blog.copy") }}
      </button>
    </div>
    <pre :class="props.class"><slot /></pre>
  </div>
</template>
