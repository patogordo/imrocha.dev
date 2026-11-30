<script lang="ts" setup>
const { locale } = useI18n();

// Kept short on purpose, the full history lives on LinkedIn
const jobs = [
  { role: "cto", company: "AltPay", start: "2025-05" },
  { role: "engineer", company: "B91", start: "2026-03" },
  { role: "developer", company: "B91", start: "2022-08", end: "2025-04" },
  { role: "intern", company: "BlackPay", start: "2022-08", end: "2023-02" },
];

const formatMonth = (month: string) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString(locale.value, {
    timeZone: "UTC",
    month: "short",
    year: "numeric",
  });
</script>

<template>
  <section id="experience" class="section">
    <div class="wrap grid lg:grid-cols-2 gap-x-6 gap-y-10">
      <div>
        <h2 class="title">{{ $t("experience.title") }}</h2>
        <i18n-t keypath="experience.education" tag="p" class="mt-6 max-w-[28rem] text-lg leading-relaxed">
          <template #school>
            <a
              href="https://www.cruzeirodosul.edu.br/a-cruzeiro-do-sul"
              target="_blank"
              rel="noopener noreferrer"
              class="link"
              >{{ $t("experience.school") }}</a
            >
          </template>
        </i18n-t>
        <a
          href="https://www.linkedin.com/in/icaromiguel/"
          target="_blank"
          rel="noopener noreferrer"
          class="link inline-block mt-2 py-2.5 text-lg"
        >
          {{ $t("experience.see-more") }}
        </a>
      </div>

      <ol role="list">
        <li
          v-for="job in jobs"
          :key="`${job.company}-${job.role}`"
          class="py-5 border-t border-base-100 last:border-b"
        >
          <p class="text-xl lg:text-2xl tracking-[-0.01em]">{{ $t(`experience.roles.${job.role}`) }}</p>
          <p class="flex flex-wrap justify-between gap-x-6 mt-1 text-muted">
            <span translate="no">{{ job.company }}</span>
            <span>
              <time :datetime="job.start">{{ formatMonth(job.start) }}</time> –
              <time v-if="job.end" :datetime="job.end">{{ formatMonth(job.end) }}</time>
              <template v-else>{{ $t("experience.present") }}</template>
            </span>
          </p>
        </li>
      </ol>
    </div>
  </section>
</template>
