<script setup lang="ts">
// The same code in many versions, one tab each, used in Markdown: ::code-group with code blocks inside.
// The name of the tab is what is between brackets, or the language.
import type { VNode } from "vue";

const slots = useSlots();
const id = useId();
const active = ref(0);
const tabs = ref<HTMLElement[]>([]);

const flat = (node: VNode): VNode[] =>
  typeof node.type === "symbol" ? (Array.isArray(node.children) ? (node.children as VNode[]).flatMap(flat) : []) : [node];
const blocks = () => (slots.default?.() ?? []).flatMap(flat);
const label = (block: VNode, i: number) => block.props?.filename || block.props?.language || String(i + 1);

function go(by: number) {
  active.value = (active.value + by + tabs.value.length) % tabs.value.length;
  tabs.value[active.value]?.focus();
}
</script>

<template>
  <div class="code-group">
    <div role="tablist" class="code-group-tabs" @keydown.right.prevent="go(1)" @keydown.left.prevent="go(-1)">
      <button
        v-for="(block, i) in blocks()"
        :id="`${id}-tab-${i}`"
        :key="i"
        ref="tabs"
        type="button"
        role="tab"
        :aria-selected="i === active"
        :aria-controls="`${id}-panel-${i}`"
        :tabindex="i === active ? 0 : -1"
        @click="active = i"
      >
        {{ label(block, i) }}
      </button>
    </div>
    <div v-for="(block, i) in blocks()" v-show="i === active" :id="`${id}-panel-${i}`" :key="i" role="tabpanel" :aria-labelledby="`${id}-tab-${i}`">
      <component :is="block" />
    </div>
  </div>
</template>
