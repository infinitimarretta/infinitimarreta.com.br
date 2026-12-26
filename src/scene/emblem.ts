import * as THREE from 'three'
import { canvasTexture, glowSprite, radialTexture } from './textures'
import type { FrameState, Placement } from './types'

export const EMBLEM_RADIUS = 2.5

const HOLE_RADIUS = 1.3
const FACE_SIZE = 5.4
const TEXTURE_SIZE = 1536

/** Triângulo de cantos arredondados, traçado em um Shape ou Path. */
const traceTriangle = <T extends THREE.Path>(path: T, radius: number, corner: number): T => {
  type Point = [number, number]
  const points: Point[] = [
    [0, radius],
    [-radius * 0.98, -radius * 0.68],
    [radius * 0.98, -radius * 0.68]
  ]
  const towards = (from: Point, to: Point): Point => {
    const ratio = corner / Math.hypot(to[0] - from[0], to[1] - from[1])
    return [from[0] + (to[0] - from[0]) * ratio, from[1] + (to[1] - from[1]) * ratio]
  }

  points.forEach((point, index) => {
    const start = towards(point, points[(index + 2) % 3]!)
    const end = towards(point, points[(index + 1) % 3]!)
    if (index) path.lineTo(...start)
    else path.moveTo(...start)
    path.quadraticCurveTo(...point, ...end)
  })
  path.closePath()
  return path
}

/** Pintura da frente: vermelho gasto, os nomes das lutas e as três estrelas. */
const paintFace = (context: CanvasRenderingContext2D, size: number) => {
  const unit = size / FACE_SIZE
  const toX = (x: number) => size / 2 + x * unit
  const toY = (y: number) => size / 2 - y * unit

  context.fillStyle = '#e81a0b'
  context.fillRect(0, 0, size, size)

  context.globalAlpha = 0.16
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size
    const y = Math.random() * size
    const angle = Math.random() * Math.PI * 2
    const length = Math.random() * 60
    context.strokeStyle = i % 3 ? '#5d0500' : '#ff8a70'
    context.lineWidth = Math.random() * 2
    context.beginPath()
    context.moveTo(x, y)
    context.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length)
    context.stroke()
  }
  context.globalAlpha = 1

  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.lineJoin = 'round'
  context.strokeStyle = '#0b0909'

  const label = (text: string, x: number, y: number, rotation: number) => {
    context.save()
    context.translate(toX(x), toY(y))
    context.rotate(rotation)
    context.font = '700 128px "Barlow Condensed", sans-serif'
    context.lineWidth = 16
    context.strokeText(text, 0, 0)
    context.fillStyle = '#fff'
    context.fillText(text, 0, 0)
    context.restore()
  }

  const star = (x: number, y: number, letter: string) => {
    context.save()
    context.translate(toX(x), toY(y))
    context.beginPath()
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 ? 28 : 68
      const angle = -Math.PI / 2 + (i * Math.PI) / 5
      context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
    }
    context.closePath()
    context.lineWidth = 14
    context.stroke()
    context.fillStyle = '#fff'
    context.fill()
    context.fillStyle = '#0b0909'
    context.font = '600 38px "Instrument Sans Variable", sans-serif'
    context.fillText(letter, 0, 4)
    context.restore()
  }

  const slope = Math.atan2(EMBLEM_RADIUS * 1.68, EMBLEM_RADIUS * 0.98)
  label('JIU JITSU', -1.02, 0.24, -slope)
  label('VALE TUDO', 1.02, 0.24, slope)
  label('BOXE', -0.34, -1.29, 0)
  star(0, 1.63, 'M')
  star(-1.72, -1.3, 'M')
  star(1.72, -1.3, 'A')
}

const createTriangle = () => {
  const shape = traceTriangle(new THREE.Shape(), EMBLEM_RADIUS, 0.34)
  shape.holes.push(traceTriangle(new THREE.Path(), HOLE_RADIUS, 0.05))

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelSize: 0.07,
    bevelThickness: 0.08,
    bevelSegments: 5,
    curveSegments: 16
  })
  geometry.translate(0, 0, -0.21)

  const face = canvasTexture(TEXTURE_SIZE, TEXTURE_SIZE, paintFace)
  face.repeat.set(1 / FACE_SIZE, 1 / FACE_SIZE)
  face.offset.set(0.5, 0.5)

  return new THREE.Mesh(geometry, [
    new THREE.MeshPhysicalMaterial({
      map: face,
      roughness: 0.5,
      metalness: 0,
      envMapIntensity: 0.28,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3
    }),
    new THREE.MeshStandardMaterial({
      color: 0x9c0c03,
      roughness: 0.32,
      metalness: 0.55,
      envMapIntensity: 0.6
    })
  ])
}

const createNeon = () => {
  const outline = traceTriangle(new THREE.Path(), HOLE_RADIUS + 0.02, 0.05)
    .getPoints(20)
    .map(({ x, y }) => new THREE.Vector3(x, y, -0.3))

  return new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(outline, true, 'catmullrom', 0.1),
      220,
      0.028,
      8,
      true
    ),
    new THREE.MeshBasicMaterial({ color: 0xff5a38, toneMapped: false })
  )
}

const createRing = () => {
  const ring = new THREE.Group()
  ring.position.set(0, 0.02, -0.55)
  ring.add(
    new THREE.Mesh(
      new THREE.TorusGeometry(2.42, 0.2, 24, 140),
      new THREE.MeshStandardMaterial({ color: 0x100d0d, roughness: 0.28, metalness: 0.9 })
    )
  )
  for (const radius of [2.64, 2.2])
    ring.add(
      new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.02, 8, 140),
        new THREE.MeshBasicMaterial({ color: 0xfff2ec })
      )
    )
  return ring
}

export const createEmblem = (scene: THREE.Scene, cameraDistance: number) => {
  const group = new THREE.Group()
  const body = new THREE.Group()
  const ring = createRing()
  const halo = glowSprite(radialTexture('rgba(255,70,35,.75)', 'rgba(190,20,5,.22)'), 8.5, 0.75)
  halo.position.z = -1.6

  body.add(createTriangle(), createNeon(), ring)
  group.add(body, halo)
  scene.add(group)

  return {
    place: ({ x, y, scale }: Placement) => {
      group.position.set(x, y, 0)
      group.scale.setScalar(scale)
      // Compensa a perspectiva: o anel fica atrás e pareceria deslocado.
      ring.position.x = (0.55 * x) / cameraDistance
    },
    setVisible: (visible: boolean) => {
      group.visible = visible
    },
    update: ({ time, pointer, motion }: FrameState, kick: number, flash: number) => {
      body.rotation.y = motion * (pointer.x * 0.09 + Math.sin(time * 0.5) * 0.05)
      body.rotation.x = motion * pointer.y * 0.03 + Math.sin(time * 26) * kick * 0.05
      body.position.y = -kick * 0.16 * Math.cos(time * 20)
      halo.material.opacity = 0.7 + flash
      halo.scale.setScalar(8.5 + flash * 4)
    }
  }
}
