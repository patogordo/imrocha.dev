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
  /** Water without the duck */
  noDuck?: boolean;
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
  // The duck is the box with an outline in the color of the text, like the one of the footer on the ink
  "--cta-ground": hex(props.background),
  // On a color of the brand, the water takes the color of the text, softer
  "--cta-water": hex(props.background) && `color-mix(in srgb, ${hex(props.text) ?? readableOn(props.background)} 55%, transparent)`,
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
      <svg class="cta-wave" width="1456" height="12" fill="none" stroke="var(--cta-water, var(--primary-800))" stroke-width="2.500"><path :d="wave" /></svg>
      <svg v-if="!props.noDuck" class="cta-duck" viewBox="0 4 64 60" fill="none" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">
        <g stroke="currentColor">
          <path fill="var(--cta-ground, var(--ink))" d="M50 20.500C50 13 45 8 37.500 8 28 8 23 15.500 25 24c1 4.500-2 7-7 7-5 0-9-1-13-4-1 16 6 29 23 29h6c14 0 21-10 18-21-1-3.500-3-5.500-5-7" />
          <path d="M19 42c4 7 14 7.500 19.500 1" />
        </g>
        <path fill="var(--highlight)" d="M49 17.500c5 0 9.500 1.200 12.500 3-2.500 5-8 8.500-14.500 7.500 2-3 2.600-6.800 2-10.500Z" />
        <circle cx="39.500" cy="18.500" r="2.800" fill="currentColor" />
      </svg>
    </div>
  </aside>
</template>
