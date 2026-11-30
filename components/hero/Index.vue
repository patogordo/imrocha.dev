<script lang="ts" setup>
const { t } = useI18n();
const flock = useState("flock", () => false);
const reduced = usePreferredReducedMotion();

// Word by word on load. Only plain spaces split: the non-breaking ones keep their words together.
// What is between *asterisks* is highlighted, spaces included.
const words = computed(() => {
  let marked = false;
  return t("hero.title")
    .split(" ")
    .map((word) => {
      const pieces = word.split("*").map((text, i) => {
        if (i) marked = !marked;
        return { text, marked };
      });
      return { pieces: pieces.filter(({ text }) => text), joined: marked };
    });
});
</script>

<template>
  <section class="hero overflow-hidden">
    <div
      class="wrap grid lg:grid-cols-12 min-h-[calc(100svh-4.5rem)] max-lg:grid-rows-[auto_1fr] gap-x-6"
    >
      <div class="relative z-10 lg:col-start-1 lg:col-span-7 lg:row-start-1 pt-10 lg:pt-20 lg:pb-16">
        <h1 class="text-[2.375rem] sm:text-6xl xl:text-[4rem] leading-[1.04] tracking-[-0.035em]">
          <template v-for="(word, i) in words" :key="i"><span class="enter inline-block" :class="{ joined: word.joined }" :style="{ '--i': i }"><component :is="piece.marked ? 'mark' : 'span'" v-for="piece in word.pieces" :key="piece.text">{{ piece.text }}</component></span>{{ " " }}</template>
        </h1>
        <i18n-t keypath="hero.text" tag="p" class="enter mt-6 max-w-[34rem] text-lg lg:text-xl leading-relaxed" :style="{ '--i': 6 }">
          <template #nickname>
            <span class="whitespace-nowrap">{{ $t("hero.nickname") }}<button
              v-if="reduced !== 'reduce'"
              type="button"
              class="release print:hidden"
              :aria-label="$t('hero.release')"
              @click="flock = true"
            ><SiteEgg :cracks="flock ? 3 : 0" width="17" height="20" /></button></span>
          </template>
        </i18n-t>
        <div class="enter flex flex-wrap gap-3 mt-8" :style="{ '--i': 8 }">
          <a href="#contact-me" class="btn-primary max-sm:w-full">{{ $t("header.contact") }}</a>
          <a href="#projects" class="btn-secondary max-sm:w-full">{{ $t("hero.see-projects") }}</a>
        </div>
      </div>

      <!-- The drawing's paper is the page's paper, so it has no frame: the shoulders end on the next ground -->
      <div class="draw lg:col-start-7 lg:col-span-6 lg:row-start-1 flex items-end justify-center lg:justify-end max-lg:mt-8">
        <div class="relative w-full max-w-[22rem] sm:max-w-[36rem] lg:max-w-none">
          <NuxtImg
            src="/images/fuça.png"
            :alt="$t('hero.photo-alt')"
            width="640"
            height="640"
            format="webp"
            quality="90"
            fetchpriority="high"
            class="portrait w-full select-none"
          />
          <HeroDoodles />
        </div>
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

.release {
  position: relative;
  display: inline-block;
  margin-left: 0.3em;
  vertical-align: -0.15em;

  &::after {
    content: "";
    position: absolute;
    inset: -0.5rem;
  }
}

// The highlighter passes after the words arrive
mark {
  color: inherit;
  background: linear-gradient(var(--highlight), var(--highlight)) 0 84% / 100% 32% no-repeat;

  @media screen and (prefers-reduced-motion: no-preference) {
    animation: highlight 0.3s ease-out calc(0.4s + var(--i) * 0.18s) backwards;
  }
}

// Over the space to the next word. Not a <mark> around the space: that breaks the balanced lines
.joined mark {
  position: relative;

  &::after {
    content: "";
    position: absolute;
    z-index: -1;
    inset: 0 -0.25em 0 100%;
    background: inherit;
    animation: inherit;
  }
}

@keyframes highlight {
  from {
    background-size: 0 32%;
  }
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
