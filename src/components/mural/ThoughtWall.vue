<script setup lang="ts">
  import { computed, ref } from 'vue'
  import ChipGroup from '@/components/ui/ChipGroup.vue'
  import type { Thought } from '@/lib/thoughts'
  import ThoughtCard from './ThoughtCard.vue'
  import ThoughtDialog from './ThoughtDialog.vue'

  const { thoughts } = defineProps<{ thoughts: Thought[] }>()

  const ALL = 'Todos'
  const theme = ref(ALL)
  const openId = ref('')

  const options = computed(() =>
    [ALL, ...new Set(thoughts.map((thought) => thought.theme))].map((value) => ({
      value,
      label: value
    }))
  )

  const visible = computed(() =>
    thoughts.filter((thought) => theme.value === ALL || thought.theme === theme.value)
  )
</script>

<template>
  <ChipGroup
    v-model="theme"
    label="Filtrar por tema"
    :options="options"
  />
  <div class="wall">
    <ThoughtCard
      v-for="thought in visible"
      :key="thought.id"
      class="card"
      :thought="thought"
      @click="openId = thought.id"
    />
  </div>
  <ThoughtDialog
    v-model="openId"
    :thoughts="visible"
  />
</template>

<style scoped>
  .wall {
    columns: 3;
    column-gap: var(--gap);
  }

  .card {
    display: inline-flex;
    width: 100%;
    min-height: 230px;
    margin-bottom: var(--gap);
    break-inside: avoid;
  }

  @media (max-width: 1000px) {
    .wall {
      columns: 2;
    }
  }

  @media (max-width: 620px) {
    .wall {
      columns: 1;
    }
  }
</style>
