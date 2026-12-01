<script lang="ts" setup>
// Easter egg on Flaggle Versus: a taste of its Classic mode with the easy flags. The whole flag, and five tries to
// type the country. Each flag guessed cracks the egg a bit more.
const PLAY = "https://flaggle.me/solo?modo=classico";
const ROUNDS = 5;
const TRIES = 5;

const { locale } = useI18n();
const game = ref<HTMLElement>();
const deck = ref<Flag[]>([]);
const round = ref(0);
const misses = ref<string[]>([]);
const result = ref<"right" | "wrong">();
const score = ref(0);
const guessed = ref(0);
const query = ref("");
const active = ref(0);
const problem = ref<"empty" | "not-found">();

const flag = computed(() => deck.value[round.value]);
const name = (country: Flag) => (locale.value === "pt" ? country.pt : country.en);
const picture = (country: Flag) => `/flags/${country.code}.webp`;

// shortcut: no tolerance for typos, unlike Flaggle (shared/search.ts). Copy that if people get stuck
const plain = (text: string) => text.normalize("NFD").replace(/[^a-z ]/gi, "").toLowerCase();
const matches = computed(() => {
  const typed = plain(query.value).trim();
  if (!typed) return [];
  const rank = ({ pt, en, other }: Flag) =>
    Math.min(...[pt, en, ...other].map(plain).map((label) => (label.startsWith(typed) ? 0 : label.includes(` ${typed}`) ? 1 : 2)));
  return FLAGS.filter(({ code }) => !misses.value.includes(code))
    .map((country) => ({ country, rank: rank(country) }))
    .filter((match) => match.rank < 2)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 5)
    .map(({ country }) => country);
});
watch(query, () => {
  active.value = 0;
  problem.value = undefined;
});

