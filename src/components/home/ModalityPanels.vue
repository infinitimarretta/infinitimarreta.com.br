<script lang="ts">
  export interface ModalityPanel {
    id: string
    name: string
    description: string
    focus: string
    image: string
    /** Vazio quando a modalidade não tem horário na grade. */
    schedule: string
  }
</script>

<script setup lang="ts">
  import { ref } from 'vue'
  import TrialButton from '@/components/trial/TrialButton.vue'
  import BaseButton from '@/components/ui/BaseButton.vue'

  const { panels } = defineProps<{ panels: ModalityPanel[] }>()

  const HOVER_DELAY = 90
  const openId = ref(panels[0]?.id)
  let timer: ReturnType<typeof setTimeout> | undefined

  /** O atraso evita abrir tudo quando o mouse só passa por cima. */
  const onEnter = (event: PointerEvent, id: string) => {
    if (event.pointerType !== 'mouse') return
    clearTimeout(timer)
    timer = setTimeout(() => (openId.value = id), HOVER_DELAY)
  }

  const onLeave = () => clearTimeout(timer)
</script>

<template>
  <div class="panels">
    <article
      v-for="panel in panels"
      :key="panel.id"
      :class="{ open: panel.id === openId }"
      @pointerenter="onEnter($event, panel.id)"
      @pointerleave="onLeave"
      @focusin="openId = panel.id"
      @click="openId = panel.id"
    >
      <img
        :src="panel.image"
        :style="{ objectPosition: `${panel.focus} 30%` }"
        alt=""
        width="768"
        height="1152"
        loading="lazy"
      />
      <h3>
        <button
          type="button"
          :aria-expanded="panel.id === openId"
        >
          {{ panel.name }}
        </button>
      </h3>
      <div class="details">
        <div>
          <p>{{ panel.description }}</p>
          <strong>{{ panel.schedule || 'Incluída no plano Evolução' }}</strong>
          <TrialButton
            v-if="panel.schedule"
            :modality="panel.id"
          >
            Agendar aula
          </TrialButton>
          <BaseButton
            v-else
            href="#planos"
          >
            Ver planos
          </BaseButton>
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
  .panels {
    display: flex;
    gap: 14px;
    padding-inline: var(--gutter);
  }

  article {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: 22px;
    overflow: hidden;
    background: #0f0c0c;
    cursor: pointer;
  }

  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  article::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(0deg, var(--color-bg) 4%, #0b0909d9 26%, #0b090900 62%);
    pointer-events: none;
  }

  h3,
  .details {
    position: relative;
    z-index: 1;
  }

  h3 button {
    all: unset;
    cursor: pointer;
  }

  h3 button:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 6px;
  }

  p {
    color: #ffffffd9;
    line-height: 1.5;
  }

  strong {
    display: block;
    margin: 14px 0 20px;
    font: 600 20px/1.25 var(--font-display);
    letter-spacing: 0.01em;
  }

  /* Telas largas: sanfona horizontal. */
  @media (min-width: 901px) {
    .panels {
      gap: 8px;
      height: clamp(520px, 74vh, 680px);
    }

    article {
      flex: 1 1 0;
      transition: flex-grow 0.6s var(--ease-out);
    }

    article.open {
      flex-grow: 3.5;
      cursor: default;
    }

    img {
      filter: grayscale(1) brightness(0.78);
      transition: filter 0.5s;
    }

    article:hover img {
      filter: grayscale(0.4) brightness(0.85);
    }

    article.open img {
      filter: none;
    }

    h3 {
      font-size: clamp(19px, 1.85vw, 32px);
      line-height: 1;
      transition: font-size 0.5s var(--ease-out);
    }

    .open h3 {
      font-size: clamp(46px, 4.6vw, 72px);
    }

    .details {
      display: grid;
      grid-template-rows: 0fr;
      visibility: hidden;
      opacity: 0;
      transition:
        grid-template-rows 0.5s var(--ease-out),
        opacity 0.2s,
        visibility 0.2s;
    }

    .details > div {
      width: min(400px, 24vw);
      overflow: hidden;
    }

    .details p {
      padding-top: 12px;
    }

    .open .details {
      grid-template-rows: 1fr;
      visibility: visible;
      opacity: 1;
      transition:
        grid-template-rows 0.5s var(--ease-out),
        opacity 0.4s 0.2s,
        visibility 0s;
    }
  }

  /* Telas estreitas: trilho para deslizar, com tudo visível. */
  @media (max-width: 900px) {
    .panels {
      overflow-x: auto;
      scroll-padding-inline: var(--gutter);
      scroll-snap-type: x mandatory;
      scrollbar-width: none;
    }

    .panels::-webkit-scrollbar {
      display: none;
    }

    article {
      flex: none;
      width: min(78vw, 360px);
      height: min(124vw, 560px);
      scroll-snap-align: start;
      cursor: default;
    }

    h3 {
      font-size: 46px;
    }

    p {
      margin-top: 8px;
    }
  }
</style>
