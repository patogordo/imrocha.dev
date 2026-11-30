<script lang="ts" setup>
// Easter egg on ISO 8583: a click prints a card machine receipt. Each try gets a worse answer (field 39)
// and cracks the egg a bit more. The button covers the whole <li>, which has to be position: relative.
const ANSWERS = ["00", "51", "57"];

const { locale } = useI18n();
const paper = ref<HTMLElement>();
const tries = ref(0);
const time = ref(new Date());

const cracks = computed(() => Math.min(tries.value, ANSWERS.length));
const answer = computed(() => ANSWERS[(tries.value - 1 + ANSWERS.length) % ANSWERS.length]!);
const fields = computed(() => [
  ["DE 02", "card", "•••• 8583"],
  ["DE 04", "amount", (1).toLocaleString(locale.value, { style: "currency", currency: "BRL" })],
  ["DE 11", "nsu", String(tries.value).padStart(6, "0")],
  ["DE 39", "answer", answer.value],
]);

function print() {
  tries.value += 1;
  time.value = new Date();
  playSound("print");
  playSound(answer.value === "00" ? "approved" : "denied");
  if (!paper.value!.matches(":popover-open")) paper.value!.showPopover();
}
</script>

<template>
  <button type="button" class="hatch print:hidden" :aria-label="$t('skills.receipt.open')" @click="print">
    <SiteEgg :cracks="cracks" width="20" height="23" />
  </button>

  <div ref="paper" popover tabindex="-1" autofocus class="receipt" :aria-label="$t('skills.receipt.title')" role="dialog">
    <div class="slot" aria-hidden="true" />
    <div class="roll" aria-live="polite">
      <div :key="tries" class="slip">
        <p class="text-center font-semibold uppercase">{{ $t("skills.receipt.title") }}</p>
        <p class="text-center">{{ $t("skills.receipt.joke") }}</p>
        <p class="line">{{ time.toLocaleString(locale) }}</p>
        <p class="line flex justify-between"><span>ISO 8583</span><span>0200 → 0210</span></p>
        <dl>
          <div v-for="[code, label, value] in fields" :key="code" class="flex justify-between gap-4">
            <dt>{{ code }} {{ $t(`skills.receipt.${label}`) }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
        <p class="line text-center text-lg font-semibold">{{ answer }} {{ $t(`skills.receipt.answers.${answer}`) }}</p>
      </div>
    </div>
    <div class="flex gap-3 mt-4">
      <button type="button" class="btn-primary grow" @click="print">{{ $t("skills.receipt.again") }}</button>
      <button type="button" class="btn-secondary bg-base-300" @click="paper!.hidePopover()">{{ $t("skills.receipt.close") }}</button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.hatch {
  display: grid;
  margin-left: -0.125rem;

  &::after {
    content: "";
    position: absolute;
    inset: -0.25rem;
  }
}

.receipt {
  width: min(21rem, 100vw - 2rem);
  margin: auto;
  padding: 0.5rem;
  overflow: visible;
  color: var(--ink);
  background: none;
  border: 0;
  outline: none;

  &::backdrop {
    background: rgb(23 27 56 / 45%);
  }
}

// The paper comes out of it
.slot {
  position: relative;
  z-index: 1;
  height: 0.75rem;
  margin-inline: -0.5rem;
  background: var(--ink);
  border-radius: 0.375rem;
}

.roll {
  overflow: hidden;
  margin-top: -0.375rem;
}

.slip {
  padding: 1.75rem 1.25rem 1.5rem;
  font: 0.9375rem/1.6 ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  background: color-mix(in oklab, var(--highlight) 22%, #fff);
  // Torn edge
  mask:
    linear-gradient(#000 0 0) 0 0 / 100% calc(100% - 0.36rem) no-repeat,
    conic-gradient(from -45deg at 50% 100%, #000 90deg, transparent 0) 0 100% / 0.75rem 0.375rem repeat-x;

  .line {
    margin-top: 0.75rem;
    padding-top: 0.75rem;
    border-top: 1px dashed var(--ink);
  }

  dl {
    margin-top: 0.25rem;
  }
}

@media screen and (prefers-reduced-motion: no-preference) {
  .slip {
    animation: print 1.3s steps(16) backwards;
  }
}

@keyframes print {
  from {
    transform: translateY(-100%);
  }
}
</style>
