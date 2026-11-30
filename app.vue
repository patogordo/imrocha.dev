<script setup lang="ts">
const { locale } = useI18n();

// Meta tags come from server/plugins/seo.ts; here only what changes in the browser
useHead({
  title: "Ícaro Rocha (Pato)",
  htmlAttrs: { lang: () => (locale.value === "pt" ? "pt-BR" : "en") },
});
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<style lang="scss">
@import "~/assets/scss/global.scss";
</style>
