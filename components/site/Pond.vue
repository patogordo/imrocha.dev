<script lang="ts" setup>
// "Pato" (duck) is the nickname: the duck of assets/logos/duck.svg swims from edge to edge, forever.
// Each click makes it faster for a while. Too many and it flies at the screen, then starts over from the left.
// Late at night it sleeps, and whoever wakes it up is one click away from that.
const PATIENCE = 3;
const CALM_DOWN = 4000;

const pond = ref<HTMLElement>();
const duck = ref<HTMLElement>();
const flyer = ref<SVGElement>();
const face = ref<SVGElement>();
const stage = ref<"swim" | "fly" | "scare">("swim");
const reduced = usePreferredReducedMotion();

const now = useNow({ interval: 60_000 });
const woken = ref(false);
const angry = ref(false);
const asleep = computed(() => !woken.value && (now.value.getHours() >= 23 || now.value.getHours() < 6));

const clicks = ref(0);
let calm: ReturnType<typeof setTimeout> | undefined;

const loops = () =>
  (pond.value?.getAnimations({ subtree: true }) ?? []).filter((animation) => animation instanceof CSSAnimation);
const setSpeed = (rate: number) => loops().forEach((animation) => animation.updatePlaybackRate(rate));

function calmDown() {
  clicks.value = 0;
  angry.value = false;
  setSpeed(1);
}

async function hurry() {
  if (stage.value !== "swim") return;
  clearTimeout(calm);
  if (asleep.value) {
    woken.value = angry.value = true;
    clicks.value = PATIENCE - 2;
  }
  clicks.value += 1;
  playSound("quack", clicks.value);
  if (clicks.value >= PATIENCE) return attack();
  setSpeed(1 + clicks.value * 0.8);
  calm = setTimeout(calmDown, CALM_DOWN);
}

