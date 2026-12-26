<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue'
  import TrialButton from '@/components/trial/TrialButton.vue'
  import BrandMark from '@/components/ui/BrandMark.vue'
  import { navigation, site } from '@/config/site'

  /** `solid` é para páginas sem hero: o topo já nasce com fundo e botão vermelho. */
  const { solid = false } = defineProps<{ solid?: boolean }>()

  const scrolled = ref(solid)
  const pastHero = ref(solid)
  const menuOpen = ref(false)

  const onScroll = () => {
    scrolled.value = solid || scrollY > 60
    pastHero.value = solid || scrollY > innerHeight
  }

  onMounted(() => {
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
  })
  onBeforeUnmount(() => removeEventListener('scroll', onScroll))
</script>

<template>
  <header :class="{ scrolled, 'past-hero': pastHero }">
    <a
      class="logo"
      href="/"
      :aria-label="`${site.name}, início`"
    >
      <BrandMark />
    </a>
    <nav
      id="site-nav"
      :class="{ open: menuOpen }"
      aria-label="Principal"
    >
      <a
        v-for="item in navigation"
        :key="item.href"
        :href="item.href"
        @click="menuOpen = false"
      >
        {{ item.label }}
      </a>
    </nav>
    <TrialButton
      class="trial"
      size="sm"
    >
      Aula experimental
    </TrialButton>
    <button
      class="menu"
      type="button"
      aria-controls="site-nav"
      :aria-expanded="menuOpen"
      :aria-label="menuOpen ? 'Fechar menu' : 'Abrir menu'"
      @click="menuOpen = !menuOpen"
    >
      <i /><i /><i />
    </button>
  </header>
</template>

<style scoped>
  header {
    --button-bg: #fff;
    --button-ink: var(--color-bg);
    --button-hover-bg: var(--color-accent);
    --button-hover-ink: #fff;

    position: fixed;
    inset: 0 0 auto;
    z-index: var(--layer-header);
    display: flex;
    align-items: center;
    gap: 28px;
    padding: 14px var(--gutter);
    transition: background 0.3s;
  }

  .scrolled {
    background: #0b0909f2;
  }

  .past-hero {
    --button-bg: var(--color-accent);
    --button-ink: #fff;
    --button-hover-bg: #fff;
    --button-hover-ink: var(--color-bg);
  }

  .trial {
    transition:
      background 0.45s,
      color 0.45s,
      transform 0.2s;
  }

  .logo {
    display: flex;
    margin-right: auto;
  }

  .logo svg {
    width: 42px;
    height: 42px;
  }

  nav {
    display: flex;
    gap: 26px;
  }

  nav a {
    padding: 10px 0;
    font-size: 14px;
    font-weight: 500;
    text-decoration: underline 2px transparent;
    text-underline-offset: 5px;
    transition: text-decoration-color 0.2s;
  }

  nav a:hover {
    text-decoration-color: var(--color-accent);
  }

  .menu {
    display: none;
    width: 46px;
    height: 46px;
    padding: 13px 12px;
    border: 0;
    background: var(--color-veil);
  }

  .menu i {
    display: block;
    height: 2px;
    margin: 4px 0;
    background: #fff;
  }

  @media (max-width: 1080px) {
    .menu {
      display: block;
    }

    nav {
      position: absolute;
      inset: 100% 0 auto;
      display: none;
      flex-direction: column;
      gap: 0;
      padding: 8px var(--gutter) 24px;
      background: var(--color-bg);
    }

    nav.open {
      display: flex;
    }

    nav a {
      font: 600 32px/1.5 var(--font-display);
      text-transform: uppercase;
    }
  }

  @media (max-width: 560px) {
    header {
      gap: 10px;
    }

    .trial {
      display: none;
    }
  }
</style>
