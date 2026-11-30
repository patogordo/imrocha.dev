<script lang="ts" setup>
import i18next from "i18next";
import { makeZodI18nMap } from "zod-i18n-map";
import v from "~/config/validate";

const { locale, setLocale } = useI18n();

const languages = [
  { code: "pt", name: "Português" },
  { code: "en", name: "English" },
] as const;

watch(
  locale,
  (newLocale) => {
    i18next.changeLanguage(newLocale);

    v.setErrorMap(makeZodI18nMap({ t: i18next.t }));
  },
  { immediate: true },
);
</script>

<template>
  <div role="group" :aria-label="$t('header.language')" class="flex">
    <button
      v-for="language in languages"
      :key="language.code"
      type="button"
      class="min-w-11 h-11 uppercase text-sm transition-colors hover:text-primary-500"
      :class="locale === language.code ? 'font-semibold underline decoration-2 underline-offset-8' : 'text-muted'"
      :aria-label="language.name"
      :aria-pressed="locale === language.code"
      :lang="language.code"
      @click="setLocale(language.code)"
    >
      {{ language.code }}
    </button>
  </div>
</template>
