<script setup lang="ts">
import { appConfig } from "~/config/app";

const links = [
  { label: appConfig.contactMailAddress, href: `mailto:${appConfig.contactMailAddress}` },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/icaromiguel/" },
  { label: "GitHub", href: `https://github.com/${appConfig.githubUser}` },
];
</script>

<template>
  <section id="contact-me" class="section bg-base-200">
    <div class="wrap grid lg:grid-cols-2 gap-x-6 gap-y-10">
      <div>
        <h2 v-reveal class="title">{{ $t("contact-me.title") }}</h2>
        <p class="mt-6 text-lg">{{ $t("contact-me.description") }}</p>
        <ul role="list" class="mt-4 text-lg">
          <li v-for="link in links" :key="link.href">
            <a :href="link.href" target="_blank" rel="noopener noreferrer" class="link inline-block py-2.5" translate="no">{{ link.label }}</a>
          </li>
        </ul>
      </div>

      <ContactMeForm />
    </div>
  </section>
</template>
