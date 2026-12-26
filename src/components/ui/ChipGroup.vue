<script setup lang="ts" generic="T extends string">
  defineProps<{
    label: string
    options: { value: T; label: string }[]
  }>()

  const selected = defineModel<T>({ required: true })
</script>

<template>
  <div
    class="chips"
    role="group"
    :aria-label="label"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :aria-pressed="option.value === selected"
      @click="selected = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: var(--chips-space, 28px) 0;
  }

  button {
    min-height: 46px;
    padding: 8px 18px;
    border: 1px solid currentcolor;
    background: none;
    font-size: 15px;
    font-weight: 500;
  }

  button[aria-pressed='true'] {
    border-color: var(--color-accent);
    background: var(--color-accent);
    color: #fff;
  }
</style>
