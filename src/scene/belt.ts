import * as THREE from 'three'
import { clamp, damp, smoothstep } from './math'
import { canvasTexture, glowSprite, radialTexture } from './textures'
import type { Placement } from './types'

interface BeltLayout extends Placement {
  /** Até onde a faixa desce, em unidades da cena. */
  length: number
  /** Alturas em que a cor muda, da branca à preta. */
  colorStops: number[]
  /** Altura da tarja vermelha da faixa preta. */
  tipY: number
  /** Desvio lateral da faixa conforme a distância percorrida. */
  sway: (distance: number) => number
}

const LOOP_POINTS = 48
const linearColor = (color: string) => new THREE.Color(color).convertSRGBToLinear()
const BELT_COLORS = ['#f6f2ee', '#1450d2', '#7426b8', '#6e3a1c', '#1c1717'].map(linearColor)
const TIP_COLOR = linearColor('#e81a0b')

type Point = [number, number]

/**
 * O 8: dois arcos de raio constante ligados por retas, para a faixa nunca dobrar sobre si.
 * Recebe um ângulo de 0 a 2π e devolve o ponto, com a base em y = 0.
 */
const createEight = () => {
  const bottomRadius = 0.3
  const topRadius = 0.24
  const centers = 1.26 - bottomRadius - topRadius
  const tilt = Math.acos((bottomRadius + topRadius) / centers)
  const arc = Math.PI - tilt
  const bottomLength = arc * bottomRadius
  const topLength = 2 * arc * topRadius
  const straight = Math.sqrt(centers ** 2 - (bottomRadius + topRadius) ** 2)
  const total = 2 * bottomLength + 2 * straight + topLength

  const bottom = (angle: number): Point => [
    bottomRadius * Math.sin(angle),
    bottomRadius - bottomRadius * Math.cos(angle)
  ]
  const top = (angle: number): Point => [
    topRadius * Math.sin(angle),
    bottomRadius + centers - topRadius * Math.cos(angle)
  ]
  const mix = (a: Point, b: Point, t: number): Point => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t
  ]

  const pointAt = (angle: number): Point => {
    let distance = (angle / (Math.PI * 2)) * total
    if (distance < bottomLength) return bottom(distance / bottomRadius)
    distance -= bottomLength
    if (distance < straight) return mix(bottom(arc), top(-tilt), distance / straight)
    distance -= straight
    if (distance < topLength) return top(-tilt - distance / topRadius)
    distance -= topLength
    if (distance < straight) return mix(top(tilt), bottom(-arc), distance / straight)
    return bottom(-arc + (distance - straight) / bottomRadius)
  }

  // Começa um pouco antes da base, para a ponta ficar escondida sob a saída.
  const start = ((-0.7 * bottomRadius) / total) * Math.PI * 2
  return { pointAt, start, sweep: Math.PI * 2 - start }
}

const eight = createEight()

const createPath = ({ x, y, scale, length, sway }: BeltLayout, cameraDistance: number) => {
  // Compensa a perspectiva: a faixa passa na frente e pareceria deslocada.
  const centerX = x - (x * 0.22 * scale) / cameraDistance
  const baseY = y - 0.1 * scale - 0.63 * scale
  const exitX = centerX + 0.44 * scale
  const points: THREE.Vector3[] = []

  for (let i = 0; i <= LOOP_POINTS; i++) {
    const angle = eight.start + (eight.sweep * i) / LOOP_POINTS
    const [px, py] = eight.pointAt(angle)
    points.push(
      new THREE.Vector3(
        centerX + px * scale,
        baseY + py * scale,
        (0.5 + 0.16 * Math.sin(angle) + 0.1 * smoothstep(angle - 5)) * scale
      )
    )
  }

  // Saída: um quarto de volta e a descida.
  for (let i = 1; i <= 5; i++) {
    const angle = (i * Math.PI) / 10
    points.push(
      new THREE.Vector3(
        centerX + (0.08 + 0.36 * Math.sin(angle)) * scale,
        baseY - 0.36 * (1 - Math.cos(angle)) * scale,
        0.6 * scale
      )
    )
  }
  points.push(new THREE.Vector3(exitX, baseY - 0.7 * scale, 0.58 * scale))

  for (let py = baseY - 1.1 * scale; py > -length; py -= 0.8) {
    const distance = baseY - py
    const blend = x ? smoothstep((distance - 0.6) / 2) : Math.min(1, distance / 5)
    points.push(
      new THREE.Vector3(
        exitX * (1 - blend) + blend * sway(distance),
        py,
        0.55 * scale + Math.sin(distance * 0.7) * 0.5 * blend
      )
    )
  }
  return { points, baseY }
}

