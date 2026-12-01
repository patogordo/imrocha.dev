<script setup lang="ts">
// ![description](/images/file.png "caption"): the caption is optional, and a click shows the image on the whole screen.
// Only <span>: Markdown puts images inside a paragraph.
const props = defineProps<{
  src: string;
  alt?: string;
  title?: string;
  width?: string | number;
  height?: string | number;
}>();
const id = useId();
</script>

<template>
  <span class="figure">
    <button type="button" class="figure-zoom" :popovertarget="id" :aria-label="$t('blog.zoom', { name: props.alt || props.title || '' })">
      <NuxtImg :src="props.src" :alt="props.alt ?? ''" :width="props.width" :height="props.height" sizes="100vw md:736px" loading="lazy" />
    </button>
    <span v-if="props.title" class="figure-caption">{{ props.title }}</span>
    <span :id="id" popover class="lightbox print:hidden">
      <button type="button" :popovertarget="id" popovertargetaction="hide" :aria-label="$t('blog.close')">
        <img :src="props.src" :alt="props.alt ?? ''" loading="lazy" />
      </button>
    </span>
  </span>
</template>
