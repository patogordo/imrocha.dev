<script lang="ts" setup>
import type { PostItem } from "~/composables/usePosts";

defineProps<{ posts: PostItem[] }>();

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
      class="rule grid gap-x-8 gap-y-3 py-8"
      :class="post.image ? 'lg:grid-cols-[14rem_1fr_15rem]' : 'lg:grid-cols-[14rem_1fr]'"
    >
      <div class="flex flex-wrap items-center gap-x-3 lg:flex-col lg:items-start lg:pt-1.5 text-muted">
        <time :datetime="post.date">{{ formatDate(post.date) }}</time>
        <BlogLangs :langs="post.langs" small class="lg:mt-1 lg:-ml-1.5" />
        <span v-if="!post.translated" class="block text-sm">{{ $t("blog.written-in-pt") }}</span>
      </div>
      <div class="min-w-0">
        <h2 class="text-2xl lg:text-[1.75rem] tracking-[-0.02em]">
          <nuxt-link :to="post.path" class="transition-colors hover:text-primary-500">{{ post.title }}</nuxt-link>
        </h2>
        <p class="mt-2 max-w-[42rem] text-lg leading-relaxed">{{ post.description }}</p>
        <ul v-if="post.tags?.length" role="list" class="flex flex-wrap gap-x-5 mt-2">
          <li v-for="tag in post.tags" :key="tag"><BlogTag :tag="tag" /></li>
        </ul>
      </div>
      <!-- The cover repeats the link of the title: out of the tab order and hidden from screen readers -->
      <nuxt-link
        v-if="post.image"
        :to="post.path"
        tabindex="-1"
        aria-hidden="true"
        class="order-first lg:order-none block max-w-md lg:max-w-none"
      >
        <img
          :src="post.image"
          alt=""
          width="1200"
          height="630"
          loading="lazy"
          class="w-full h-auto aspect-[1200/630] object-cover rounded border border-base-100 transition-colors hover:border-ink"
        />
      </nuxt-link>
    </li>
  </ul>
</template>
