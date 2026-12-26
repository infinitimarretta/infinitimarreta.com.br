<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import ChipGroup from '@/components/ui/ChipGroup.vue'
  import {
    scheduledModalities,
    teaches,
    type ScheduleClass,
    type ScheduleDay
  } from '@/lib/schedule'

  const { days } = defineProps<{ days: ScheduleDay[] }>()

  const ALL = 'todas'
  const filter = ref(ALL)
  const today = ref<number>()

  const options = computed(() => [
    { value: ALL, label: 'Tudo' },
    ...scheduledModalities(days).map(({ id, name }) => ({ value: id, label: name }))
  ])

  const filterState = (item: ScheduleClass) => {
    if (filter.value === ALL) return undefined
    return teaches(item, filter.value) ? 'match' : 'dimmed'
  }

  // Só no navegador: no build, "hoje" seria o dia da publicação.
  onMounted(() => (today.value = new Date().getDay()))
</script>

<template>
  <ChipGroup
    v-model="filter"
    label="Filtrar por modalidade"
    :options="options"
  />
  <ul>
    <li
      v-for="day in days"
      :key="day.id"
      :class="{ today: day.weekday === today, recovery: !day.classes.length }"
    >
      <template v-if="day.classes.length">
        <div class="heading">
          <h3>{{ day.name }}</h3>
          <p v-if="day.note">{{ day.note }}</p>
        </div>
        <div
          v-for="item in day.classes"
          :key="item.time"
          :class="['class', filterState(item)]"
        >
          <time>{{ item.time }}</time>
          <span>{{ item.modalities.map(({ name }) => name).join(' / ') }}</span>
        </div>
      </template>
      <template v-else>
        <h3>{{ day.name }}</h3>
        <strong>Recover</strong>
      </template>
    </li>
  </ul>
</template>

<style scoped>
  ul {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: var(--gap);
  }

  li {
    display: flex;
    flex-direction: column;
    padding-top: 14px;
    border-top: 6px solid var(--color-bg);
  }

  .today {
    border-color: var(--color-accent);
  }

  h3 {
    font-size: 34px;
    line-height: 1.1;
  }

  .heading {
    min-height: 76px;
    padding-inline: 12px;
  }

  .heading p {
    color: #c41a08;
    font-weight: 600;
  }

  .class {
    padding: 16px 12px;
    border-top: 2px solid #0b090926;
    transition:
      opacity 0.2s,
      background 0.2s,
      color 0.2s;
  }

  .match {
    background: var(--color-accent-strong);
    color: #fff;
  }

  .dimmed {
    opacity: 0.25;
  }

  time {
    display: block;
    font: 600 40px/1.05 var(--font-display);
  }

  span {
    font-weight: 500;
  }

  .recovery {
    flex: 1;
    padding: 14px 18px;
    overflow: hidden;
    border-top-color: var(--color-accent);
    background: var(--color-bg);
    color: #fff;
  }

  .recovery strong {
    align-self: center;
    margin: auto 0;
    font: 600 clamp(68px, 6.4vw, 92px) / 0.9 var(--font-display);
    text-transform: uppercase;
    writing-mode: vertical-rl;
    transform: rotate(180deg);
  }

  @media (max-width: 900px) {
    ul {
      grid-template-columns: 1fr;
      gap: 26px;
    }

    .heading {
      display: flex;
      gap: 14px;
      align-items: baseline;
      min-height: 0;
      margin-bottom: 10px;
    }

    .class {
      display: flex;
      gap: 18px;
      align-items: center;
      padding-block: 10px;
    }

    time {
      width: 86px;
      font-size: 32px;
    }

    .recovery strong {
      align-self: flex-start;
      margin: 18px 0 10px;
      font-size: 23vw;
      writing-mode: initial;
      transform: none;
    }
  }
</style>
