<script lang="ts" setup>
import { appConfig } from "~/config/app";

const profiles = [
  { name: "GitHub", href: `https://github.com/${appConfig.githubUser}` },
  { name: "GitLab", href: `https://gitlab.com/${appConfig.gitlabUser}` },
  { name: "LinkedIn", href: appConfig.linkedinUrl },
];

// It swims forever, so it can be stopped: click on it, or Enter on the keyboard
const paused = ref(false);

// Smooth only here, on purpose: everywhere else the page jumps (see global.scss)
const reduced = usePreferredReducedMotion();
const backToTop = () => {
  window.scrollTo({ top: 0, behavior: reduced.value === "reduce" ? "auto" : "smooth" });
  document.getElementById("content")?.focus({ preventScroll: true });
};
</script>

<template>
  <footer class="bg-ink text-base-300 print:hidden">
    <div class="wrap pt-16 lg:pt-20">
      <div class="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <p translate="no" class="text-4xl lg:text-5xl tracking-[-0.03em]">
          <span class="sr-only">Ícaro Rocha</span>
          <span v-reveal:letters aria-hidden="true" class="whitespace-pre">
            <span v-for="(letter, i) in 'Ícaro Rocha'" :key="i" class="inline-block" :style="{ '--i': i }">{{ letter }}</span>
          </span>
        </p>
        <nav :aria-label="$t('footer.profiles')" class="flex flex-wrap gap-x-8">
          <a
            v-for="profile in profiles"
            :key="profile.name"
            :href="profile.href"
            target="_blank"
            rel="noopener noreferrer"
            class="footer-link py-2.5"
          >
            {{ profile.name }}
          </a>
        </nav>
      </div>
    </div>

    <!-- "Pato" is the nickname: the duck of assets/logos/duck.svg swims from edge to edge -->
    <div class="pond" :class="{ paused }">
      <button type="button" class="duck" :aria-label="$t('footer.pause-duck')" :aria-pressed="paused" @click="paused = !paused">
        <svg class="bob" viewBox="0 4 64 60" fill="none" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <g class="hop">
            <g stroke="var(--base-300)">
              <path fill="var(--ink)" d="M50 20.500C50 13 45 8 37.500 8 28 8 23 15.500 25 24c1 4.500-2 7-7 7-5 0-9-1-13-4-1 16 6 29 23 29h6c14 0 21-10 18-21-1-3.500-3-5.500-5-7" />
              <path d="M19 42c4 7 14 7.500 19.500 1" />
            </g>
            <path fill="var(--primary-800)" d="M49 17.500c5 0 9.500 1.200 12.500 3-2.500 5-8 8.500-14.500 7.500 2-3 2.600-6.800 2-10.500Z" />
            <circle cx="39.500" cy="18.500" r="2.800" fill="var(--base-300)" />
          </g>
        </svg>
      </button>
      <div class="water" aria-hidden="true" />
    </div>

    <div class="wrap pb-8">
      <div class="flex flex-wrap justify-between gap-x-8 mt-4">
        <p class="py-2.5">© {{ new Date().getFullYear() }}</p>
        <a href="#content" class="to-top py-2.5" @click.prevent="backToTop">
          <span class="footer-link">{{ $t("footer.back-to-top") }}</span>
          <svg viewBox="0 0 20 24" class="arrow" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10 22C9.500 15 10.500 9 10 3M3.500 9.500C6.500 7.500 8.500 5.500 10 2.500c1.500 3 3.500 5 6.500 7" />
          </svg>
        </a>
      </div>
    </div>
  </footer>
</template>

<style lang="scss" scoped>
.pond {
  position: relative;
  height: 7rem;
  margin-top: 1.5rem;
  overflow: hidden;
  container-type: inline-size;
}

// Hides the part of the duck below the line: it floats
.water {
  position: absolute;
  inset: auto 0 0;
  height: 1.5rem;
  background: var(--ink);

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

// Where it rests without motion
.duck {
  position: absolute;
  bottom: 0.9rem;
  left: 0;
  width: 5rem;
  transform: translateX(70cqw);
}

.bob {
  display: block;
  width: 100%;
  overflow: visible;
}

.hop {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.duck:hover .hop {
  transform: translateY(-5px) rotate(-7deg);
}

.footer-link {
  background: linear-gradient(currentColor, currentColor) 0 100% / 0 2px no-repeat content-box;
  transition: background-size 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);

  &:hover {
    background-size: 100% 2px;
  }
}

.to-top {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;

  &:hover .footer-link {
    background-size: 100% 2px;
  }
}

// The arrow leaves by the top and comes back from below
.arrow {
  width: 1rem;
  overflow: visible;
}

// Transforms only, so the loops stay off the main thread
@media (prefers-reduced-motion: no-preference) {
  .duck {
    animation: swim 24s linear -9s infinite;
  }

  .bob {
    animation: bob 1.4s ease-in-out infinite alternate;
  }

  .water::before {
    animation: flow 2.6s linear infinite;
  }

  .to-top:is(:hover, :focus-visible) .arrow {
    animation: lift 0.9s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  }

  .paused :is(.duck, .bob),
  .paused .water::before {
    animation-play-state: paused;
  }
}

@keyframes swim {
  from {
    transform: translateX(-6rem);
  }
  to {
    transform: translateX(100cqw);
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

@keyframes lift {
  45% {
    opacity: 0;
    transform: translateY(-0.9rem);
  }
  46% {
    opacity: 0;
    transform: translateY(0.9rem);
  }
}

@keyframes flow {
  to {
    transform: translateX(-104px);
  }
}
</style>
