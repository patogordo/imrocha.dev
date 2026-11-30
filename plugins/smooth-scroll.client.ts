// Links to a part of the page scroll smoothly. It is not CSS scroll-behavior because that also delays what
// Tab focuses, off screen, and animates the jump to the top of a new page. The keyboard keeps the plain jump.
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter();

  // Opening or reloading: the router scrolls before this client-only page exists, so it stays at the top. Redo it,
  // and hold the place while what loads later (the activity chart) pushes it, until the reader moves
  const { hash } = window.location;
  const saved = window.history.state?.scroll;
  window.addEventListener("beforeunload", () => {
    window.history.replaceState({ ...window.history.state, scroll: { left: window.scrollX, top: window.scrollY } }, "");
  });
  if (hash || saved) {
    nuxtApp.hooks.hookOnce("page:finish", () => {
      const observer = new ResizeObserver(() => {
        if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: "instant" });
        else window.scrollTo({ ...saved, behavior: "instant" });
      });
      observer.observe(document.body);
      const stop = () => observer.disconnect();
      for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
        window.addEventListener(type, stop, { once: true, passive: true });
      }
      setTimeout(stop, 5000);
    });
  }

  // <NuxtLink to="/#id">: read by Nuxt's own scrollBehavior
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const update = () => (router.options.scrollBehaviorType = reduced.matches ? "auto" : "smooth");
  update();
  reduced.addEventListener("change", update);

  // Plain <a href="#id">: hero, table of contents and headings of the posts
  document.addEventListener("click", (event) => {
    const hash = (event.target as Element).closest?.("a")?.getAttribute("href");
    const fromMouse = event.detail > 0 && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey;
    if (!hash?.startsWith("#") || !fromMouse || event.defaultPrevented) return;
    if (!document.getElementById(decodeURIComponent(hash.slice(1)))) return;
    event.preventDefault();
    router.push({ hash });
  });
});
