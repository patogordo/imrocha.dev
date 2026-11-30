<script lang="ts" setup>
const { t } = useI18n();

const { data: posts } = await useAsyncData("blog-posts", () =>
  queryCollection("content")
    .where("path", "LIKE", "/blog/%")
    .order("date", "DESC")
    .select("path", "title", "description", "date", "tags")
    .all(),
);

useHead({ title: () => `${t("blog.title")} · Ícaro Rocha` });
</script>

<template>
  <section class="wrap section">
    <h1 class="title">{{ $t("blog.title") }}</h1>
    <p class="mt-3 text-lg max-w-[38rem]">{{ $t("blog.description") }}</p>

    <nuxt-link
      to="/blog/editor"
      class="action mt-6"
    >
      <Icon name="tabler:pencil" size="18" />
      {{ $t("blog.open-editor") }}
    </nuxt-link>

    <p v-if="!posts?.length" class="mt-12">{{ $t("blog.empty") }}</p>
    <BlogPostList v-else :posts="posts" class="mt-16" />
  </section>
</template>
