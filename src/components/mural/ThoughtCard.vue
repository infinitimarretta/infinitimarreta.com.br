<script setup lang="ts">
  import type { Thought } from '@/lib/thoughts'

  defineProps<{ thought: Thought }>()
</script>

<template>
  <button
    type="button"
    :class="['thought', { short: thought.short }]"
    :style="{ '--signature': thought.color }"
  >
    <span>{{ thought.text }}</span>
    <i>MRRTT</i>
  </button>
</template>

<style scoped>
  .thought {
    display: flex;
    flex-direction: column;
    gap: 1.1em;
    justify-content: center;
    padding: clamp(24px, 2.6vw, 38px);
    border: 1px solid #ffffff2e;
    background: #050505;
    color: #fff;
    font: 700 clamp(17px, 1.5vw, 21px) / 1.35 var(--font-mono);
    text-align: left;
    white-space: pre-line;
    transition:
      background 0.2s,
      border-color 0.2s;
  }

  .thought:hover {
    border-color: var(--color-accent);
    background: #150504;
  }

  .short {
    font-size: clamp(28px, 3vw, 42px);
    line-height: 1.12;
  }

  i {
    align-self: flex-start;
    color: var(--signature);
    font-style: normal;
  }
</style>
