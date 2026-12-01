<script setup lang="ts">
// Call to action used in Markdown: ::cta{title="..." button="..." to="..." image="/images/..."} text ::
// variant="light" is the quiet one. `sponsored` is for referral links: the reader is told, with `note` or a default.
// Colors are optional and in hex: background and text for the box, and the ones of Btn.vue with button- before.
const props = defineProps<{
  title: string;
  button: string;
  to: string;
  image?: string;
  variant?: "dark" | "light";
  sponsored?: boolean;
  note?: string;
  background?: string;
  text?: string;
  buttonColor?: string;
  buttonText?: string;
  buttonHover?: string;
  buttonHoverText?: string;
  buttonClick?: string;
}>();
// The wave of the footer (104 px, so it can run by one and start over unnoticed), wider than any post
const wave = `M-52 6${"c17.3 5 34.7 5 52 0s34.7-5 52 0".repeat(14)}`;
const colors = computed(() => ({
  backgroundColor: hex(props.background),
  color: hex(props.text) ?? readableOn(props.background),
}));
</script>

<template>
  <aside class="cta" :class="props.variant === 'light' ? 'light' : 'dark'" :style="colors">
    <img v-if="props.image" :src="props.image" alt="" width="56" height="56" loading="lazy" />
    <div class="cta-text">
      <p class="cta-title">{{ props.title }}</p>
      <slot />
      <p v-if="props.note || props.sponsored" class="cta-note">{{ props.note || $t("blog.sponsored") }}</p>
    </div>
    <Btn
      class="cta-button"
      :to="props.to"
      :sponsored="props.sponsored"
      :color="props.buttonColor"
      :text="props.buttonText"
      :hover="props.buttonHover"
      :hover-text="props.buttonHoverText"
      :click="props.buttonClick"
    >
      {{ props.button }}
    </Btn>
    <!-- The duck of the footer (site/Pond.vue) -->
    <div v-if="props.variant !== 'light'" class="cta-water" aria-hidden="true">
      <svg class="cta-wave" width="1456" height="12" fill="none" stroke="var(--primary-800)" stroke-width="2.500"><path :d="wave" /></svg>
      <svg class="cta-duck" viewBox="0 4 64 60" fill="none" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><use href="#pond-duck" /></svg>
    </div>
  </aside>
</template>
