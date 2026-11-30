<script lang="ts" setup>
// Each click on the portrait scribbles one more thing on it. Left alone, it is clean again after a while.
// Coordinates are the ones of the picture, 1256 wide.
const DOODLES = 4;
const CLEAN_AFTER = 7000;

const drawn = ref(0);
let timer: ReturnType<typeof setTimeout> | undefined;

function scribble() {
  clearTimeout(timer);
  drawn.value = (drawn.value + 1) % (DOODLES + 1);
  if (drawn.value) timer = setTimeout(() => (drawn.value = 0), CLEAN_AFTER);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <svg class="doodles" viewBox="0 0 1256 1256" fill="none" stroke="var(--primary-500)" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <TransitionGroup name="doodle">
      <g v-if="drawn > 0" key="mustache">
        <path class="ink" fill="var(--primary-500)" stroke="none" d="M615 612c-34-36-92-30-120 8-22 30-58 40-92 16-8 44 46 76 104 58 44-14 84-38 108-56 24 18 64 42 108 56 58 18 112-14 104-58-34 24-70 14-92-16-28-38-86-44-120-8Z" />
        <path class="line" pathLength="1" d="M615 612c-34-36-92-30-120 8-22 30-58 40-92 16-34-26-22-74 16-70 24 4 30 34 10 44" />
        <path class="line" pathLength="1" d="M615 612c34-36 92-30 120 8 22 30 58 40 92 16 34-26 22-74-16-70-24 4-30 34-10 44" />
      </g>
      <g v-if="drawn > 1" key="glasses">
        <path class="line" pathLength="1" d="M402 450c0-58 42-94 98-94s100 38 98 96-44 92-98 92-100-36-98-94c2-62 52-100 106-90" />
        <path class="line" pathLength="1" d="M642 452c0-58 42-94 98-94s100 38 98 96-44 92-98 92-100-36-98-94c2-62 52-100 106-90" />
        <path class="line" pathLength="1" d="M598 440c12-18 32-18 44 0M402 434l-52-14M838 434l58-14" />
      </g>
      <g v-if="drawn > 2" key="crown">
        <path class="ink" fill="var(--highlight)" stroke="none" d="M432 190 400 44l116 62L632 12l118 94 126-58-30 148c-130-46-288-46-414-6Z" />
        <path class="line" pathLength="1" d="M432 190 400 44l116 62L632 12l118 94 126-58-30 148c-130-46-288-46-414-6Z" />
        <path class="line" pathLength="1" d="M426 158c132-42 296-42 428 4" />
      </g>
      <g v-if="drawn > 3" key="beak">
        <path class="ink" fill="var(--highlight)" stroke="none" d="M522 684c20 62 54 84 93 84s73-22 93-84c-60 24-126 24-186 0Z" />
        <path class="ink" fill="var(--highlight)" stroke="none" d="M470 664c34-74 88-102 145-102s111 28 145 102c-44 36-92 48-145 48s-101-12-145-48Z" />
        <path class="line" pathLength="1" d="M470 664c34-74 88-102 145-102s111 28 145 102c-44 36-92 48-145 48s-101-12-145-48Z" />
        <path class="line" pathLength="1" d="M522 696c20 54 54 72 93 72s73-18 93-72" />
        <path class="line" pathLength="1" d="M588 600v16M642 600v16" />
      </g>
    </TransitionGroup>
  </svg>
  <button type="button" class="absolute inset-0 print:hidden" :aria-label="$t('hero.scribble')" @click="scribble" />
</template>

<style lang="scss" scoped>
.doodles {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

@media screen and (prefers-reduced-motion: no-preference) {
  .line {
    stroke-dasharray: 1;
    animation: line 0.5s ease-in-out backwards;

    &:nth-of-type(2n) {
      animation-delay: 0.25s;
    }

    &:nth-of-type(3n) {
      animation-delay: 0.5s;
    }
  }

  .ink {
    animation: ink 0.35s ease-out 0.55s backwards;
  }

  .doodle-leave-active {
    transition: opacity 0.5s;
  }
}

.doodle-leave-to {
  opacity: 0;
}

@keyframes line {
  from {
    stroke-dashoffset: 1;
  }
}

@keyframes ink {
  from {
    opacity: 0;
  }
}
</style>
