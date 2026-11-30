// The language picked in the header goes to ?lang= (see LangToggle.vue), so a shared link opens in it.
// Without a pick there is no ?lang=, and the cookie and the browser decide.
export default defineNuxtPlugin(async (nuxtApp) => {
  const router = useRouter();
  const i18n = nuxtApp.$i18n;

  const asked = i18n.localeCodes.value.find((code) => code === new URLSearchParams(window.location.search).get("lang"));
  if (asked && asked !== i18n.locale.value) await i18n.setLocale(asked);

  // Once picked, every page carries it
  router.beforeEach((to, from) => {
    const lang = i18n.locale.value;
    if (!from.query.lang || to.query.lang === lang) return;
    // Back and forward: the browser is already there, so correct that entry instead of adding one
    const { pathname, search, hash } = window.location;
    const replace = router.resolve(to.fullPath).href === pathname + search + hash;
    return { path: to.path, query: { ...to.query, lang }, hash: to.hash, replace };
  });

  // Changing only the language does not move the page
  const { scrollBehavior } = router.options;
  router.options.scrollBehavior = (to, from, saved) =>
    to.path === from.path && to.hash === from.hash && to.query.lang !== from.query.lang
      ? false
      : scrollBehavior?.(to, from, saved);
});
