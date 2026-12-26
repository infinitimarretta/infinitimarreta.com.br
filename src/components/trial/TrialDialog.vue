<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
  import BaseButton from '@/components/ui/BaseButton.vue'
  import BaseDialog from '@/components/ui/BaseDialog.vue'
  import ChipGroup from '@/components/ui/ChipGroup.vue'
  import { whatsappUrl } from '@/lib/links'
  import { daysWith, findClass, scheduledModalities, type ScheduleDay } from '@/lib/schedule'

  const { days } = defineProps<{ days: ScheduleDay[] }>()

  const open = ref(false)
  const modalities = computed(() => scheduledModalities(days))
  const modalityId = ref(modalities.value[0]?.id ?? '')
  const pickedDayId = ref('')

  const modality = computed(() => modalities.value.find(({ id }) => id === modalityId.value))
  const availableDays = computed(() => daysWith(days, modalityId.value))

  /** O dia escolhido só vale enquanto a modalidade tiver aula nele. */
  const dayId = computed({
    get: () =>
      (availableDays.value.find(({ id }) => id === pickedDayId.value) ?? availableDays.value[0])
        ?.id ?? '',
    set: (id) => (pickedDayId.value = id)
  })

  const message = computed(() => {
    const day = availableDays.value.find(({ id }) => id === dayId.value)
    const time = day && findClass(day, modalityId.value)?.time
    if (!day || !time) return ''
    return `Oi! Quero agendar uma aula experimental de ${modality.value?.name} na ${day.name.toLowerCase()}, às ${time}. Pode ser?`
  })

  const toOptions = (items: { id: string; name: string }[]) =>
    items.map(({ id, name }) => ({ value: id, label: name }))

  const onClick = (event: MouseEvent) => {
    const trigger = (event.target as Element).closest<HTMLElement>('[data-trial]')
    if (!trigger || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    if (trigger.dataset.trial) modalityId.value = trigger.dataset.trial
    open.value = true
  }

  onMounted(() => document.addEventListener('click', onClick))
  onBeforeUnmount(() => document.removeEventListener('click', onClick))
</script>

<template>
  <BaseDialog
    v-model:open="open"
    label="Agendar aula experimental"
  >
    <h2>Sua primeira aula</h2>
    <h3>O que você quer treinar?</h3>
    <ChipGroup
      v-model="modalityId"
      label="Modalidade"
      :options="toOptions(modalities)"
    />
    <h3>Qual dia?</h3>
    <ChipGroup
      v-model="dayId"
      label="Dia"
      :options="toOptions(availableDays)"
    />
    <p class="message">{{ message }}</p>
    <BaseButton
      :href="whatsappUrl(message)"
      target="_blank"
      rel="noopener"
    >
      Enviar no WhatsApp
    </BaseButton>
  </BaseDialog>
</template>

<style scoped>
  h2 {
    margin-right: 44px;
    font-size: clamp(38px, 6vw, 64px);
  }

  h3 {
    margin-top: 26px;
    font: 700 17px/1.65 var(--font-text);
    text-transform: none;
  }

  .message {
    margin: 22px 0;
    padding: 18px;
    background: #ffffff14;
    font: 400 17px/1.45 var(--font-mono);
  }

  :deep(.chips) {
    --chips-space: 10px;
  }
</style>
