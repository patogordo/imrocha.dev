<template>
  <footer class="bg-ink text-base-300 print:hidden">
    <div class="wrap pt-16 pb-10 lg:pt-28">
      <p
        translate="no"
        class="text-[clamp(3.25rem,14vw,12.5rem)] leading-[0.85] tracking-[-0.05em] -ml-[0.05em]"
      >
        Ícaro Rocha
      </p>
      <div class="flex flex-wrap justify-between gap-x-8 mt-10 lg:mt-16">
        <p class="py-2.5">© {{ new Date().getFullYear() }} Ícaro Rocha</p>
        <a href="#content" class="py-2.5 underline underline-offset-4 decoration-2 decoration-muted transition-colors hover:decoration-base-300">
          {{ $t("footer.back-to-top") }}
        </a>
      </div>
    </div>
  </footer>
</template>
