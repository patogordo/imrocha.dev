<script setup lang="ts">
import type { LangCode } from "~/composables/useLang";

const route = useRoute();
const { locale, setLocale } = useI18n();

// A translation is opened at the address of the original, in its language
if (route.path.startsWith("/en/")) {
  await setLocale("en");
  await navigateTo({ path: route.path.slice(3), query: { ...route.query, lang: "en" } }, { replace: true, redirectCode: 301 });
}

const { data: versions } = await useAsyncData("page-" + route.path, async () => {
  const [original, english] = await Promise.all([
    queryCollection("content").path(route.path).first(),
    route.path.startsWith("/blog/") ? queryCollection("content").path(`/en${route.path}`).first() : null,
  ]);
  return { original, english };
});
const page = computed(() => (locale.value === "en" && versions.value?.english) || versions.value?.original || null);
const langs = computed<LangCode[]>(() => (versions.value?.english ? ["pt", "en"] : ["pt"]));
// The translation can leave out the cover: it is the same picture
const cover = computed(() => (page.value?.image ? page.value : versions.value?.original));
const onlyPt = computed(() => locale.value === "en" && !versions.value?.english);

if (!versions.value?.original) {
  throw createError({
    statusCode: 404,
    statusMessage: "Page not found",
    fatal: true,
  });
}

useHead({ title: () => `${page.value?.title} · Ícaro Rocha` });

const date = computed(() =>
  page.value?.date
    ? new Date(`${page.value.date}T00:00:00Z`).toLocaleDateString(
        locale.value,
        { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" },
      )
    : "",
);

// Markdown without the frontmatter, with the title as the first heading
const { copy, copied } = useClipboard({ copiedDuring: 2000, legacy: true });
const copyMarkdown = () =>
  copy(
    `# ${page.value?.title}\n\n${(page.value?.rawbody ?? "").replace(/^---\r?\n[\s\S]*?\r?\n---\s*/, "")}`,
  );
</script>

<template>
  <article v-if="page" :lang="page === versions?.english ? 'en' : 'pt-BR'" class="w-[min(100%-2*var(--gut),46rem)] mx-auto pt-6 pb-16 lg:pb-28 print:!w-full print:!p-0">
    <!-- Back and the two actions share one row; the actions are icons, with the name for screen readers and on hover -->
    <div class="flex items-center justify-between gap-3 print:hidden">
      <nuxt-link
        v-if="route.path.startsWith('/blog/')"
        to="/blog"
        class="link inline-flex items-center gap-1 py-2.5"
      >
        <Icon name="tabler:arrow-left" size="16" />
        {{ $t("blog.back") }}
      </nuxt-link>
      <div class="flex gap-2 ml-auto">
        <button
          type="button"
          class="icon-action"
          :aria-label="$t(copied ? 'blog.copied-markdown' : 'blog.copy-markdown')"
          :title="$t(copied ? 'blog.copied-markdown' : 'blog.copy-markdown')"
          @click="copyMarkdown"
        >
          <Icon :name="copied ? 'tabler:check' : 'tabler:markdown'" size="20" />
        </button>
        <button
          type="button"
          class="icon-action"
          :aria-label="$t('blog.export-pdf')"
          :title="$t('blog.export-pdf')"
          @click="exportPdf()"
        >
          <Icon name="tabler:file-type-pdf" size="20" />
        </button>
      </div>
    </div>

    <h1 class="title mt-3">
      {{ page.title }}
    </h1>

    <div
      v-if="date"
      class="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-sm text-muted"
    >
      <time :datetime="page.date">{{ date }}</time>
      <BlogTag v-for="tag in page.tags" :key="tag" :tag="tag" />
      <BlogLangs v-if="route.path.startsWith('/blog/')" :langs="langs" small class="print:hidden" />
    </div>
    <p v-if="onlyPt" class="mt-2 text-sm text-muted print:hidden" lang="en">{{ $t("blog.only-pt") }}</p>

    <img
      v-if="cover?.image"
      :src="cover.image"
      :alt="cover.imageAlt ?? ''"
      width="1200"
      height="630"
      class="cover mt-6"
    />

    <ContentRenderer :value="page" class="prose-content mt-8" />

    <BlogToc v-if="page.body?.toc?.links" :links="page.body.toc.links" />
  </article>
</template>

<style lang="scss" scoped>
.icon-action {
  @apply grid place-items-center w-11 h-11 border border-base-100 rounded transition-colors hover:border-ink;
}

.cover {
  width: 100%;
  height: auto;
  aspect-ratio: 1200 / 630;
  object-fit: cover;
  border: 1px solid var(--base-100);
  border-radius: 0.375rem;
  break-inside: avoid;

  // On paper the cover is smaller, so the first block of text still fits on the first page
  @media print {
    width: 60%;
  }
}
</style>
