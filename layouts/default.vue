<template>
  <a
    href="#content"
    class="btn-primary sr-only focus:not-sr-only focus:!fixed focus:!top-3 focus:!left-3 focus:!px-6 z-50 print:hidden"
  >
    {{ $t("header.skip") }}
  </a>

  <SiteHeader />

  <main id="content" tabindex="-1" class="pt-[4.5rem] focus-visible:outline-none print:!p-0">
    <slot />
  </main>

  <SiteFooter />
  <SiteFlock />
  <SitePen />
</template>
