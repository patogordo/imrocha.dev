<script lang="ts" setup>
import { appConfig } from "~/config/app";

const { t, locale } = useI18n();

const profiles = [
  { name: "GitHub", href: `https://github.com/${appConfig.githubUser}` },
  { name: "GitLab", href: `https://gitlab.com/${appConfig.gitlabUser}` },
];

// If the route fails the section stays hidden
const { data } = useFetch("/api/activity", { server: false, lazy: true });

const titleWith = (total = 0) =>
  t("activity.title", { total: total.toLocaleString(locale.value), sources: data.value?.sources.join(" & ") });
const title = computed(() => titleWith(data.value?.total));

// The number counts up the first time the section is on screen; screen readers get the final one
const section = ref<HTMLElement>();
const target = ref(0);
const reduced = usePreferredReducedMotion();
const count = useTransition(target, { duration: 1400, disabled: () => reduced.value === "reduce" });
const { stop } = useIntersectionObserver(section, ([entry]) => {
  if (!entry?.isIntersecting || !data.value) return;
  target.value = data.value.total;
  stop();
});

// Pad the first column so weeks start on Sunday, like on GitHub
const days = computed(() => {
  const list = data.value?.days ?? [];
  if (!list.length) return [];
  const pad = new Date(`${list[0].date}T00:00:00Z`).getUTCDay();
  return [...Array(pad).fill(null), ...list];
});

// From an empty square of the paper to the full ballpoint blue
const level = (value: number) => ({
  background: `color-mix(in oklab, var(--primary-500) ${value * 25}%, var(--base-200))`,
});

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(locale.value, {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

// On small screens show the most recent weeks first
const scroller = ref<HTMLElement>();
watch(days, async () => {
  await nextTick();
  scroller.value?.scrollTo({ left: scroller.value.scrollWidth });
});
</script>

<template>
  <section v-if="days.length" id="activity" v-current ref="section" class="section">
    <div class="wrap">
      <h2 v-reveal class="title max-w-[44rem] tabular-nums" :aria-label="title">{{ titleWith(Math.round(count)) }}</h2>
      <p class="mt-3 text-lg">{{ $t("activity.description") }}</p>

      <div
        ref="scroller"
        class="mt-10 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        tabindex="0"
        role="img"
        :aria-label="title"
      >
        <!-- Fills the page on wide screens; below that each week is 14px and the strip scrolls sideways -->
        <div v-reveal:cells class="grid grid-rows-7 grid-flow-col auto-cols-[14px] lg:auto-cols-fr gap-[3px] w-max lg:w-full" aria-hidden="true">
          <span
            v-for="(day, index) in days"
            :key="day?.date ?? `pad-${index}`"
            class="aspect-square rounded-sm"
            :class="day ? '' : 'invisible'"
            :style="[{ '--week': Math.floor(index / 7) }, day ? level(day.level) : {}]"
            :title="
              day
                ? $t(
                    'activity.tooltip',
                    { count: day.count, date: formatDate(day.date) },
                    day.count,
                  )
                : undefined
            "
          />
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 mt-4">
        <p class="flex flex-wrap gap-x-8">
          <a
            v-for="profile in profiles"
            :key="profile.name"
            class="link py-2.5"
            :href="profile.href"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ $t("activity.see-profile", { name: profile.name }) }}
          </a>
        </p>

        <div class="flex items-center gap-1 text-sm text-muted" aria-hidden="true">
          <span class="mr-1">{{ $t("activity.less") }}</span>
          <span v-for="value in [0, 1, 2, 3, 4]" :key="value" class="w-3.5 h-3.5 rounded-sm" :style="level(value)" />
          <span class="ml-1">{{ $t("activity.more") }}</span>
        </div>
      </div>
    </div>
  </section>
</template>
