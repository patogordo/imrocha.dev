<script lang="ts" setup>
// Easter egg: the pen of the logo (Logo.vue takes it out) becomes the pointer, and writes on the page while pressed.
// There are many ways out: Esc, right click, the notice, anything in the header, another page, or leaving it alone.
// Scrolling is not one of them. The ink dries when the pen goes back.
const ALONE = 15_000;
const DRIES = 2_400; // .dries
const LONG = 200; // points of a path: longer ones get slow to redraw

const mode = useState<"off" | "on" | "back">("pen", () => "off");
const pen = ref<SVGSVGElement>();
const at = ref({ x: 0, y: 0 });
const ink = ref<string[]>([]);
const last = ref({ x: 0, y: 0 });
const page = ref(0);
const reduced = usePreferredReducedMotion();
const route = useRoute();

let writing = false;
let began = false;
let points = 0;
let heard = 0;

const alone = useTimeoutFn(() => leave(), ALONE, { immediate: false });
const dry = useTimeoutFn(() => (ink.value = []), DRIES, { immediate: false });

watch(mode, (now) => {
  if (now !== "on") return;
  dry.stop();
  ink.value = [];
  page.value = document.documentElement.scrollHeight;
  alone.start();
});

async function leave() {
  if (mode.value !== "on") return;
  lift();
  alone.stop();
  dry.start();
  mode.value = "back";
  const home = document.querySelector(".logo .tilt")?.getBoundingClientRect();
  if (home && pen.value && reduced.value !== "reduce") {
    const translate = `${home.left + home.width / 2}px ${home.bottom}px`;
    await pen.value.animate({ translate, rotate: "0deg", scale: `${home.height / 55}` }, { duration: 450, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }).finished;
  }
  mode.value = "off";
}

function press(event: PointerEvent) {
  if (!event.isPrimary) return lift();
  if (event.button !== 0) return;
  writing = true;
  points = 0;
  last.value = { x: event.pageX, y: event.pageY };
  ink.value.push(`M${event.pageX} ${event.pageY}`);
}

function write(x: number, y: number, timeStamp: number) {
  const { x: fromX, y: fromY } = last.value;
  if (Math.hypot(x - fromX, y - fromY) < 3) return;

  // Curves through the middle of each step; the template draws the last half, up to the nib
  const middle = `${(fromX + x) / 2} ${(fromY + y) / 2}`;
  ink.value[ink.value.length - 1] += `Q${fromX} ${fromY} ${middle}`;
  last.value = { x, y };
  if (++points % LONG === 0) ink.value.push(`M${middle}`);

  if (timeStamp - heard > 90) {
    heard = timeStamp;
    playSound("pen");
  }
}

function lift() {
  if (writing) ink.value[ink.value.length - 1] += `L${last.value.x} ${last.value.y}`;
  writing = false;
}

useEventListener(
  "pointerdown",
  (event) => {
    at.value = { x: event.clientX, y: event.clientY };
    began = mode.value === "on";
  },
  { capture: true },
);
useEventListener("pointermove", (event) => {
  at.value = { x: event.clientX, y: event.clientY };
  if (mode.value !== "on") return;
  alone.start();
  if (writing && event.isPrimary) write(event.pageX, event.pageY, event.timeStamp);
});
useEventListener(["pointerup", "pointercancel"], lift);
// The page going by under the pen
useEventListener("scroll", (event) => {
  if (mode.value !== "on") return;
  alone.start();
  if (writing) write(at.value.x + window.scrollX, at.value.y + window.scrollY, event.timeStamp);
});

// On touch one finger writes and two scroll
let fingers = 0;
function scroll({ type, touches }: TouchEvent) {
  if (touches.length < 2) return;
  if (type === "touchmove") window.scrollBy({ top: fingers - touches[0]!.clientY, behavior: "instant" });
  fingers = touches[0]!.clientY;
}

