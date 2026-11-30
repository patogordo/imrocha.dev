<script lang="ts" setup>
defineProps<{ tag: string }>();
</script>

<template>
  <nuxt-link
    :to="`/blog/tags/${encodeURIComponent(tag)}`"
    class="inline-block py-2.5 text-sm text-muted transition-colors hover:text-primary-500"
  >
    #{{ tag }}
  </nuxt-link>
</template>
