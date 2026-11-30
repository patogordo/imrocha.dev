<script lang="ts" setup>
const { t } = useI18n();

// Word by word on load. Only plain spaces split: the non-breaking ones keep their words together.
const words = computed(() => t("hero.title").split(" "));
</script>

<template>
  <section class="hero overflow-hidden">
    <div
      class="wrap grid lg:grid-cols-12 min-h-[calc(100svh-4.5rem)] max-lg:grid-rows-[auto_1fr] gap-x-6"
    >
      <div class="relative z-10 lg:col-start-1 lg:col-span-7 lg:row-start-1 pt-10 lg:pt-20 lg:pb-16">
        <h1 class="text-[2.375rem] sm:text-6xl xl:text-[4rem] leading-[1.04] tracking-[-0.035em]">
          <template v-for="(word, i) in words" :key="i"><span class="enter inline-block" :style="{ '--i': i }">{{ word }}</span>{{ " " }}</template>
        </h1>
        <p class="enter mt-6 max-w-[34rem] text-lg lg:text-xl leading-relaxed" :style="{ '--i': 6 }">{{ $t("hero.text") }}</p>
        <div class="enter flex flex-wrap gap-3 mt-8" :style="{ '--i': 8 }">
          <a href="#contact-me" class="btn-primary max-sm:w-full">{{ $t("header.contact") }}</a>
          <a href="#projects" class="btn-secondary max-sm:w-full">{{ $t("hero.see-projects") }}</a>
        </div>
      </div>

      <!-- The drawing's paper is the page's paper, so it has no frame: the shoulders end on the next ground -->
      <div class="draw lg:col-start-7 lg:col-span-6 lg:row-start-1 flex items-end justify-center lg:justify-end max-lg:mt-8">
        <NuxtImg
          src="/images/fuça.png"
          :alt="$t('hero.photo-alt')"
          width="512"
          height="512"
          format="webp"
          quality="85"
          fetchpriority="high"
          class="portrait w-full max-w-[22rem] sm:max-w-[36rem] lg:max-w-none select-none"
        />
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
// Pushes the photographed paper to white and multiplies it away, leaving only the ink.
.portrait {
  filter: brightness(1.07) contrast(1.08);
  mix-blend-mode: multiply;
  mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent);
}

// On load the pen "draws" it from the top left, once
.draw {
  mix-blend-mode: multiply;
  mask-image: linear-gradient(135deg, #000 45%, transparent 55%);
  mask-size: 250% 250%;
  mask-position: 0 0;
  animation: draw 1.4s cubic-bezier(0.3, 0, 0.2, 1) 0.1s backwards;
}

@keyframes draw {
  from {
    mask-position: 100% 100%;
  }
}
</style>