useEventListener("keydown", (event) => event.key === "Escape" && leave());
useEventListener("contextmenu", (event) => {
  if (mode.value !== "on") return;
  event.preventDefault();
  // On touch it is only a finger held still
  if ((event as PointerEvent).pointerType !== "touch") leave();
});
useEventListener(
  "click",
  (event) => {
    if (mode.value !== "on" || !(event.target as Element).closest("header")) return;
    if (began || !event.detail) return leave();
    // The finger that took the pen out was just lifted: it is not a click on the logo
    event.preventDefault();
    event.stopPropagation();
  },
  { capture: true },
);
watch(() => route.fullPath, leave);
</script>

<template>
  <Teleport to="body">
    <svg v-if="ink.length" class="ink print:hidden" :class="{ dries: mode !== 'on' }" :height="page" aria-hidden="true">
      <path v-for="(d, i) in ink" :key="i" :d="i === ink.length - 1 ? `${d}L${last.x} ${last.y}` : d" />
    </svg>

    <template v-if="mode === 'on'">
      <div class="sheet print:hidden" @pointerdown="press" @touchstart.passive="scroll" @touchmove.passive="scroll" />
      <div class="notice print:hidden" role="status">
        <p class="px-3">{{ $t("pen.how") }}</p>
        <button type="button" class="btn-primary !h-11 !px-4 shrink-0" @click="leave">
          {{ $t("pen.leave") }}
          <kbd class="max-lg:hidden">Esc</kbd>
        </button>
      </div>
    </template>

    <svg v-if="mode !== 'off'" ref="pen" class="in-hand print:hidden" :style="{ translate: `${at.x}px ${at.y}px` }" viewBox="9 23 13 36" fill="none" stroke-linecap="round" aria-hidden="true">
      <path fill="var(--ink)" stroke="var(--base-300)" stroke-width="1.200" paint-order="stroke" d="M9 26a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v19l-4.900 12.800a1.700 1.700 0 0 1-3.200 0L9 45Z" />
      <path stroke="var(--base-300)" stroke-width="2.200" d="M15.500 57V47" />
    </svg>
  </Teleport>
</template>

<style lang="scss">
// Under the header, which keeps working
.sheet {
  position: fixed;
  inset: 0;
  z-index: 36;
  touch-action: none;
  user-select: none;
}

:root:has(.sheet) * {
  cursor: none !important;
}

// As big as the page, so the ink stays where it was written
.ink {
  position: absolute;
  inset: 0 auto auto 0;
  z-index: 35;
  width: 100%;
  pointer-events: none;
  fill: none;
  stroke: var(--primary-500);
  stroke-width: 3.5;
  stroke-linecap: round;
  stroke-linejoin: round;

  &.dries {
    opacity: 0;
    transition: opacity 1.6s ease-in 0.8s;
  }
}

.notice {
  position: fixed;
  inset: 5.25rem var(--gut) auto;
  z-index: 37;
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.5rem;
  align-items: center;
  justify-content: center;
  width: fit-content;
  margin-inline: auto;
  padding: 0.5rem;
  color: var(--ink);
  background: var(--base-300);
  border: 1px solid var(--ink);
  border-radius: 0.375rem;
  animation: rise 0.3s;

  kbd {
    margin-left: 0.625rem;
    padding: 0.0625rem 0.375rem;
    font: inherit;
    font-size: 0.8125rem;
    border: 1px solid currentColor;
    border-radius: 0.25rem;
  }
}

// Held by the nib
.in-hand {
  position: fixed;
  top: -55px;
  left: -10px;
  z-index: 60;
  width: 20px;
  height: 55px;
  overflow: visible;
  pointer-events: none;
  rotate: 28deg;
  transform-origin: 50% 100%;
  transition:
    rotate 0.2s,
    scale 0.2s;

  @starting-style {
    rotate: 0deg;
    scale: 0.45;
  }
}
</style>
