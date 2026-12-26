import * as THREE from 'three'
import { createLeather, createRedLeather } from './materials'
import { random } from './math'
import { canvasTexture, radialTexture } from './textures'
import type { FrameState, Viewport } from './types'

const FLOOR_Y = -2.75

const createFloor = () => {
  const tatami = canvasTexture(1024, 1024, (context, size) => {
    context.fillStyle = '#2a1512'
    context.fillRect(0, 0, size, size)
    for (let i = 0; i < 9000; i++) {
      context.fillStyle = Math.random() > 0.5 ? 'rgba(255,200,180,.035)' : 'rgba(0,0,0,.12)'
      context.fillRect(Math.random() * size, Math.random() * size, 3, 3)
    }
    context.strokeStyle = '#070404'
    context.lineWidth = 7
    for (let i = 0; i <= 4; i++) {
      context.beginPath()
      context.moveTo(i * 256, 0)
      context.lineTo(i * 256, size)
      context.moveTo(0, i * 256)
      context.lineTo(size, i * 256)
      context.stroke()
    }
  })
  tatami.wrapS = tatami.wrapT = THREE.RepeatWrapping
  tatami.repeat.set(4, 4)

  const fade = canvasTexture(
    256,
    256,
    (context) => {
      const gradient = context.createRadialGradient(128, 128, 10, 128, 128, 126)
      gradient.addColorStop(0, '#ccc')
      gradient.addColorStop(0.5, '#888')
      gradient.addColorStop(1, '#000')
      context.fillStyle = gradient
      context.fillRect(0, 0, 256, 256)
    },
    false
  )

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 24),
    new THREE.MeshStandardMaterial({
      map: tatami,
      alphaMap: fade,
      transparent: true,
      roughness: 0.4,
      metalness: 0.25,
      depthWrite: false
    })
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = FLOOR_Y
  floor.renderOrder = 2
  return floor
}

/** Poça de luz vermelha embaixo do emblema. */
const createPool = () => {
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 9),
    new THREE.MeshBasicMaterial({
      map: radialTexture('rgba(255,80,45,.8)', 'rgba(170,20,5,.3)'),
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  )
  pool.rotation.x = -Math.PI / 2
  pool.position.y = FLOOR_Y + 0.02
  pool.renderOrder = 3
  return pool
}

const createLightShaft = () => {
  const map = canvasTexture(128, 256, (context, width, height) => {
    const image = context.createImageData(width, height)
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const v = y / height
        const distance = Math.abs(x / width - 0.5) / (0.12 + 0.36 * v)
        const alpha = Math.max(0, 1 - distance ** 2) * (1 - v) ** 1.3 * Math.min(1, v * 9)
        image.data.set([255, 205, 180, alpha * 255], (y * width + x) * 4)
      }
    context.putImageData(image, 0, 0)
  })
  const shaft = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 10),
    new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  )
  shaft.position.set(0, 1.4, -2.4)
  return shaft
}

const createBags = () => {
  const leather = createLeather()
  const redLeather = createRedLeather()
  const steel = new THREE.MeshStandardMaterial({ color: 0x8a8482, roughness: 0.35, metalness: 1 })
  const profile = [
    [0, -1.5],
    [0.36, -1.48],
    [0.46, -1.38],
    [0.48, -1.2],
    [0.47, 0],
    [0.48, 1.2],
    [0.46, 1.38],
    [0.36, 1.48],
    [0, 1.5]
  ].map(([x, y]) => new THREE.Vector2(x, y))
  const bodyGeometry = new THREE.LatheGeometry(profile, 40)

  /** `edge` é a posição horizontal: -1 é a borda esquerda da tela, 1 a direita. */
  const createBag = (edge: number, depth: number, red = false) => {
    const group = new THREE.Group()
    const body = new THREE.Mesh(bodyGeometry, red ? redLeather : leather)
    body.position.y = -4.2
    group.add(body)

    for (const y of [-3.1, -5.3]) {
      const strap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.492, 0.492, 0.13, 40, 1, true),
        red ? leather : redLeather
      )
      strap.position.y = y
      group.add(strap)
    }

    for (let i = 0; i < 4; i++) {
      const angle = i * 1.57
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 6), steel)
      chain.position.set(Math.cos(angle) * 0.2, -2.25, Math.sin(angle) * 0.2)
      chain.rotation.set(Math.sin(angle) * -0.4, 0, Math.cos(angle) * 0.4)
      group.add(chain)
    }

    const mainChain = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 4, 6), steel)
    mainChain.position.y = 0.2
    group.add(mainChain)

    return { group, edge, depth, angle: 0, velocity: 0, phase: edge * 3 }
  }

  return [
    createBag(-0.72, -3.4),
    createBag(0.74, -3, true),
    createBag(-0.98, -6.5, true),
    createBag(1.02, -7),
    createBag(-1.04, 3)
  ]
}

export const createGym = (scene: THREE.Scene, cameraDistance: number) => {
  const group = new THREE.Group()
  const pool = createPool()
  const shaft = createLightShaft()
  const bags = createBags()
  group.add(createFloor(), pool, shaft, ...bags.map((bag) => bag.group))
  scene.add(group)

  return {
    layout: ({ worldHeight, aspect, portrait }: Viewport, emblemX: number) => {
      pool.position.x = shaft.position.x = emblemX
      for (const { group: bag, edge, depth } of bags) {
        const halfWidth = (((worldHeight * (cameraDistance - depth)) / cameraDistance) * aspect) / 2
        bag.visible = !portrait
        bag.position.set(edge * halfWidth, worldHeight * 0.62 + (depth > 0 ? 2.7 : 3.15), depth)
      }
    },
    setVisible: (visible: boolean) => {
      group.visible = visible
    },
    /** A pancada balança os sacos. */
    shake: () => {
      bags.forEach((bag, index) => {
        bag.velocity += (index % 2 ? 1 : -1) * random(1, 1.8)
      })
    },
    update: ({ delta, time, motion }: FrameState) => {
      for (const bag of bags) {
        bag.velocity += (-bag.angle * 9 - bag.velocity * 0.55) * delta
        bag.angle += bag.velocity * delta
        bag.group.rotation.z = bag.angle * 0.24 + motion * Math.sin(time * 0.8 + bag.phase) * 0.022
        bag.group.rotation.x = bag.angle * 0.08
      }
    }
  }
}
