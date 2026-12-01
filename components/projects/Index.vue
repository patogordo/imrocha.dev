<script setup lang="ts">
const { t, locale } = useI18n();

const projects: { id: string; name: string; image: string; languages: string[]; url: string; source?: string; stack?: boolean }[] = [
  {
    id: "reinvisto",
    name: "Reinvisto",
    image: "/images/reinvisto-preview.jpg",
    languages: ["pt"],
    url: "https://reinvisto.imrocha.dev",
    stack: true,
  },
  {
    id: "rastro",
    name: "Rastro",
    image: "/images/rastro-preview.jpg",
    languages: ["pt"],
    url: "https://rastro.imrocha.dev",
    stack: true,
  },
  {
    id: "easyfinance",
    name: "Easy Finance",
    image: "/images/easyfinance-preview.jpg",
    languages: ["pt"],
    url: "https://easyfinance.imrocha.dev",
    stack: true,
  },
  {
    id: "flaggleversus",
    name: "Flaggle Versus",
    image: "/images/flaggleversus-preview.jpg",
    languages: ["pt", "en", "es"],
    url: "https://flaggle.me",
    stack: true,
  },
  {
    id: "pontodigital",
    name: "PontoDigital",
    image: "/images/pontodigital-preview.png",
    languages: ["pt"],
    url: "https://pontodigital.me",
  },
  // Hidden for now: RocketLaunches (https://rocketlaunches.app, source https://github.com/rocket-launches)
  // and Tonebook (https://patogordo.github.io/Tonebook/, source https://github.com/patogordo/Tonebook)
];

// "Em português, inglês e espanhol" / "In Portuguese, English and Spanish"
const languages = (codes: string[]) => {
  const names = new Intl.DisplayNames(locale.value, { type: "language" });
  const list = new Intl.ListFormat(locale.value, { type: "conjunction" });
  return t("projects.languages", { list: list.format(codes.map((code) => names.of(code)!)) });
};
</script>

<template>
  <section id="projects" v-current class="section bg-base-200">
    <div class="wrap">
      <h2 v-reveal class="title">{{ $t("projects.title") }}</h2>
      <p class="mt-3 text-lg">{{ $t("projects.description") }}</p>

      <ul role="list" class="grid lg:grid-cols-2 gap-x-6 gap-y-16 lg:gap-y-24 mt-12">
        <!-- The first project takes the whole row -->
        <li
          v-for="(project, index) in projects"
          :key="project.id"
          v-reveal:project
          class="group"
          :class="index === 0 ? 'lg:col-span-2 lg:grid lg:grid-cols-12 lg:gap-x-6' : ''"
        >
          <a
            :href="project.url"
            target="_blank"
            rel="noopener noreferrer"
            tabindex="-1"
            aria-hidden="true"
            class="shot block aspect-video overflow-hidden rounded bg-base-100"
            :class="index === 0 ? 'lg:col-span-8 lg:order-2' : ''"
          >
            <NuxtImg
              :src="project.image"
              alt=""
              width="1600"
              height="900"
              :sizes="index === 0 ? '100vw lg:880px' : '100vw lg:640px'"
              format="webp"
              loading="lazy"
              class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </a>

          <div class="text" :class="index === 0 ? 'lg:col-span-4 max-lg:mt-6' : 'mt-6'" :style="{ '--i': 6 }">
            <div class="flex items-center gap-3">
              <h3 class="text-[1.375rem] lg:text-[1.75rem] tracking-[-0.02em]" translate="no">{{ project.name }}</h3>
              <ProjectsFlags v-if="project.id === 'flaggleversus'" />
            </div>
            <p class="mt-3 max-w-[38rem] leading-relaxed">{{ $t(`projects.${project.id}.description`) }}</p>
            <p class="mt-3 text-sm text-muted">
              <template v-if="project.stack">{{ $t(`projects.${project.id}.stack`) }}. </template>{{ languages(project.languages) }}.
            </p>
            <p class="flex flex-wrap gap-x-8 mt-3">
              <a :href="project.url" target="_blank" rel="noopener noreferrer" class="link py-2.5 font-medium">
                {{ $t("projects.open", { name: project.name }) }}
              </a>
              <a
                v-if="project.source"
                :href="project.source"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="$t('projects.source-of', { name: project.name })"
                class="link py-2.5"
              >
                {{ $t("projects.source") }}
              </a>
            </p>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>
