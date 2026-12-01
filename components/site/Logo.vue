<script lang="ts" setup>
// Easter egg: resting the mouse on the pen, or holding the finger on it, takes it out (Pen.vue)
const mode = useState<"off" | "on" | "back">("pen", () => "off");
const { start, stop } = useTimeoutFn(() => (mode.value = "on"), 400, { immediate: false });

const rest = () => mode.value === "off" && start();
// A click is for the link
const press = (event: PointerEvent) => event.pointerType === "mouse" && stop();
// Holding the finger on a link opens its menu
const noMenu = (event: MouseEvent) => (event as PointerEvent).pointerType === "touch" && event.preventDefault();
</script>

<template>
  <!-- Same drawing as public/logo.svg, inline so it can be written on load. The previous one is assets/logos/duck.svg -->
  <svg viewBox="6 2 54 60" width="36" height="40" class="overflow-visible" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path class="stroke" pathLength="1" stroke="var(--ink)" stroke-width="8.500" d="M33 54V27.300h12c9 0 9.500 14 0 14H34m8.500.5L53 54" />
    <g class="pen" :class="{ invisible: mode !== 'off' }">
      <g class="tilt">
        <path fill="var(--ink)" d="M9 26a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v19l-4.900 12.800a1.700 1.700 0 0 1-3.200 0L9 45Z" />
        <path stroke="var(--base-300)" stroke-width="2.200" d="M15.500 57V47" />
      </g>
    </g>
    <g class="accent">
      <path class="stroke" pathLength="1" style="--i: 1.600" stroke="var(--primary-500)" stroke-width="5.500" d="m12.500 15 9-8" />
    </g>
    <rect
      class="grip"
      x="-4"
      y="2"
      width="31"
      height="60"
      fill="transparent"
      @pointerenter="rest"
      @pointerleave="stop"
      @pointerdown="press"
      @contextmenu="noMenu"
    />
  </svg>
</template>

<style lang="scss" scoped>
.grip {
  touch-action: none;
  -webkit-touch-callout: none;
}
</style>
