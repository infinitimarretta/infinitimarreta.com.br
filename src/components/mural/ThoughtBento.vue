<script setup lang="ts">
  import { ref } from 'vue'
  import type { Thought } from '@/lib/thoughts'
  import ThoughtCard from './ThoughtCard.vue'
  import ThoughtDialog from './ThoughtDialog.vue'

  defineProps<{ thoughts: Thought[] }>()

  const openId = ref('')
</script>

<template>
  <div class="bento">
    <ThoughtCard
      v-for="thought in thoughts"
      :key="thought.id"
      class="tile"
      :thought="thought"
      @click="openId = thought.id"
    />
    <a
      class="tile all"
      href="/mural/"
    >
      Abrir o mural inteiro
      <b aria-hidden="true">→</b>
    </a>
  </div>
  <ThoughtDialog
    v-model="openId"
    :thoughts="thoughts"
  />
</template>

<style scoped>
  .bento {
    display: grid;
    grid-template-areas:
      'a a b c'
      'a a d c'
      'e e f g';
    grid-template-columns: repeat(4, 1fr);
    grid-auto-rows: minmax(clamp(190px, 17vw, 300px), auto);
    gap: var(--gap);
    padding-inline: var(--gutter);
  }

  .bento .tile {
    justify-content: space-between;
    padding: clamp(18px, 1.9vw, 34px);
    border: 0;
    background: #191514;
    font-size: clamp(15px, 1.2vw, 21px);
    line-height: 1.35;
    overflow-wrap: break-word;
  }

  .bento .tile:hover {
    background: #262020;
  }

  .tile :deep(i) {
    font-size: 14px;
    letter-spacing: 0;
    line-height: 1;
  }

  .bento .tile:nth-child(1) {
    grid-area: a;
    background: var(--color-accent);
    font-size: clamp(32px, 7.4vw, 142px);
    letter-spacing: -0.03em;
    line-height: 1.02;
  }

  .bento .tile:nth-child(1):hover {
    background: #d91b0b;
  }

  .tile:nth-child(2) {
    grid-area: b;
  }

  .tile:nth-child(3) {
    grid-area: c;
  }

  .tile:nth-child(4) {
    grid-area: d;
  }

  .bento .tile:nth-child(5) {
    grid-area: e;
    font-size: clamp(15px, 1.45vw, 26px);
  }

  .bento .tile:nth-child(6) {
    grid-area: f;
    background: var(--color-bone);
    color: var(--color-bg);
    font-size: clamp(19px, 1.9vw, 34px);
    line-height: 1.12;
  }

  .bento .tile:nth-child(6):hover {
    background: #fff;
  }

  .tile:nth-child(1) :deep(i) {
    color: #fff;
  }

  .tile:nth-child(6) :deep(i) {
    color: #c41608;
  }

  .bento .all {
    display: flex;
    flex-direction: column;
    grid-area: g;
    background: none;
    box-shadow: inset 0 0 0 1px var(--color-line);
    font: 700 clamp(24px, 2.3vw, 42px) / 1 var(--font-display);
    text-decoration: none;
    transition:
      background 0.2s,
      color 0.2s;
  }

  .bento .all:hover {
    background: #fff;
    color: var(--color-bg);
  }

  .all b {
    align-self: flex-end;
    font: 400 1.3em/1 var(--font-text);
    transition: transform 0.25s;
  }

  .all:hover b {
    transform: translateX(6px);
  }

  @media (max-width: 1000px) {
    .bento {
      grid-template-areas:
        'a a'
        'b d'
        'c c'
        'e e'
        'f g';
      grid-template-columns: 1fr 1fr;
      grid-auto-rows: minmax(170px, auto);
    }

    .bento .tile:nth-child(1) {
      min-height: min(62vw, 380px);
      font-size: clamp(34px, 15vw, 140px);
    }
  }

  @media (max-width: 560px) {
    .bento {
      gap: 10px;
    }
  }
</style>
