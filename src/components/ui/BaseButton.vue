<script setup lang="ts">
  const {
    href,
    variant = 'solid',
    size = 'md'
  } = defineProps<{
    href?: string
    variant?: 'solid' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
  }>()
</script>

<template>
  <component
    :is="href ? 'a' : 'button'"
    :href="href"
    :type="href ? undefined : 'button'"
    :class="['button', variant, size]"
  >
    <slot />
  </component>
</template>

<style scoped>
  /* As seções trocam as cores pelas variáveis --button-*, sem reescrever o botão. */
  .button {
    --cut: 12px;

    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 54px;
    padding: 12px 28px;
    border: 0;
    background: var(--button-bg, var(--color-accent));
    color: var(--button-ink, #fff);
    font-weight: 600;
    text-decoration: none;
    clip-path: polygon(var(--cut) 0, 100% 0, calc(100% - var(--cut)) 100%, 0 100%);
    transition:
      background 0.2s,
      color 0.2s,
      transform 0.2s;
  }

  .ghost {
    background: var(--color-veil);
  }

  .button:hover {
    background: var(--button-hover-bg, #fff);
    color: var(--button-hover-ink, #000);
  }

  .button:active {
    transform: scale(0.96);
  }

  .sm {
    --cut: 9px;

    min-height: 38px;
    padding: 6px 18px;
    font-size: 14px;
    line-height: 1.2;
    white-space: nowrap;
  }

  .lg {
    min-height: 70px;
    padding-inline: 44px;
    font-size: 20px;
  }
</style>
