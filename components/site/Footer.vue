<script lang="ts" setup>
import { appConfig } from "~/config/app";

const profiles = [
  { name: "GitHub", href: `https://github.com/${appConfig.githubUser}` },
  { name: "GitLab", href: `https://gitlab.com/${appConfig.gitlabUser}` },
  { name: "LinkedIn", href: appConfig.linkedinUrl },
];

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

    <SitePond />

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

@media (prefers-reduced-motion: no-preference) {
  .to-top:is(:hover, :focus-visible) .arrow {
    animation: lift 0.9s cubic-bezier(0.4, 0, 0.2, 1) infinite;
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
</style>
