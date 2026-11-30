<script lang="ts" setup>
defineProps<{
  posts: {
    path: string;
    title: string;
    description: string;
    date?: string;
    tags?: string[];
  }[];
}>();

const { locale } = useI18n();

const formatDate = (date?: string) =>
  date
    ? new Date(`${date}T00:00:00Z`).toLocaleDateString(locale.value, {
        timeZone: "UTC",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";
</script>

<template>
  <ul role="list">
    <li
      v-for="post in posts"
      :key="post.path"
      v-reveal:items
      class="rule grid lg:grid-cols-[14rem_1fr] gap-x-6 gap-y-2 py-8"
    >
      <p class="text-muted lg:pt-1.5">
        <time :datetime="post.date">{{ formatDate(post.date) }}</time>
        <span v-if="locale !== 'pt'" class="block">{{ $t("blog.written-in-pt") }}</span>
      </p>
      <div>
        <h2 class="text-2xl lg:text-[1.75rem] tracking-[-0.02em]">
          <nuxt-link :to="post.path" class="transition-colors hover:text-primary-500">{{ post.title }}</nuxt-link>
        </h2>
        <p class="mt-2 max-w-[42rem] text-lg leading-relaxed">{{ post.description }}</p>
        <ul v-if="post.tags?.length" role="list" class="flex flex-wrap gap-x-5 mt-2">
          <li v-for="tag in post.tags" :key="tag"><BlogTag :tag="tag" /></li>
        </ul>
      </div>
    </li>
  </ul>
</template>
