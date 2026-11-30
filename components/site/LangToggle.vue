<script lang="ts" setup>
import i18next from "i18next";
import { makeZodI18nMap } from "zod-i18n-map";
import v from "~/config/validate";

const { locale, setLocale } = useI18n();
const route = useRoute();
const router = useRouter();

const languages = [
  { code: "pt", name: "Português", flag: "circle-flags:br" },
  { code: "en", name: "English", flag: "circle-flags:us" },
] as const;

async function pick(code: (typeof languages)[number]["code"]) {
  await setLocale(code);
  await router.replace({ query: { ...route.query, lang: code }, hash: route.hash });
}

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
      class="inline-flex items-center gap-2 h-11 px-2.5 uppercase text-sm transition-colors hover:text-primary-500"
      :class="locale === language.code ? 'font-semibold' : 'text-muted'"
      :aria-label="language.name"
      :aria-pressed="locale === language.code"
      :lang="language.code"
      @click="pick(language.code)"
    >
      <Icon :name="language.flag" size="18" aria-hidden="true" />
      <span :class="locale === language.code ? 'underline decoration-2 underline-offset-8' : ''">{{ language.code }}</span>
    </button>
  </div>
</template>