function start() {
  deck.value = FLAGS.map((country) => ({ country, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, ROUNDS)
    .map(({ country }) => country);
  score.value = 0;
  show(0);
}

function show(next: number) {
  round.value = next;
  misses.value = [];
  result.value = undefined;
  query.value = "";
  const after = deck.value[next + 1];
  if (after) new Image().src = picture(after);
  focus();
}

function open() {
  if (!flag.value) start();
  game.value!.showPopover();
  focus();
}

/** Where the reader goes on: the field, or the button that replaces it */
const focus = () => nextTick(() => game.value!.querySelector<HTMLElement>("[data-next]")?.focus());

function guess(country = matches.value[active.value]) {
  if (!country) return (problem.value = query.value.trim() ? "not-found" : "empty");
  query.value = "";
  if (country.code === flag.value!.code) {
    score.value += 1;
    guessed.value += 1;
    return finish("right");
  }
  misses.value.push(country.code);
  if (misses.value.length === TRIES) return finish("wrong");
  playSound("wrong");
  focus();
}

function finish(how: "right" | "wrong") {
  result.value = how;
  playSound(how);
  focus();
}

function move(by: number) {
  const count = matches.value.length;
  if (count) active.value = (active.value + by + count) % count;
}
</script>

<template>
  <button type="button" class="hatches print:hidden" :aria-label="$t('projects.flags.open')" @click="open">
    <SiteEgg :cracks="Math.min(guessed, 3)" width="22" height="26" />
  </button>

  <div ref="game" popover tabindex="-1" class="game" role="dialog" :aria-label="$t('projects.flags.title')">
    <div class="flex items-center justify-between gap-4">
      <p class="text-lg font-semibold">{{ $t("projects.flags.title") }}</p>
      <button type="button" class="grid place-items-center w-11 h-11 -mr-2.5" :aria-label="$t('projects.flags.close')" @click="game!.hidePopover()">
        <Icon name="tabler:x" size="22" />
      </button>
    </div>

    <template v-if="flag">
      <div class="board">
        <img :key="flag.code" :src="picture(flag)" :alt="result ? name(flag) : $t('projects.flags.alt')" width="600" height="400" draggable="false" />
      </div>

      <div class="flex items-center justify-between gap-4 mt-3 text-sm text-muted">
        <span>{{ $t("projects.flags.round", { n: round + 1, total: ROUNDS }) }}</span>
        <span class="flex gap-1.5" role="img" :aria-label="$t('projects.flags.misses', { n: misses.length, total: TRIES })">
          <span v-for="i in TRIES" :key="i" class="try" :class="i <= misses.length ? 'miss' : result === 'right' && i === misses.length + 1 ? 'hit' : ''">
            <Icon v-if="i <= misses.length" name="tabler:x" size="14" />
            <Icon v-else-if="result === 'right' && i === misses.length + 1" name="tabler:check" size="14" />
          </span>
        </span>
      </div>

      <form v-if="!result" class="mt-3" novalidate @submit.prevent="guess()">
        <input
          v-model="query"
          data-next
          type="text"
          role="combobox"
          class="field"
          :placeholder="$t('projects.flags.label')"
          :aria-label="$t('projects.flags.label')"
          :aria-expanded="matches.length > 0"
          aria-controls="flag-matches"
          aria-autocomplete="list"
          :aria-activedescendant="matches.length ? `flag-match-${active}` : undefined"
          autocomplete="off"
          autocapitalize="words"
          spellcheck="false"
          @keydown.down.prevent="move(1)"
          @keydown.up.prevent="move(-1)"
        />
        <!-- The same height with suggestions, with a problem and empty: the buttons stay put -->
        <div class="suggestions">
          <ul v-if="matches.length" id="flag-matches" role="listbox" :aria-label="$t('projects.flags.suggestions')" class="contents">
            <li
              v-for="(country, i) in matches"
              :id="`flag-match-${i}`"
              :key="country.code"
              role="option"
              :aria-selected="i === active"
              class="chip"
              @pointerdown.prevent
              @click="guess(country)"
            >
              {{ name(country) }}
            </li>
          </ul>
          <p role="status" class="self-center text-sm text-error-500">{{ problem && !matches.length ? $t(`projects.flags.${problem}`) : "" }}</p>
        </div>
        <div class="flex gap-3">
          <button type="submit" class="btn-primary grow">{{ $t("projects.flags.guess") }}</button>
          <button type="button" class="btn-secondary" @click="finish('wrong')">{{ $t("projects.flags.give-up") }}</button>
        </div>
      </form>

      <div v-else class="mt-4">
        <p role="status" class="text-xl">{{ $t(`projects.flags.${result}`, { name: name(flag) }) }}</p>
        <button type="button" data-next class="btn-primary w-full mt-4" @click="show(round + 1)">
          {{ $t(round + 1 < ROUNDS ? "projects.flags.next" : "projects.flags.finish") }}
        </button>
      </div>

      <a :href="PLAY" target="_blank" rel="noopener noreferrer" class="more">{{ $t("projects.flags.more") }}</a>
    </template>

    <template v-else>
      <p role="status" class="mt-4 text-5xl tracking-[-0.03em]">{{ $t("projects.flags.score", { n: score, total: ROUNDS }) }}</p>
      <p class="mt-3 leading-relaxed">{{ $t("projects.flags.done") }}</p>
      <div class="flex flex-wrap gap-3 mt-6">
        <a :href="PLAY" target="_blank" rel="noopener noreferrer" data-next class="btn-primary grow">{{ $t("projects.flags.more") }}</a>
        <button type="button" class="btn-secondary grow" @click="start">{{ $t("projects.flags.again") }}</button>
      </div>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.hatches {
  position: relative;

  &::after {
    content: "";
    position: absolute;
    inset: -0.625rem;
  }
}

.game {
  width: min(26rem, 100vw - 2rem);
  max-height: calc(100dvh - 2rem);
  margin: auto;
  padding: 0.75rem 1.25rem 1.25rem;
  overflow: auto;
  color: var(--ink);
  background: var(--base-300);
  border: 1px solid var(--ink);
  border-radius: 0.5rem;
  outline: none;

  // Away from the keyboard
  @media (width < 40rem) {
    margin-top: 1rem;
  }

  &::backdrop {
    background: rgb(23 27 56 / 45%);
  }
}

.board {
  display: grid;
  place-items: center;
  height: clamp(8rem, 30dvh, 14rem);
  margin-top: 0.5rem;
  padding: 1rem;
  background: var(--base-200);
  border-radius: 0.25rem;

  img {
    width: auto;
    max-width: 100%;
    height: 100%;
    min-height: 0;
    object-fit: contain;
    filter: drop-shadow(0 0 1px rgb(23 27 56 / 60%));
    user-select: none;
  }
}

.try {
  display: grid;
  place-items: center;
  width: 1.25rem;
  height: 1.25rem;
  color: #fff;
  border: 1px dashed var(--muted);
  border-radius: 50%;

  &.miss {
    background: var(--error-500);
    border: 0;
  }

  &.hit {
    background: var(--primary-500);
    border: 0;
  }
}

.field {
  @apply w-full h-12 px-4 rounded border border-muted bg-base-300 hover:border-ink;
}

.suggestions {
  display: flex;
  gap: 0.5rem;
  height: 3.75rem;
  padding-block: 0.5rem;
  overflow-x: auto;
  scrollbar-width: none;
}

.chip {
  display: flex;
  flex: none;
  align-items: center;
  padding-inline: 0.875rem;
  border: 1px solid var(--base-100);
  border-radius: 0.25rem;
  cursor: pointer;

  &[aria-selected="true"] {
    border-color: var(--primary-500);
    box-shadow: inset 0 0 0 1px var(--primary-500);
  }
}

.more {
  display: block;
  width: fit-content;
  margin: 0.75rem auto -0.5rem;
  padding-block: 0.625rem;
  font-size: 0.9375rem;
  text-decoration: underline;
  text-underline-offset: 0.2em;

  &:hover {
    color: var(--primary-500);
  }
}

@media screen and (prefers-reduced-motion: no-preference) {
  .board img {
    animation: wave 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
}

@keyframes wave {
  from {
    opacity: 0;
    transform: perspective(40rem) rotateY(-28deg);
  }
}
</style>
