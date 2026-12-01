<script lang="ts" setup>
// Easter egg on observability: each click opens more eyes on the screen, which follow the pointer for a while,
// and cracks the egg a bit more.
const LASTS = 7000;
const EACH = 3;

// Place (% of the screen) and size of each pair
const places = [
  [78, 62, 1.1],
  [12, 30, 0.9],
  [56, 18, 0.8],
  [8, 78, 1.2],
  [90, 28, 1],
  [36, 90, 0.8],
  [34, 52, 1],
  [88, 88, 0.9],
  [64, 78, 0.7],
];

const clicks = ref(0);
const open = ref(0);
const at = ref({ x: 0, y: 0 });
const { width, height } = useWindowSize();
const reduced = usePreferredReducedMotion();
const close = useTimeoutFn(() => (open.value = 0), LASTS, { immediate: false });

useEventListener(["pointermove", "pointerdown"], (event) => (at.value = { x: event.clientX, y: event.clientY }));

function watchYou() {
  clicks.value += 1;
  open.value = Math.min(open.value + EACH, places.length);
  playSound("eyes");
  close.start();
}

/** Where the pupil goes, in the units of the drawing. `side` is -1 for the left eye and 1 for the right one */
function pupil([x, y, size]: number[], side: number) {
  const dx = at.value.x - ((x! / 100) * width.value + side * 19 * size!);
  const dy = at.value.y - (y! / 100) * height.value;
  const far = Math.hypot(dx, dy) || 1;
  const reach = Math.min(8, far / 8) / far;
  return `translate(${dx * reach} ${dy * reach})`;
}
</script>

<template>
  <button v-if="reduced !== 'reduce'" type="button" class="hatch print:hidden" :aria-label="$t('skills.eyes')" @click="watchYou">
    <SiteEgg :cracks="Math.min(clicks, 3)" width="20" height="23" />
  </button>

  <Teleport to="body">
    <TransitionGroup tag="div" name="eyes" class="eyes print:hidden" aria-hidden="true">
      <svg
        v-for="(place, i) in places.slice(0, open)"
        :key="i"
        class="pair"
        viewBox="-40 -24 80 48"
        :width="80 * place[2]!"
        :height="48 * place[2]!"
        :style="{ left: `${place[0]}%`, top: `${place[1]}%`, '--i': i % EACH }"
      >
        <g class="lids" stroke="var(--ink)" stroke-width="3.500">
          <g v-for="side in [-1, 1]" :key="side" :transform="`translate(${side * 19} 0)`">
            <ellipse rx="17" ry="20" fill="#fff" />
            <g :transform="pupil(place, side)" stroke="none">
              <circle r="8.500" fill="var(--primary-500)" />
              <circle r="5" fill="var(--ink)" />
              <circle cx="2.500" cy="-2.500" r="1.800" fill="#fff" />
            </g>
          </g>
        </g>
      </svg>
    </TransitionGroup>
  </Teleport>
</template>

<style lang="scss">
.eyes {
  position: fixed;
  inset: 0;
  z-index: 60;
  overflow: hidden;
  pointer-events: none;

  .pair {
    position: absolute;
    overflow: visible;
    translate: -50% -50%;
  }

  .lids {
    animation: blink 3.4s calc(var(--i) * -0.9s - 0.5s) infinite;
  }
}

.eyes-enter-active,
.eyes-leave-active {
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) calc(var(--i) * 90ms);
}

.eyes-enter-from,
.eyes-leave-to {
  transform: scaleY(0);
}

@keyframes blink {
  0%,
  92%,
  100% {
    transform: none;
  }
  96% {
    transform: scaleY(0.06);
  }
}
</style>
