<script setup lang="ts">
  import { computed } from 'vue'
  import BaseButton from '@/components/ui/BaseButton.vue'
  import BaseDialog from '@/components/ui/BaseDialog.vue'
  import { site } from '@/config/site'
  import { instagramPostUrl } from '@/lib/links'
  import type { Thought } from '@/lib/thoughts'

  const { thoughts } = defineProps<{ thoughts: Thought[] }>()

  /** Pensamento aberto; vazio quando a janela está fechada. */
  const currentId = defineModel<string>({ required: true })

  const index = computed(() => thoughts.findIndex(({ id }) => id === currentId.value))
  const current = computed(() => thoughts[index.value])

  const step = (offset: number) => {
    const next = thoughts[(index.value + offset + thoughts.length) % thoughts.length]
    if (next) currentId.value = next.id
  }
</script>

<template>
  <BaseDialog
    class="thought-dialog"
    label="Pensamento"
    :open="Boolean(current)"
    @update:open="currentId = ''"
    @keydown.left="step(-1)"
    @keydown.right="step(1)"
  >
    <template v-if="current">
      <blockquote>{{ current.text }}</blockquote>
      <div class="actions">
        <BaseButton
          variant="ghost"
          @click="step(-1)"
        >
          Anterior
        </BaseButton>
        <BaseButton
          variant="ghost"
          @click="step(1)"
        >
          Próximo
        </BaseButton>
        <BaseButton
          :href="instagramPostUrl(site.instagram.thoughts, current.postId)"
          target="_blank"
          rel="noopener"
        >
          Ver no Instagram
        </BaseButton>
      </div>
    </template>
  </BaseDialog>
</template>

<style scoped>
  .thought-dialog {
    border: 1px solid var(--color-line);
    background: var(--color-black);
  }

  blockquote {
    padding: 40px 0 28px;
    font: 700 clamp(20px, 3.6vw, 34px) / 1.28 var(--font-mono);
    white-space: pre-line;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
  }
</style>
