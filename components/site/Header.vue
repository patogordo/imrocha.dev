<script lang="ts" setup>
const links = [
  { to: "/#projects", label: "header.projects" },
  { to: "/#experience", label: "header.experience" },
  { to: "/#skills", label: "header.skills" },
  { to: "/blog", label: "header.blog" },
];

// The phone menu is a native popover: Esc, focus and aria-expanded come from the browser
const menu = ref<HTMLElement>();
const closeMenu = () => menu.value?.hidePopover();

// The logo on the home page goes back to the top, and the router has nowhere to go
const route = useRoute();
const onLogo = (event: MouseEvent) => {
  if (route.path !== "/" || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  scrollToTop();
};
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-40 h-[4.5rem] bg-base-300 border-b border-base-100 print:hidden"
  >
    <div class="wrap h-full flex items-center justify-between gap-6">
      <nuxt-link
        to="/"
        :aria-label="$t('header.home')"
        @click.capture="onLogo"
        class="logo flex items-center gap-3 min-h-11 text-lg font-medium"
      >
        <!-- The accent is above the letters: this centers the letters with the name, not the whole drawing -->
        <SiteLogo class="-translate-y-1.5" />
        <span translate="no">Ícaro Rocha</span>
      </nuxt-link>

      <nav
        :aria-label="$t('header.nav')"
        class="flex items-center gap-8 max-lg:hidden"
      >
        <nuxt-link
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="nav-link py-2.5 transition-colors hover:text-primary-500 aria-[current=page]:text-primary-500"
          :aria-current="link.to === '/blog' && $route.path.startsWith('/blog') ? 'page' : undefined"
        >
          {{ $t(link.label) }}
        </nuxt-link>
        <SiteLangToggle />
        <nuxt-link to="/#contact-me" class="btn-primary !h-11">{{ $t("header.contact") }}</nuxt-link>
      </nav>

      <button
        type="button"
        class="grid place-items-center w-11 h-11 border border-ink rounded lg:hidden"
        popovertarget="menu"
        :aria-label="$t('header.menu')"
      >
        <Icon name="tabler:menu-2" size="22" />
      </button>

      <div
        id="menu"
        ref="menu"
        popover
        class="m-0 p-0 w-screen max-w-none h-dvh max-h-none border-0 bg-base-300 text-ink lg:!hidden"
      >
        <div class="wrap h-[4.5rem] flex items-center justify-between">
          <SiteLangToggle class="-ml-2.5" />
          <button
            type="button"
            class="grid place-items-center w-11 h-11 border border-ink rounded"
            popovertarget="menu"
            popovertargetaction="hide"
            :aria-label="$t('header.close')"
          >
            <Icon name="tabler:x" size="22" />
          </button>
        </div>
        <nav :aria-label="$t('header.nav')" class="wrap mt-8 flex flex-col">
          <nuxt-link
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="py-4 text-2xl border-t border-base-100"
            @click="closeMenu"
          >
            {{ $t(link.label) }}
          </nuxt-link>
          <nuxt-link to="/#contact-me" class="btn-primary mt-6" @click="closeMenu">{{ $t("header.contact") }}</nuxt-link>
        </nav>
      </div>
    </div>
  </header>
</template>
