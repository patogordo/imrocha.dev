<script lang="ts" setup>
const route = useRoute();
const { t } = useI18n();

const tag = computed(() => String(route.params.tag));

const posts = usePosts("blog-tag", tag);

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
