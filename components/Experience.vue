<script lang="ts" setup>
const { t, locale } = useI18n();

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

// First and last month both count, like on LinkedIn: May 2025 to November 2026 is 1 year and 7 months
const duration = (start: string, end = new Date().toISOString().slice(0, 7)) => {
  const [from, to] = [start, end].map((month) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5)));
  const total = to! - from! + 1;
  const years = Math.floor(total / 12);
  const months = total % 12;
  return new Intl.ListFormat(locale.value, { type: "conjunction" }).format([
    ...(years ? [t("experience.years", years)] : []),
    ...(months ? [t("experience.months", months)] : []),
  ]);
};
</script>

<template>
  <section id="experience" v-current class="section">
    <div class="wrap grid lg:grid-cols-2 gap-x-6 gap-y-10">
      <div>
        <h2 v-reveal class="title">{{ $t("experience.title") }}</h2>
        <i18n-t keypath="experience.education" tag="p" class="mt-6 text-lg leading-relaxed">
          <template #school>
            <a
              href="https://www.cruzeirodosul.edu.br/a-cruzeiro-do-sul"
              target="_blank"
              rel="noopener noreferrer"
              class="link whitespace-nowrap"
              >{{ $t("experience.school") }}</a
            >
          </template>
        </i18n-t>
        <a
          href="https://www.linkedin.com/in/icaromiguel/"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-primary !h-auto min-h-12 py-2.5 gap-2.5 mt-6 max-sm:w-full"
        >
          <Icon name="simple-icons:linkedin" size="18" class="shrink-0" aria-hidden="true" />
          {{ $t("experience.see-more") }}
        </a>
      </div>

      <ol role="list">
        <li
          v-for="job in jobs"
          :key="`${job.company}-${job.role}`"
          v-reveal:items
          class="rule grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-5 last:border-b border-base-100"
        >
          <p class="col-span-2 sm:col-span-1 text-xl lg:text-2xl tracking-[-0.01em]">{{ $t(`experience.roles.${job.role}`) }}</p>
          <p class="row-start-2 text-muted" translate="no">{{ job.company }}</p>
          <p class="row-start-2 sm:row-start-1 col-start-2 text-right whitespace-nowrap">{{ duration(job.start, job.end) }}</p>
          <p class="col-span-2 sm:col-span-1 sm:col-start-2 sm:row-start-2 sm:text-right text-muted whitespace-nowrap">
            <time :datetime="job.start">{{ formatMonth(job.start) }}</time> –
            <time v-if="job.end" :datetime="job.end">{{ formatMonth(job.end) }}</time>
            <template v-else>{{ $t("experience.present") }}</template>
          </p>
        </li>
      </ol>
    </div>
  </section>
</template>
