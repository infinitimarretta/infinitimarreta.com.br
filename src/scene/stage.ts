import * as THREE from 'three'
import { createBelt } from './belt'
import { createEmblem, EMBLEM_RADIUS } from './emblem'
import { createGym } from './gym'
import { createHammer } from './hammer'
import { createLights } from './lights'
import { damp } from './math'
import { createParticles } from './particles'
import { createTitle } from './title'
import type { FrameState, Placement, Viewport } from './types'

const CAMERA_DISTANCE = 12
const FIELD_OF_VIEW = 35
/** A cena anda mais devagar que a página, o que dá profundidade à rolagem. */
const SCROLL_FACTOR = 0.6

interface StageOptions {
  canvas: HTMLCanvasElement
  hero: HTMLElement
  /** Texto e botões do hero: o título termina acima deles. */
  actions: HTMLElement
  beltSteps: Element[]
  reducedMotion: boolean
  onImpact: () => void
}

export const createStage = ({
  canvas,
  hero,
  actions,
  beltSteps,
  reducedMotion,
  onImpact
}: StageOptions) => {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  })
  renderer.outputEncoding = THREE.sRGBEncoding
  renderer.toneMapping = THREE.NoToneMapping

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 60)
  const lights = createLights(scene, renderer)
  const emblem = createEmblem(scene, CAMERA_DISTANCE)
  const belt = createBelt(scene, CAMERA_DISTANCE)
  const gym = createGym(scene, CAMERA_DISTANCE)
  const title = createTitle(scene, renderer, CAMERA_DISTANCE)
  const particles = createParticles(scene)

  let viewport: Viewport
  let placement: Placement = { x: 0, y: 0, scale: 1 }
  let unitsPerScroll = 0
  let cameraY = 0
  let snapCamera = true
  let struck = false
  let shake = 0
  let kick = 0
  let flash = 0
  const pointer = { x: 0, y: 0 }
  const pointerTarget = { x: 0, y: 0 }

  const hammer = createHammer(scene, () => {
    const x = placement.x + 0.75 * placement.scale
    const y = placement.y + 1.35 * placement.scale
    struck = true
    shake = kick = flash = 1
    hammer.startWave(x, y)
    gym.shake()
    title.slam(x, y)
    particles.burst(x, y, {
      x: placement.x,
      y: cameraY + placement.y + EMBLEM_RADIUS * placement.scale
    })
    onImpact()
  })

  const layoutBelt = () => {
    const { width, height, aspect, worldHeight } = viewport
    const worldWidth = worldHeight * aspect
    const maxScroll = document.documentElement.scrollHeight - height
    const steps = beltSteps.map((step) => {
      const { top, height: stepHeight } = step.getBoundingClientRect()
      return -(top + scrollY + stepHeight / 2 - height / 2) * unitsPerScroll
    })
    const narrow = width < 700
    const edge = worldWidth / 2 - 0.42
    const amplitude = Math.min(worldWidth * 0.1, placement.x ? 0.8 : 1.15)

    belt.layout({
      ...placement,
      length: maxScroll * unitsPerScroll + worldHeight,
      colorStops: steps.slice(1).map((step, index) => (steps[index]! + step) / 2),
      tipY: (steps.at(-1) ?? 0) - 0.6,
      sway: narrow
        ? (distance) => edge + Math.sin(distance * 0.55) * 0.16
        : (distance) => Math.sin(distance * 0.42) * amplitude
    })
  }

  const layout = () => {
    const width = innerWidth
    const height = innerHeight
    const aspect = width / height
    const worldHeight = 2 * CAMERA_DISTANCE * Math.tan((FIELD_OF_VIEW * Math.PI) / 360)
    viewport = { width, height, aspect, worldHeight, portrait: aspect < 1.1 }
    unitsPerScroll = (worldHeight / height) * SCROLL_FACTOR

    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, width < 700 ? 1.75 : 1.6))
    renderer.setSize(width, height, false)
    camera.aspect = aspect
    camera.updateProjectionMatrix()

    const actionsTop =
      actions.getBoundingClientRect().top + scrollY - (height - Math.min(height, hero.offsetHeight))
    placement = title.layout(viewport, actionsTop)

    const glowX = 50 + ((placement.x * height) / worldHeight / width) * 100
    document.body.style.setProperty('--glow-x', `${glowX}%`)

    emblem.place(placement)
    lights.place(placement.x)
    gym.layout(viewport, placement.x)
    layoutBelt()
    snapCamera = true
  }

  const updateCamera = ({ delta, time, motion }: FrameState) => {
    cameraY +=
      (-scrollY * unitsPerScroll - cameraY) * (reducedMotion || snapCamera ? 1 : damp(9, delta))
    snapCamera = false

    pointer.x += (pointerTarget.x - pointer.x) * delta * 3
    pointer.y += (pointerTarget.y - pointer.y) * delta * 3
    shake *= Math.exp(-delta * 7)
    kick *= Math.exp(-delta * 3.2)
    flash *= Math.exp(-delta * 5)

    camera.position.set(
      motion * pointer.x * 0.2 + Math.sin(time * 91) * shake * 0.16,
      cameraY - motion * pointer.y * 0.1 + Math.cos(time * 77) * shake * 0.2,
      CAMERA_DISTANCE - shake * 0.35
    )
    camera.lookAt(motion * pointer.x * 0.08, cameraY, 0)
  }

  let previous = performance.now()

  const render = (now: number) => {
    requestAnimationFrame(render)
    if (document.hidden) return

    const frame: FrameState = {
      delta: Math.min(0.04, (now - previous) / 1000),
      time: now / 1000,
      cameraY,
      pointer,
      motion: reducedMotion ? 0 : 1
    }
    previous = now

    updateCamera(frame)
    frame.cameraY = cameraY

    const heroInView = cameraY > -viewport.worldHeight * 2.2
    emblem.setVisible(heroInView)
    gym.setVisible(heroInView)

    hammer.update(frame.delta, placement)
    emblem.update(frame, kick, flash)
    lights.update(cameraY, flash)
    gym.update(frame)
    title.update(frame)
    belt.update({
      ...frame,
      // A ponta da faixa fica a dois terços da altura da tela.
      revealY: cameraY - viewport.worldHeight * 0.16,
      released: struck || reducedMotion || scrollY > 40,
      instant: reducedMotion
    })
    particles.update(frame)

    renderer.render(scene, camera)
  }

  const swing = () => {
    if (scrollY <= innerHeight * 0.5) hammer.swing()
  }

  addEventListener(
    'pointermove',
    (event) => {
      pointerTarget.x = (event.clientX / innerWidth) * 2 - 1
      pointerTarget.y = (event.clientY / innerHeight) * 2 - 1
    },
    { passive: true }
  )

  layout()

  return {
    layout,
    swing,
    start: () => {
      previous = performance.now()
      requestAnimationFrame(render)
    },
    /** Pula a marretada e mostra tudo no lugar. */
    skipIntro: () => {
      struck = true
      title.show()
    }
  }
}
