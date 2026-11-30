<script setup lang="ts">
const route = useRoute();
const { locale } = useI18n();

const { data: page } = await useAsyncData("page-" + route.path, () =>
  queryCollection("content").path(route.path).first(),
);

if (!page.value) {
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
  <article v-if="page" class="w-[min(100%-2*var(--gut),46rem)] mx-auto pt-10 pb-16 lg:pb-28 print:!w-full print:!p-0">
    <nuxt-link
      v-if="route.path.startsWith('/blog/')"
      to="/blog"
      class="link inline-flex items-center gap-1 py-2.5 print:hidden"
    >
      <Icon name="tabler:arrow-left" size="16" />
      {{ $t("blog.back") }}
    </nuxt-link>

    <h1 class="title mt-6">
      {{ page.title }}
    </h1>

    <div
      v-if="date"
      class="flex flex-wrap items-center gap-x-5 mt-4 text-sm text-muted"
    >
      <time :datetime="page.date">{{ date }}</time>
      <BlogTag v-for="tag in page.tags" :key="tag" :tag="tag" />
    </div>

    <div class="flex flex-wrap gap-2 mt-6 print:hidden">
      <button type="button" class="action" @click="copyMarkdown">
        <Icon :name="copied ? 'tabler:check' : 'tabler:markdown'" size="18" />
        {{ $t(copied ? "blog.copied-markdown" : "blog.copy-markdown") }}
      </button>
      <button type="button" class="action" @click="exportPdf()">
        <Icon name="tabler:file-type-pdf" size="18" />
        {{ $t("blog.export-pdf") }}
      </button>
    </div>

    <ContentRenderer :value="page" class="prose-content mt-10" />

    <BlogToc v-if="page.body?.toc?.links" :links="page.body.toc.links" />
  </article>
</template>
