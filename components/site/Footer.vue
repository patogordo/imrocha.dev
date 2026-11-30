<script lang="ts" setup>
import { appConfig } from "~/config/app";

const profiles = [
  { name: "GitHub", href: `https://github.com/${appConfig.githubUser}` },
  { name: "GitLab", href: `https://gitlab.com/${appConfig.gitlabUser}` },
  { name: "LinkedIn", href: appConfig.linkedinUrl },
];
</script>

<template>
  <footer class="bg-ink text-base-300 print:hidden">
    <div class="wrap pt-16 lg:pt-20 pb-8">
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

      <!-- "Pato" is the nickname: the duck of assets/logos/duck.svg swims in once and stops -->
      <div v-reveal:swim class="pond" aria-hidden="true">
        <svg class="duck" viewBox="0 4 64 60" fill="none" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">
          <g stroke="var(--base-300)">
            <path fill="var(--ink)" d="M50 20.500C50 13 45 8 37.500 8 28 8 23 15.500 25 24c1 4.500-2 7-7 7-5 0-9-1-13-4-1 16 6 29 23 29h6c14 0 21-10 18-21-1-3.500-3-5.500-5-7" />
            <path d="M19 42c4 7 14 7.500 19.500 1" />
          </g>
          <path fill="var(--primary-800)" d="M49 17.500c5 0 9.500 1.200 12.500 3-2.500 5-8 8.500-14.500 7.500 2-3 2.600-6.800 2-10.500Z" />
          <circle cx="39.500" cy="18.500" r="2.800" fill="var(--base-300)" />
        </svg>
        <div class="water" />
      </div>

      <div class="flex flex-wrap justify-between gap-x-8 mt-4">
        <p class="py-2.5">© {{ new Date().getFullYear() }}</p>
        <a href="#content" class="footer-link py-2.5">{{ $t("footer.back-to-top") }}</a>
      </div>
    </div>
  </footer>
</template>

<style lang="scss" scoped>
.pond {
  position: relative;
  height: 6.5rem;
  margin-top: 2rem;
  overflow: hidden;
}

// Hides the part of the duck below the line: it floats
.water {
  position: absolute;
  inset: auto 0 0;
  height: 1.5rem;
  background: var(--ink);

  &::before {
    content: "";
    position: absolute;
    inset: -0.4rem 0 auto;
    height: 0.75rem;
    background: var(--primary-800);
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 104 12'%3E%3Cpath d='M-52 6C-34.700 11-17.300 11 0 6S34.700 1 52 6 86.700 11 104 6 138.700 1 156 6' fill='none' stroke='%23000' stroke-width='2.500'/%3E%3C/svg%3E") 0 0 / 104px 12px repeat-x;
  }
}

.duck {
  position: absolute;
  bottom: 0.9rem;
  left: 74%;
  width: 5rem;
}

.footer-link {
  background: linear-gradient(currentColor, currentColor) 0 100% / 0 2px no-repeat content-box;
  transition: background-size 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);

  &:hover {
    background-size: 100% 2px;
  }
}

@media screen and (prefers-reduced-motion: no-preference) {
  .pond[data-in] {
    .duck {
      animation:
        swim 4.6s cubic-bezier(0.3, 0.2, 0.3, 1) backwards,
        bob 1.15s ease-in-out 4;
    }

    .water::before {
      animation: flow 1.15s linear 4;
    }
  }

  .pond:not([data-in]) .duck {
    visibility: hidden;
  }

  .duck:hover {
    animation: bob 0.6s ease-in-out 2 !important;
  }
}

@keyframes swim {
  from {
    left: -6rem;
  }
}

@keyframes bob {
  50% {
    transform: translateY(0.3rem) rotate(-5deg);
  }
}

@keyframes flow {
  to {
    mask-position: -104px 0;
  }
}
</style>
