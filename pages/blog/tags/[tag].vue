<script lang="ts" setup>
const route = useRoute();
const { t } = useI18n();

const tag = computed(() => String(route.params.tag));

// Tags are stored as a JSON array, so match the quoted value
const { data: posts } = await useAsyncData(
  () => `blog-tag-${tag.value}`,
  () =>
    queryCollection("content")
      .where("path", "LIKE", "/blog/%")
      .where("tags", "LIKE", `%"${tag.value}"%`)
      .order("date", "DESC")
      .select("path", "title", "description", "date", "tags")
      .all(),
);

useHead({ title: () => `#${tag.value} · ${t("blog.title")} · Ícaro Rocha` });
</script>

<template>
  <section class="wrap section">
    <nuxt-link
      to="/blog"
      class="link inline-flex items-center gap-1 py-2.5"
    >
      <Icon name="tabler:arrow-left" size="16" />
      {{ $t("blog.all-posts") }}
    </nuxt-link>

    <h1 class="title mt-6">{{ $t("blog.tag-title") }} #{{ tag }}</h1>
    <p class="mt-3 text-lg">
      {{ $t("blog.tag-count", { count: posts?.length ?? 0 }, posts?.length ?? 0) }}
    </p>

    <BlogPostList v-if="posts?.length" :posts="posts" class="mt-16" />
  </section>
</template>
