<script setup lang="ts">
  import { onMounted, useTemplateRef, watch } from 'vue'

  defineProps<{ label: string }>()

  const open = defineModel<boolean>('open', { required: true })
  const dialog = useTemplateRef('dialog')

  const sync = (isOpen: boolean) => {
    if (isOpen && !dialog.value?.open) dialog.value?.showModal()
    if (!isOpen) dialog.value?.close()
  }

  onMounted(() => sync(open.value))
  watch(open, sync, { flush: 'post' })
</script>

<template>
  <dialog
    ref="dialog"
    :aria-label="label"
    @close="open = false"
    @click.self="open = false"
  >
    <button
      class="close"
      type="button"
      aria-label="Fechar"
      @click="open = false"
    >
      ✕
    </button>
    <slot />
  </dialog>
</template>

<style scoped>
  dialog {
    width: min(720px, calc(100vw - 28px));
    max-height: calc(100vh - 28px);
    padding: clamp(24px, 4vw, 52px);
    overflow: auto;
    border: 0;
    background: var(--color-bg);
    color: var(--color-ink);
  }

  dialog::backdrop {
    background: #000d;
  }

  .close {
    position: absolute;
    top: 12px;
    right: 12px;
    width: 46px;
    height: 46px;
    border: 0;
    background: var(--color-veil);
    font-size: 20px;
  }
</style>
