import * as THREE from 'three'
import { glyphs } from './glyphs'
import { clamp, damp, random } from './math'
import type { FrameState, Placement, Viewport } from './types'

const LETTER_GAP = 0.06
const UNITS = 1000

interface Letter {
  mesh: THREE.Mesh
  word: Word
  x: number
  /** Molas da pancada: profundidade e as duas rotações. */
  z: number
  velocityZ: number
  roll: number
  velocityRoll: number
  pitch: number
  velocityPitch: number
  /** Tempo até a onda da pancada chegar aqui; negativo quando não há onda. */
  delay: number
  visible: boolean
}

interface Word {
  group: THREE.Group
  letters: Letter[]
  /** Largura com a altura da maiúscula valendo 1. */
  width: number
  home: { x: number; y: number; z: number; unitsPerPixel: number }
}

const parseGlyph = (path: string) => {
  const contours: THREE.Path[] = []
  let contour = new THREE.Path()
  for (const [, command, args] of path.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const [a = 0, b = 0, c = 0, d = 0] = args!
      .trim()
      .split(/\s+/)
      .map((n) => Number(n) / UNITS)
    if (command === 'M') {
      contour = new THREE.Path()
      contours.push(contour)
      contour.moveTo(a, b)
    } else if (command === 'L') contour.lineTo(a, b)
    else if (command === 'Q') contour.quadraticCurveTo(a, b, c, d)
  }
  return contours
}

const createGlyphGeometry = (character: string) => {
  const { width, path } = glyphs[character]!
  const [outline, ...holes] = parseGlyph(path)
  const shape = new THREE.Shape()
  shape.curves = outline!.curves
  shape.holes = holes
  return new THREE.ShapeGeometry(shape, 10).translate(-width / UNITS / 2, -0.5, 0)
}

/** Branco em repouso; com o mouse, um foco de luz segue o cursor e o resto baixa um pouco. */
const createSpotlightMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      center: { value: new THREE.Vector2() },
      radius: { value: 1 },
      strength: { value: 0 }
    },
    vertexShader: `
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec2 center;
      uniform float radius, strength;

      void main() {
        float distanceToLight = distance(gl_FragCoord.xy, center) / radius;
        float shade = strength * smoothstep(0.15, 1.0, distanceToLight);
        gl_FragColor = vec4(mix(vec3(1.0), vec3(0.88, 0.872, 0.868), shade), 1.0);
      }
    `
  })