const createRibbon = (layout: BeltLayout, cameraDistance: number) => {
  const { scale, colorStops, tipY } = layout
  const { points, baseY } = createPath(layout, cameraDistance)
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal')
  const segments = Math.round(points.length * 11)
  const loopEnd = Math.round(segments * (LOOP_POINTS / (points.length - 1)))
  const halfWidth = 0.15 * scale
  const halfThickness = 0.022 * scale
  const forward = new THREE.Vector3(0, 0, 1)

  const samples: THREE.Vector3[] = []
  const positions: number[] = []
  const uvs: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  let traveled = 0

  for (let i = 0; i <= segments; i++) {
    const point = curve.getPoint(i / segments)
    const tangent = curve.getTangent(i / segments)
    const previous = samples.at(-1)
    if (previous) traveled += point.distanceTo(previous)
    samples.push(point)

    const drop = Math.max(0, baseY - point.y)
    const angle = eight.start + (eight.sweep * i) / loopEnd
    const width = halfWidth * (0.7 + 0.3 * smoothstep((angle - eight.start) / 0.7))
    const twist =
      i < loopEnd
        ? 0.5 + 0.35 * Math.sin(angle)
        : 0.5 * Math.max(0, 1 - drop / 3) + Math.sin(drop * 0.62) * 1.05 * Math.min(1, drop / 3)

    const side = new THREE.Vector3(-tangent.y, tangent.x, 0)
      .normalize()
      .multiplyScalar(Math.cos(twist))
      .addScaledVector(forward, Math.sin(twist))
    side.addScaledVector(tangent, -side.dot(tangent)).normalize()
    const up = tangent.clone().cross(side)

    const corner = (a: number, b: number) =>
      point
        .clone()
        .addScaledVector(side, a * width)
        .addScaledVector(up, b * halfThickness)
    const corners = [corner(-1, 1), corner(1, 1), corner(1, -1), corner(-1, -1)]

    const passed = i > loopEnd ? colorStops.findIndex((stop) => point.y >= stop) : 0
    const beltColor = BELT_COLORS[passed < 0 ? colorStops.length : passed]!
    const color = point.y < tipY && point.y > tipY - 1.3 ? TIP_COLOR : beltColor

    // Cada face da faixa tem vértices próprios, para as quinas ficarem marcadas.
    for (let face = 0; face < 4; face++) {
      for (const [vertex, u] of [
        [corners[face]!, 0],
        [corners[(face + 1) % 4]!, 1]
      ] as const) {
        positions.push(vertex.x, vertex.y, vertex.z)
        uvs.push(face % 2 ? 0.02 : u, traveled * 2.4)
        colors.push(color.r, color.g, color.b)
      }
      if (i < segments) {
        const a = i * 8 + face * 2
        indices.push(a, a + 1, a + 8, a + 1, a + 9, a + 8)
      }
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return { geometry, samples, segments, loopEnd }
}

const createWeave = () => {
  const texture = canvasTexture(128, 128, (context) => {
    context.fillStyle = '#fff'
    context.fillRect(0, 0, 128, 128)
    context.fillStyle = 'rgba(0,0,0,.34)'
    for (let x = 0; x < 128; x += 14) context.fillRect(x, 0, 2.5, 128)
    context.fillStyle = 'rgba(0,0,0,.09)'
    for (let y = 0; y < 128; y += 4) context.fillRect(0, y, 128, 2)
  })
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  return texture
}

/** Fita contínua que forma o 8 do emblema e desce até o fim da página. */
export const createBelt = (scene: THREE.Scene, cameraDistance: number) => {
  const mesh = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshStandardMaterial({
      map: createWeave(),
      vertexColors: true,
      roughness: 0.72,
      metalness: 0,
      envMapIntensity: 0.38,
      side: THREE.DoubleSide
    })
  )
  mesh.frustumCulled = false

  const tip = glowSprite(radialTexture('rgba(255,240,225,1)', 'rgba(255,70,30,.35)'), 1.5, 1)
  const tipLight = new THREE.PointLight(0xff5a30, 1, 5, 2)
  scene.add(mesh, tip, tipLight)

  let ribbon: Omit<ReturnType<typeof createRibbon>, 'geometry'> = {
    samples: [],
    segments: 0,
    loopEnd: 0
  }
  let growth = 0
  let drawn = 0

  return {
    layout: (layout: BeltLayout) => {
      const { geometry, ...rest } = createRibbon(layout, cameraDistance)
      mesh.geometry.dispose()
      mesh.geometry = geometry
      ribbon = rest
    },
    /** Desenrola até `revealY`; antes de `released`, a faixa ainda não existe. */
    update: ({
      delta,
      time,
      revealY,
      released,
      instant
    }: {
      delta: number
      time: number
      revealY: number
      released: boolean
      instant: boolean
    }) => {
      const { samples, segments, loopEnd } = ribbon
      if (released) growth = Math.min(1, growth + delta * 0.75)

      let target = loopEnd
      while (target < segments && samples[target]!.y > revealY) target++

      const eased = 1 - (1 - growth) ** 3
      drawn += (target * eased - drawn) * (instant ? 1 : damp(8, delta))
      const index = clamp(Math.floor(drawn), 0, segments)
      mesh.geometry.setDrawRange(0, index * 24)

      const end = samples[index]
      if (!end) return
      tip.position.set(end.x, end.y, end.z + 0.12)
      tipLight.position.set(end.x, end.y, end.z + 1)
      tip.material.opacity = growth > 0.02 ? 0.75 + 0.25 * Math.sin(time * 7) : 0
    }
  }
}
