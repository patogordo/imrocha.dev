// v-reveal:kind marks an element that enters once, when it reaches the screen. The entrances are in
// assets/scss/motion.scss. They hide only what this directive marked, so nothing depends on it to be read.
export default defineNuxtPlugin((nuxtApp) => {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        (target as HTMLElement).dataset.in = "";
        observer.unobserve(target);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );

  // Data attributes, as a re-render would wipe a class
  nuxtApp.vueApp.directive<HTMLElement>("reveal", {
    created: (el, { arg }) => {
      el.dataset.reveal = arg ?? "rise";
    },
    mounted: (el) => observer.observe(el),
    unmounted: (el) => observer.unobserve(el),
  });

  // v-current marks the section that crosses the middle of the screen
  const middle = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) target.toggleAttribute("data-current", isIntersecting);
    },
    { rootMargin: "-50% 0px" },
  );

  nuxtApp.vueApp.directive<HTMLElement>("current", {
    mounted: (el) => middle.observe(el),
    unmounted: (el) => middle.unobserve(el),
  });
});
