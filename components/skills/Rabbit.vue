<script lang="ts" setup>
// Easter egg on RabbitMQ: each click queues a rabbit, which hops across the screen delivering a message,
// and cracks the egg a bit more.
const rabbits = ref<number[]>([]);
const clicks = ref(0);
const reduced = usePreferredReducedMotion();

function queue() {
  rabbits.value.push(++clicks.value);
  playSound("hops");
}
</script>

<template>
  <button v-if="reduced !== 'reduce'" type="button" class="hatch print:hidden" :aria-label="$t('skills.rabbit')" @click="queue">
    <SiteEgg :cracks="Math.min(clicks, 3)" width="20" height="23" />
  </button>

  <Teleport to="body">
    <div v-if="rabbits.length" class="rabbits" aria-hidden="true">
      <div v-for="id in rabbits" :key="id" class="rabbit" @animationend.self="rabbits.shift()">
        <svg viewBox="0 -8 132 100" fill="var(--base-300)" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
          <g class="hops">
            <path class="ear far" d="M93 30C89 16 90 4 97-3c7 5 9 18 6 32" />
            <circle cx="20" cy="58" r="8.500" />
            <path class="leg far" d="M76 68c1 5 2 8 3 11-1 4 2 5 5 5h5c3 0 3-5 0-6l-4-1-2-11" />
            <path d="M21 63c0-20 18-31 38-28 16 2 26 13 26 25 0 13-11 20-25 20H42c-13 0-21-7-21-17Z" />
            <path class="leg" d="M33 66c-1-11 7-18 16-17 10 1 14 11 10 19-2 4-4 7-4 9h5c5 0 5 7 0 7H39c-6 0-6-6-2-9-2-2-4-5-4-9Z" />
            <path d="M75 47c0-12 8-19 19-19 10 0 18 8 18 17 0 8-7 13-18 13-12 0-19-3-19-11Z" />
            <path class="ear" d="M83 33C72 24 65 10 69 1c9 1 20 12 24 28" />
            <circle cx="98" cy="41" r="3" fill="var(--ink)" stroke="none" />
            <g class="letter">
              <path fill="var(--highlight)" d="m105 48 24 4-3 18-24-4Z" />
              <path fill="none" d="m105 48 9 11 15-7" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  </Teleport>
</template>

<style lang="scss">
.rabbits {
  position: fixed;
  inset: 0;
  z-index: 60;
  overflow: hidden;
  pointer-events: none;

  // Seven hops
  .rabbit {
    position: absolute;
    bottom: 5vh;
    left: 0;
    width: clamp(6.5rem, 12vw, 9rem);
    animation: rabbit 3.5s linear both;
  }

  svg {
    display: block;
    width: 100%;
    overflow: visible;
  }

  .hops {
    transform-box: view-box;
    transform-origin: 46px 84px;
    animation: hop 0.5s infinite;
  }

  .leg {
    transform-box: view-box;
    transform-origin: 46px 62px;
    animation: kick 0.5s ease-in-out infinite;
  }

  .leg.far {
    transform-origin: 78px 66px;
    animation-name: reach;
  }

  .ear {
    transform-box: view-box;
    transform-origin: 90px 32px;
    animation: flop 0.5s ease-in-out infinite;
  }

  .letter {
    transform-box: view-box;
    transform-origin: 106px 50px;
    animation: flop 0.5s ease-in-out infinite;
  }
}

@keyframes rabbit {
  from {
    transform: translateX(-10rem);
  }
  to {
    transform: translateX(calc(100vw + 1rem));
  }
}

@keyframes hop {
  0%,
  100% {
    transform: scale(1.05, 0.9);
    animation-timing-function: cubic-bezier(0.2, 0.6, 0.4, 1);
  }
  20% {
    transform: translateY(-26px) rotate(-14deg);
    animation-timing-function: cubic-bezier(0.2, 0.6, 0.6, 1);
  }
  48% {
    transform: translateY(-46px) rotate(0);
    animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.6);
  }
  84% {
    transform: translateY(-8px) rotate(12deg);
  }
}

@keyframes kick {
  0%,
  100% {
    transform: none;
  }
  25% {
    transform: rotate(48deg);
  }
  75% {
    transform: rotate(-18deg);
  }
}

@keyframes reach {
  0%,
  100% {
    transform: none;
  }
  25% {
    transform: rotate(38deg);
  }
  75% {
    transform: rotate(-42deg);
  }
}

@keyframes flop {
  0%,
  100% {
    transform: rotate(-14deg);
  }
  50% {
    transform: rotate(16deg);
  }
}
</style>
