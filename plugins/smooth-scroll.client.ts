// Links to a part of the page scroll smoothly. It is not CSS scroll-behavior because that also delays what
// Tab focuses, off screen, and animates the jump to the top of a new page. The keyboard keeps the plain jump.
export default defineNuxtPlugin(() => {
  const router = useRouter();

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
