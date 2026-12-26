import { fitText } from './fit-text'
import { prefersReducedMotion } from './motion'

const root = document.documentElement.classList
const INTRO_TIMEOUT = 3500
const FONT_TIMEOUT = 1500

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Libera o título em HTML; reinicia a animação quando a marretada se repete. */
const strike = () => {
  root.remove('hero-pending', 'hero-struck')
  void document.body.offsetWidth
  root.add('hero-struck')
}

const startScene = async (hero: HTMLElement) => {
  const [{ createStage }] = await Promise.all([
    import('@/scene/stage'),
    // As letras pintadas no emblema precisam da fonte pronta.
    Promise.race([
      Promise.allSettled([
        document.fonts.load('700 128px "Barlow Condensed"'),
        document.fonts.load('600 38px "Instrument Sans Variable"')
      ]),
      wait(FONT_TIMEOUT)
    ])
  ])

  const stage = createStage({
    canvas: document.querySelector<HTMLCanvasElement>('#scene')!,
    hero,
    actions: document.querySelector<HTMLElement>('#hero-actions')!,
    beltSteps: [...document.querySelectorAll('[data-belt-step]')],
    reducedMotion: prefersReducedMotion,
    onImpact: strike
  })
  root.add('has-scene')
  stage.start()

  // A faixa mede a página inteira: refaz a conta quando a altura muda.
  let size = ''
  new ResizeObserver(() => {
    const next = `${innerWidth}x${innerHeight}x${document.documentElement.scrollHeight}`
    if (next === size) return
    if (size) stage.layout()
    size = next
  }).observe(document.body)
  addEventListener('resize', stage.layout)

  if (prefersReducedMotion || scrollY > innerHeight * 0.5) {
    stage.skipIntro()
    strike()
    return
  }

  setTimeout(stage.swing, 250)
  hero.addEventListener('click', (event) => {
    if (!(event.target as Element).closest('a, button')) stage.swing()
  })
}

export const startHero = () => {
  const hero = document.querySelector<HTMLElement>('.hero')!
  const portrait = () => innerWidth / innerHeight < 1.1

  for (const line of hero.querySelectorAll<HTMLElement>('[data-fit]'))
    fitText(line, { maxSize: () => innerHeight * (portrait() ? 0.17 : 0.21) })

  // Se a cena demorar, o título não fica escondido.
  setTimeout(() => {
    if (root.contains('hero-pending')) strike()
  }, INTRO_TIMEOUT)

  startScene(hero).catch((error: unknown) => {
    console.error('Cena 3D indisponível; usando a versão em HTML.', error)
    root.remove('has-scene')
    root.add('no-scene')
    strike()
  })
}
