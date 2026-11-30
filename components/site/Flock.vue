<script lang="ts" setup>
// Typing "pato" (or "duck") out of a field, or the egg by the nickname (hero), makes a flock run across the
// screen, and one of them trips.
// The drawing is the one of the footer (Pond.vue).
const WORDS = ["pato", "duck"];
const LASTS = 8500;

// Top (% of the screen), size, delay and duration (s)
const ducks = [
  [62, 1, 0, 4.2],
  [78, 1.3, 0.3, 4.6],
  [50, 0.8, 0.5, 5],
  [70, 1.1, 0.9, 4.4],
  [84, 1.4, 1.1, 5],
  [56, 0.9, 1.4, 4.8],
  [74, 1.2, 1.6, 6.2], // this one
  [66, 1, 2, 4.6],
  [82, 0.6, 2.6, 5.4],
];
const TRIPS = 6;

const running = useState("flock", () => false);
const reduced = usePreferredReducedMotion();
let typed = "";
let end: ReturnType<typeof setTimeout> | undefined;

useEventListener("keydown", (event) => {
  const field = (event.target as Element).closest?.("input, textarea, select, [contenteditable]");
  if (field || event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
  typed = (typed + event.key.toLowerCase()).slice(-4);
  if (WORDS.includes(typed) && reduced.value !== "reduce") running.value = true;
});

watch(running, (runs) => {
  if (!runs) return;
  playSound("flock");
  end = setTimeout(() => (running.value = false), LASTS);
});

onBeforeUnmount(() => clearTimeout(end));
</script>

<template>
  <Teleport to="body">
    <div v-if="running" class="flock" aria-hidden="true">
      <div
        v-for="([top, size, delay, duration], i) in ducks"
        :key="i"
        class="runner"
        :class="{ trips: i === TRIPS }"
        :style="{ top: `${top}%`, width: `${size! * 5}rem`, '--delay': `${delay}s`, '--time': `${duration}s` }"
      >
        <svg class="falls" viewBox="0 4 64 66" fill="none" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">
          <g class="waddle">
            <path class="leg" stroke="var(--highlight)" d="M25 58v9h6" />
            <path class="leg other" stroke="var(--highlight)" d="M44 58v9h6" />
            <use href="#pond-duck" />
          </g>
        </svg>
      </div>
    </div>
  </Teleport>
</template>

<style lang="scss">
.flock {
  position: fixed;
  inset: 0;
  z-index: 60;
  overflow: hidden;
  pointer-events: none;

  .runner {
    position: absolute;
    left: 0;
    animation: run var(--time) linear var(--delay) both;
  }

  svg {
    width: 100%;
    overflow: visible;
  }

  .waddle {
    transform-box: view-box;
    transform-origin: 32px 66px;
    animation: waddle 0.16s ease-in-out infinite alternate;
  }

  .leg {
    animation: step 0.16s ease-in-out infinite alternate;
  }

  .other {
    animation-direction: alternate-reverse;
  }

  .trips {
    animation-name: run-and-trip;

    .falls {
      transform-origin: 60% 92%;
      animation: fall var(--time) linear var(--delay) both;
    }
  }
}

@keyframes run {
  from {
    transform: translateX(-9rem);
  }
  to {
    transform: translateX(calc(100vw + 2rem));
  }
}

@keyframes run-and-trip {
  from {
    transform: translateX(-9rem);
  }
  40% {
    transform: translateX(42vw);
  }
  46%,
  68% {
    transform: translateX(50vw);
  }
  to {
    transform: translateX(calc(100vw + 2rem));
  }
}

@keyframes fall {
  0%,
  40% {
    transform: none;
  }
  44%,
  62% {
    transform: rotate(98deg);
  }
  47% {
    transform: rotate(86deg);
  }
  66%,
  100% {
    transform: none;
  }
}

@keyframes waddle {
  from {
    transform: rotate(-7deg);
  }
  to {
    transform: translateY(-4px) rotate(7deg);
  }
}

@keyframes step {
  from {
    transform: translate(-4px, 0);
  }
  to {
    transform: translate(4px, -3px);
  }
}
</style>
