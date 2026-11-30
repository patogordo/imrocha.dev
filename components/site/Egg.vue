<script lang="ts" setup>
// Marks every easter egg of the site. It cracks from 0 (a small crack) to 3 (hatched). Purely a drawing:
// what is clicked is around it. The outline is the text color.
const props = defineProps<{ cracks: number }>();

watch(
  () => props.cracks,
  (now, before) => {
    if (now > before && before < 3) playSound("crack");
  },
);
</script>

<template>
  <svg class="egg" viewBox="0 0 24 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <template v-if="cracks >= 3">
      <path fill="var(--highlight)" d="M12 5.500c3.500 0 6 2.500 6 6V18H6v-6.500c0-3.500 2.500-6 6-6Z" />
      <path d="M9.500 11.200v.1M14.500 11.200v.1" stroke="var(--ink)" stroke-width="2.400" />
      <path fill="var(--primary-500)" stroke="none" d="M9.500 14h5L12 16.500Z" />
      <path fill="var(--base-300)" d="m3.500 16.500 3 2 2.700-3 2.800 3 2.800-3 2.700 3 3-2c0 5-3.800 8.500-8.500 8.500s-8.500-3.500-8.500-8.500Z" />
    </template>
    <template v-else>
      <path fill="var(--base-300)" d="M3.500 16.500C3.500 10 7.500 3 12 3s8.500 7 8.500 13.500c0 5-3.800 8.500-8.500 8.500s-8.500-3.500-8.500-8.500Z" />
      <path class="crack" pathLength="1" :style="{ '--crack': 0.4 + cracks * 0.3 }" stroke="var(--primary-500)" d="m3.500 16.500 3 2 2.700-3 2.800 3 2.800-3 2.700 3 3-2" />
    </template>
  </svg>
</template>

<style lang="scss" scoped>
.egg {
  overflow: visible;
  transform-origin: 50% 90%;
}

.crack {
  stroke-dasharray: var(--crack) 1;
  transition: stroke-dasharray 0.4s;
}

@media screen and (prefers-reduced-motion: no-preference) {
  .egg {
    animation: wobble 4s ease-in-out infinite;
  }
}

@keyframes wobble {
  0%,
  82%,
  100% {
    transform: none;
  }
  86%,
  94% {
    transform: rotate(-12deg);
  }
  90% {
    transform: rotate(12deg);
  }
}
</style>
