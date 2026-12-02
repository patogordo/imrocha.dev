<script lang="ts" setup>
import { LANGUAGES, type LangCode } from "~/composables/useLang";

// The languages a post was written in. Clicking one changes the language of the site, and the post follows.
const props = defineProps<{ langs: LangCode[]; small?: boolean }>();
const { locale } = useI18n();
const { pick } = useLang();
const shown = computed(() => LANGUAGES.filter((l) => props.langs.includes(l.code)));
</script>

<template>
  <span role="group" :aria-label="$t('blog.languages')" class="inline-flex items-center gap-1">
    <button
      v-for="language in shown"
      :key="language.code"
      type="button"
      class="grid place-items-center rounded-full transition-opacity"
      :class="[small ? 'w-8 h-8' : 'w-11 h-11', locale === language.code ? '' : 'opacity-60 hover:opacity-100']"
      :aria-label="language.name"
      :title="language.name"
      :aria-pressed="locale === language.code"
      :lang="language.code"
      @click="pick(language.code)"
    >
      <Icon :name="language.flag" :size="small ? '18' : '20'" aria-hidden="true" />
    </button>
  </span>
</template>
