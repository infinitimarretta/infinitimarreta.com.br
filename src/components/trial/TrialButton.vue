<script setup lang="ts">
  import BaseButton from '@/components/ui/BaseButton.vue'
  import { whatsappUrl } from '@/lib/links'

  /**
   * Abre o TrialDialog, que escuta os cliques em [data-trial].
   * Antes de o JavaScript carregar, funciona como link direto para o WhatsApp.
   */
  defineProps<{
    /** Id da modalidade que já abre escolhida. */
    modality?: string
    variant?: 'solid' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
  }>()
</script>

<template>
  <BaseButton
    :href="whatsappUrl()"
    :data-trial="modality ?? ''"
    :variant="variant"
    :size="size"
  >
    <slot />
  </BaseButton>
</template>