export const createTitle = (
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  cameraDistance: number
) => {
  const material = createSpotlightMaterial()
  const { center, radius, strength } = material.uniforms as {
    center: { value: THREE.Vector2 }
    radius: { value: number }
    strength: { value: number }
  }
  const geometries = new Map<string, THREE.BufferGeometry>()
  const mouse = { x: 0, y: 0, inside: false }

  const createWord = (text: string): Word => {
    const word: Word = {
      group: new THREE.Group(),
      letters: [],
      width: 0,
      home: { x: 0, y: 0, z: 0, unitsPerPixel: 1 }
    }
    let cursor = 0
    for (const character of text) {
      if (!geometries.has(character)) geometries.set(character, createGlyphGeometry(character))
      const width = glyphs[character]!.width / UNITS
      const mesh = new THREE.Mesh(geometries.get(character), material)
      word.group.add(mesh)
      word.letters.push({
        mesh,
        word,
        x: cursor + width / 2,
        z: 0,
        velocityZ: 0,
        roll: 0,
        velocityRoll: 0,
        pitch: 0,
        velocityPitch: 0,
        delay: -1,
        visible: false
      })
      cursor += width + LETTER_GAP
    }
    word.width = cursor - LETTER_GAP
    for (const letter of word.letters) letter.x -= word.width / 2
    scene.add(word.group)
    return word
  }

  // "Infiniti" em duas metades: ao rolar no celular, cada uma sai para um lado.
  const firstHalf = createWord('INFI')
  const secondHalf = createWord('NITI')
  const bottomWord = createWord('MARRETTA')
  const words = [firstHalf, secondHalf, bottomWord]
  const letters = words.flatMap((word) => word.letters)
  const topWidth = firstHalf.width + secondHalf.width + LETTER_GAP

  let viewport: Viewport
  let sideBySide = false

  /** Posiciona o centro da palavra em pixels da tela, com `size` px de altura. */
  const place = (word: Word, x: number, y: number, size: number, z: number) => {
    const unitsPerPixel =
      ((viewport.worldHeight / viewport.height) * (cameraDistance - z)) / cameraDistance
    word.group.scale.setScalar(size * unitsPerPixel)
    word.home = {
      x: (x - viewport.width / 2) * unitsPerPixel,
      y: (viewport.height / 2 - y) * unitsPerPixel,
      z,
      unitsPerPixel
    }
  }

  const placeTopWord = (left: number, y: number, size: number, z: number) => {
    const width = topWidth * size
    place(firstHalf, left + (firstHalf.width * size) / 2, y, size, z)
    place(secondHalf, left + width - (secondHalf.width * size) / 2, y, size, z)
  }

  /** Retrato: Infiniti em cima, emblema no meio, Marretta embaixo. */
  const layoutStacked = (actionsTop: number): Placement => {
    const { width, height, worldHeight } = viewport
    const unit = worldHeight / height
    const top = 84
    const available = actionsTop - 26 - top
    const topSize = Math.min((width * 0.9) / topWidth, available * 0.2)
    const bottomSize = Math.min((width * 0.92) / (bottomWord.width * 1.04), available * 0.2)
    const gap = available * 0.035
    const emblem = Math.min(
      width * 0.94,
      available - topSize - bottomSize - gap * 2 + bottomSize * 0.3
    )

    placeTopWord((width - topWidth * topSize) / 2, top + topSize / 2, topSize, 0)
    place(bottomWord, width / 2, actionsTop - 26 - bottomSize / 2, bottomSize, 1.1)
    return {
      x: 0,
      y: (height / 2 - (top + topSize + gap + emblem / 2)) * unit,
      scale: (emblem * unit) / 5.36
    }
  }

  /** Paisagem: nome à esquerda, com as duas linhas na mesma largura, e emblema à direita. */
  const layoutSideBySide = (actionsTop: number): Placement => {
    const { width, height, worldHeight } = viewport
    const unit = worldHeight / height
    const margin = Math.max(width * 0.05, 18)
    const bottom = actionsTop - height * 0.055
    const gap = height * 0.055
    const textWidth = Math.min(
      width * 0.5,
      (bottom - height * 0.3 - gap) / (1 / topWidth + 1 / bottomWord.width)
    )
    const topSize = textWidth / topWidth
    const bottomSize = textWidth / bottomWord.width

    placeTopWord(margin, bottom - bottomSize - gap - topSize / 2, topSize, 0.1)
    place(bottomWord, margin + textWidth / 2, bottom - bottomSize / 2, bottomSize, 0.1)

    const top = 92
    const floor = actionsTop - height * 0.03
    const left = margin + textWidth + width * 0.035
    const space = width - margin - left
    const emblem = Math.min(space, floor - top)
    return {
      x: (left + space / 2 - width / 2) * unit,
      y: (height / 2 - (top + floor) / 2) * unit,
      scale: (emblem * unit) / 5.36
    }
  }

  const updateSpotlight = (delta: number) => {
    const ratio = renderer.getPixelRatio()
    const follow = damp(14, delta)
    center.value.x += (mouse.x * ratio - center.value.x) * follow
    center.value.y += ((viewport.height - mouse.y) * ratio - center.value.y) * follow
    strength.value += (Number(mouse.inside) - strength.value) * damp(6, delta)
    radius.value = Math.max(300, viewport.width * 0.3) * ratio
  }

  /** Para que lado a palavra sai ao rolar: -1 esquerda, 1 direita, 0 fica. */
  const exitSide = (word: Word) => {
    if (sideBySide) return word === bottomWord ? 0 : -0.5
    if (word === firstHalf) return -1
    return word === secondHalf ? 1 : 0
  }

  const updateWord = (word: Word, { cameraY, pointer, motion }: FrameState) => {
    const { worldHeight, height } = viewport
    const scrolled = -cameraY / ((worldHeight / height) * 0.6)
    const progress = clamp(scrolled / height, 0, 1.4)
    const side = exitSide(word)
    const { x, y, z, unitsPerPixel } = word.home

    word.group.visible = progress < 1.3
    word.group.position.set(
      x + side * progress * worldHeight * 0.45 * motion,
      y + cameraY + scrolled * unitsPerPixel,
      z
    )
    word.group.rotation.set(
      -motion * pointer.y * 0.02 + (side ? 0 : -progress * 0.5 * motion),
      motion * pointer.x * 0.035 + side * progress * 0.3 * motion,
      0
    )
  }

  const impact = (letter: Letter, motion: number) => {
    const scale = letter.word.group.scale.x
    if (letter.visible) {
      letter.velocityZ = -7.5
      letter.velocityRoll += random(-9, 9)
      letter.velocityPitch += random(-9, 9)
      return
    }
    letter.visible = true
    if (!motion) return
    letter.z = 5.5 / scale
    letter.velocityZ = -34 / scale
    letter.roll = random(-0.9, 0.9)
    letter.pitch = random(-0.7, 0.7)
  }

  const updateLetter = (letter: Letter, { delta, motion }: FrameState) => {
    if (letter.delay >= 0) {
      letter.delay -= delta
      if (letter.delay < 0) impact(letter, motion)
    }

    // Dois passos por quadro deixam as molas estáveis quando o FPS cai.
    const step = delta / 2
    for (let i = 0; i < 2; i++) {
      letter.velocityZ += (-letter.z * 150 - letter.velocityZ * 15) * step
      letter.z += letter.velocityZ * step
      letter.velocityRoll += (-letter.roll * 120 - letter.velocityRoll * 9) * step
      letter.roll += letter.velocityRoll * step
      letter.velocityPitch += (-letter.pitch * 120 - letter.velocityPitch * 9) * step
      letter.pitch += letter.velocityPitch * step
    }

    letter.mesh.visible = letter.visible
    letter.mesh.position.set(letter.x, 0, letter.z)
    letter.mesh.rotation.set(letter.pitch, letter.roll, 0)
  }

  addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return
      if (viewport && strength.value < 0.02)
        center.value
          .set(event.clientX, viewport.height - event.clientY)
          .multiplyScalar(renderer.getPixelRatio())
      Object.assign(mouse, { x: event.clientX, y: event.clientY, inside: true })
    },
    { passive: true }
  )
  document.documentElement.addEventListener('pointerleave', () => (mouse.inside = false))

  return {
    /** Encaixa as palavras entre o menu e os botões e devolve o lugar que sobra para o emblema. */
    layout: (view: Viewport, actionsTop: number): Placement => {
      viewport = view
      sideBySide = !view.portrait
      return view.portrait ? layoutStacked(actionsTop) : layoutSideBySide(actionsTop)
    },
    show: () => {
      for (const letter of letters) letter.visible = true
    },
    /** A pancada se espalha a partir do ponto de impacto. */
    slam: (x: number, y: number) => {
      for (const letter of letters) {
        const { home, group } = letter.word
        letter.delay = Math.hypot(home.x + letter.x * group.scale.x - x, home.y - y) * 0.035
      }
    },
    update: (frame: FrameState) => {
      updateSpotlight(frame.delta)
      for (const word of words) updateWord(word, frame)
      for (const letter of letters) updateLetter(letter, frame)
    }
  }
}
