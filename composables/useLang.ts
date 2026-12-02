// The languages of the site and the switch used by the header and by the flags of the posts
export const LANGUAGES = [
  { code: "pt", name: "Português", flag: "circle-flags:br" },
  { code: "en", name: "English", flag: "circle-flags:us" },
] as const;
export type LangCode = (typeof LANGUAGES)[number]["code"];

export function useLang() {
  const { setLocale } = useI18n();
  const route = useRoute();
  const router = useRouter();
  async function pick(code: LangCode) {
    await setLocale(code);
    await router.replace({ query: { ...route.query, lang: code }, hash: route.hash });
  }
  return { pick };
}
