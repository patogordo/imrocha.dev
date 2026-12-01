<script setup lang="ts">
// Button used in Markdown: :btn[Abrir o projeto]{to="https://..." variant="secondary"}
// Colors are optional and in hex: color, text, hover, hover-text and click. Without the ones of the text, the
// readable one is chosen (assets/scss/prose.scss has the colors of the site as the default).
const props = defineProps<{
  to: string;
  variant?: "primary" | "secondary";
  sponsored?: boolean;
  color?: string;
  text?: string;
  hover?: string;
  hoverText?: string;
  click?: string;
}>();
const link = computed(() => linkTo(props.to, props.sponsored));
const outlined = computed(() => props.variant === "secondary");
const colors = computed(() => ({
  "--btn-color": hex(props.color),
  "--btn-text": hex(props.text) ?? (outlined.value ? undefined : readableOn(props.color)),
  "--btn-hover": hex(props.hover),
  "--btn-hover-text": hex(props.hoverText) ?? readableOn(props.hover),
  "--btn-click": hex(props.click),
  "--btn-click-text": readableOn(props.click),
}));
</script>

<template>
  <NuxtLink v-bind="link" :class="outlined ? 'btn-secondary' : 'btn-primary'" :style="colors">
    <slot />
    <Icon v-if="link.target" name="tabler:arrow-up-right" size="18" class="ml-2 shrink-0" />
  </NuxtLink>
</template>
