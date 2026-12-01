<script setup lang="ts">
// Closed until clicked, used in Markdown: ::collapse{title="Ver o log inteiro"} ... ::
defineProps<{ title: string; open?: boolean }>();
</script>

<template>
  <details class="collapse-block" :open="open">
    <summary>
      <Icon name="tabler:chevron-right" size="18" />
      {{ title }}
    </summary>
    <div class="collapse-body"><slot /></div>
  </details>
</template>