async function attack() {
  const from = duck.value!.getBoundingClientRect();
  try {
    stage.value = "fly";
    playSound("fly");
    await nextTick();
    const x = innerWidth / 2 - from.left - from.width / 2;
    const y = innerHeight / 2 - from.top - from.height / 2;
    Object.assign(flyer.value!.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px` });
    await flyer.value!.animate(
      [
        { transform: "none" },
        { transform: "translateY(8px) scale(1.15, 0.75)", offset: 0.22 }, // crouches
        { transform: `translate(${x}px, ${y}px) rotate(-16deg) scale(2.5)` },
      ],
      { duration: 950, easing: "cubic-bezier(0.5, 0, 0.6, 1)", fill: "forwards" },
    ).finished;

    stage.value = "scare";
    playSound("scare");
    await nextTick();
    const el = face.value!;
    await el.animate([{ transform: "scale(0.16)" }, { transform: "none" }], { duration: 240, easing: "cubic-bezier(0.7, 0, 1, 0.6)" }).finished;
    const shake = [0, -1, 1, -0.8, 0.8, -0.4, 0.4, 0].map((k) => ({ transform: `translate(${k * 14}px, ${k * -8}px) rotate(${k * 2}deg)` }));
    await el.animate(shake, { duration: 800 }).finished;
    await el.animate([{ transform: "none" }, { transform: "translateY(150vh) rotate(18deg)" }], { duration: 550, easing: "ease-in", fill: "forwards" }).finished;
  } finally {
    stage.value = "swim";
    calmDown();
    for (const animation of loops()) {
      if ((animation.effect as KeyframeEffect).target === duck.value) animation.currentTime = 0;
    }
  }
}

watch(asleep, (sleeps) => {
  if (sleeps) setSpeed(0.4);
  else if (!clicks.value) setSpeed(1);
});
onMounted(() => asleep.value && setSpeed(0.4));
onBeforeUnmount(() => clearTimeout(calm));
</script>

<template>
  <div ref="pond" class="pond">
    <button
      ref="duck"
      type="button"
      class="duck"
      :class="{ invisible: stage !== 'swim' }"
      :aria-label="$t(asleep ? 'footer.wake-duck' : 'footer.hurry-duck')"
      :disabled="reduced === 'reduce'"
      @click="hurry"
    >
      <svg class="bob" viewBox="0 4 64 60" fill="none" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <g class="hop">
          <use href="#pond-duck" />
          <g v-if="asleep">
            <circle cx="39.500" cy="18.500" r="4" fill="var(--ink)" />
            <path d="M36 18.500q3.500 3.200 7 0" stroke="var(--base-300)" stroke-width="2.400" />
          </g>
          <path v-if="angry" d="m35 11.500 8.500 4" stroke="var(--base-300)" stroke-width="3" />
        </g>
        <g v-if="asleep" stroke="var(--primary-800)" stroke-width="2.200">
          <path v-for="i in 3" :key="i" class="z" :style="{ '--i': i }" d="M54 4h6l-6 7h6" />
        </g>
      </svg>
      <SiteEgg v-if="reduced !== 'reduce'" :cracks="clicks > 1 ? 3 : clicks" class="follows" />
    </button>
    <div class="water" aria-hidden="true" />

    <svg width="0" height="0" class="absolute" aria-hidden="true">
      <symbol id="pond-duck" overflow="visible">
        <g stroke="var(--base-300)">
          <path fill="var(--ink)" d="M50 20.500C50 13 45 8 37.500 8 28 8 23 15.500 25 24c1 4.500-2 7-7 7-5 0-9-1-13-4-1 16 6 29 23 29h6c14 0 21-10 18-21-1-3.500-3-5.500-5-7" />
          <path class="wing" d="M19 42c4 7 14 7.500 19.500 1" />
        </g>
        <path fill="var(--highlight)" d="M49 17.500c5 0 9.500 1.200 12.500 3-2.500 5-8 8.500-14.500 7.500 2-3 2.600-6.800 2-10.500Z" />
        <circle cx="39.500" cy="18.500" r="2.800" fill="var(--base-300)" />
      </symbol>
    </svg>

    <Teleport to="body">
      <svg v-if="stage === 'fly'" ref="flyer" class="flyer" viewBox="0 4 64 60" fill="none" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <use href="#pond-duck" />
        <path class="flap" stroke="var(--base-300)" fill="var(--primary-800)" stroke-width="3" d="M19 38C14 26 4 20-8 20c2 14 12 23 27 18Z" />
      </svg>

      <div v-if="stage === 'scare'" class="scare" aria-hidden="true">
        <svg ref="face" viewBox="0 0 200 200" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
          <path class="flap" fill="var(--base-300)" d="M52 128C18 122-8 96-12 58c24 22 48 32 72 36Z" />
          <path class="flap right" fill="var(--base-300)" d="M148 128c34-6 60-32 64-70-24 22-48 32-72 36Z" />
          <path fill="var(--base-300)" d="M44 160c0-34 24-52 56-52s56 18 56 52c0 28-24 46-56 46s-56-18-56-46Z" />
          <path fill="var(--base-300)" d="M100 22c36 0 60 24 60 58s-24 60-60 60-60-26-60-60 24-58 60-58Z" />
          <path d="M94 23c-8-10-6-18 2-19 4 4 5 10 4 18 1-9 5-15 12-15 4 7 0 13-6 17" />
          <circle cx="73" cy="66" r="21" fill="#fff" />
          <circle cx="128" cy="65" r="25" fill="#fff" />
          <circle cx="80" cy="70" r="7" fill="var(--ink)" />
          <circle cx="120" cy="70" r="8" fill="var(--ink)" />
          <path d="m50 38 36 12M156 34l-40 14" stroke-width="7" />
          <path fill="var(--ink)" d="M60 102c4 34 18 50 40 50s36-16 40-50Z" />
          <path stroke="none" fill="var(--error-500)" d="M80 136c4-12 36-12 40 0-5 8-12 12-20 12s-15-4-20-12Z" />
          <path fill="var(--highlight)" d="M50 102c10-18 28-24 50-24s40 6 50 24c-14 8-32 10-50 10s-36-2-50-10Z" />
          <path fill="var(--highlight)" d="M66 128c8 16 20 22 34 22s26-6 34-22c2 24-12 38-34 38s-36-14-34-38Z" />
          <path d="M90 92v4M110 92v4" stroke="var(--base-300)" stroke-width="4" />
        </svg>
        <p>{{ $t("footer.quack") }}</p>
      </div>
    </Teleport>
  </div>
</template>

<style lang="scss">
.pond {
  position: relative;
  height: 7rem;
  margin-top: 1.5rem;
  overflow: hidden;
  container-type: inline-size;

  .water {
    position: absolute;
    inset: auto 0 0;
    height: 1.5rem;

    // One wave (104px) wider than the page, so it can run by one wave and start over unnoticed
    &::before {
      content: "";
      position: absolute;
      inset: -0.4rem -104px auto 0;
      height: 0.75rem;
      background: var(--primary-800);
      mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 104 12'%3E%3Cpath d='M-52 6C-34.700 11-17.300 11 0 6S34.700 1 52 6 86.700 11 104 6 138.700 1 156 6' fill='none' stroke='%23000' stroke-width='2.500'/%3E%3C/svg%3E") 0 0 / 104px 12px repeat-x;
    }
  }

  // Where it rests without motion. Always in front of the wave, and low enough for the body to cover it even at its lowest
  .duck {
    position: absolute;
    z-index: 1;
    bottom: 0.2rem;
    left: 0;
    width: 5rem;
    transform: translateX(70cqw);
  }

  // Easier to hit while it runs
  .duck::after {
    content: "";
    position: absolute;
    inset: -0.75rem -1rem -0.75rem -2.75rem;
  }

  // The egg floats behind it
  .follows {
    position: absolute;
    bottom: 0.6rem;
    left: -1.75rem;
    width: 1.375rem;
  }

  .bob {
    display: block;
    width: 100%;
    overflow: visible;
  }

  .z {
    transform: translate(calc(var(--i) * 5px), calc(var(--i) * -6px)) scale(calc(0.4 + var(--i) * 0.2));
    transform-box: fill-box;
  }

  .hop {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .duck:hover .hop {
    transform: translateY(-5px) rotate(-7deg);
  }
}

// Over the whole page, only while it attacks
.flyer {
  position: fixed;
  z-index: 60;
  overflow: visible;
  pointer-events: none;

  .flap {
    transform-box: view-box;
    transform-origin: 19px 38px;
    animation: flap 0.16s ease-in-out infinite alternate;
  }
}

.scare {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr); // the face is bigger than the screen and still centered
  place-items: center;
  overflow: hidden;
  pointer-events: none;

  > * {
    grid-area: 1 / 1;
  }

  svg {
    width: min(110vmax, 190vw);
    max-width: none;
    overflow: visible;
    transform-origin: 50% 50%;
  }

  .flap {
    transform-box: view-box;
    transform-origin: 56px 110px;
    animation: flap 0.16s ease-in-out infinite alternate;

    &.right {
      transform-origin: 144px 110px;
      animation-name: flap-right;
    }
  }

  p {
    align-self: end;
    margin-bottom: 6vh;
    font-size: 22vmin;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.03em;
    color: var(--primary-800);
    -webkit-text-stroke: 0.06em var(--ink);
    paint-order: stroke fill;
    transform: rotate(-6deg);
  }
}

@keyframes flap {
  to {
    transform: rotate(28deg);
  }
}

@keyframes flap-right {
  to {
    transform: rotate(-28deg);
  }
}

// Transforms only, so the loops stay off the main thread
@media (prefers-reduced-motion: no-preference) {
  .pond {
    .duck {
      animation: swim 24s linear infinite;

      @media (width < 40rem) {
        animation-duration: 14s;
      }
    }

    .bob {
      animation: bob 1.4s ease-in-out infinite alternate;
    }

    .water::before {
      animation: flow 2.6s linear infinite;
    }

    .z {
      animation: z 1.5s linear calc(var(--i) * -0.5s) infinite;
    }
  }
}

@keyframes swim {
  from {
    transform: translateX(-6rem);
  }
  to {
    transform: translateX(calc(100cqw + 2rem));
  }
}

@keyframes bob {
  from {
    transform: translateY(-0.1rem) rotate(2deg);
  }
  to {
    transform: translateY(0.25rem) rotate(-4deg);
  }
}

@keyframes z {
  from {
    opacity: 0;
    transform: translate(-4px, 4px) scale(0.5);
  }
  30% {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: translate(12px, -20px) scale(1.1);
  }
}

@keyframes flow {
  to {
    transform: translateX(-104px);
  }
}
</style>
