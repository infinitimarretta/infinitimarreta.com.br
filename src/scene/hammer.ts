import * as THREE from 'three'
import { createLeather } from './materials'
import type { Placement } from './types'

const IMPACT_TIME = 0.7
const SWING_TIME = 1.5

const HEAD_OUTLINE = [
  [-0.52, -0.86],
  [0.52, -0.86],
  [0.6, -0.7],
  [0.6, -0.42],
  [0.44, -0.3],
  [0.44, 0.3],
  [0.6, 0.42],
  [0.6, 0.7],
  [0.52, 0.86],
  [-0.52, 0.86],
  [-0.6, 0.7],
  [-0.6, 0.42],
  [-0.44, 0.3],
  [-0.44, -0.3],
  [-0.6, -0.42],
  [-0.6, -0.7]
] as const

const createHead = () => {
  const shape = new THREE.Shape(HEAD_OUTLINE.map(([x, y]) => new THREE.Vector2(x, y)))
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.8,
    bevelEnabled: true,
    bevelSize: 0.06,
    bevelThickness: 0.07,
    bevelSegments: 4
  })
  geometry.translate(0, 0, -0.4)
  const head = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color: 0x6a6461, roughness: 0.32, metalness: 1 })
  )
  head.position.x = -5
  return head
}

const createRod = (
  radii: [number, number],
  length: number,
  x: number,
  material: THREE.Material
) => {
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(...radii, length, 24), material)
  rod.rotation.z = Math.PI / 2
  rod.position.x = x
  return rod
}

/** A marreta gira pela ponta do cabo; `onImpact` dispara quando a cabeça encosta. */
export const createHammer = (scene: THREE.Scene, onImpact: () => void) => {
  const group = new THREE.Group()
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a4522, roughness: 0.55 })
  group.add(
    createHead(),
    createRod([0.13, 0.17], 5.6, -2.4, wood),
    createRod([0.19, 0.19], 1.5, -0.3, createLeather())
  )
  group.visible = false

  const wave = new THREE.Mesh(
    new THREE.RingGeometry(0.93, 1, 96),
    new THREE.MeshBasicMaterial({
      color: 0xffd9cc,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  )
  scene.add(group, wave)

  let elapsed = -1
  let landed = false
  let waveProgress = 1

  const angleAt = (time: number) => {
    if (time < IMPACT_TIME) return -2.35 + 1.62 * (time / IMPACT_TIME) ** 3
    const after = time - IMPACT_TIME
    const rebound = Math.sin(Math.min(after * 7, 1.57)) * 0.16
    return -0.73 - rebound - Math.max(0, after - 0.3) ** 2 * 6
  }

  return {
    swing: () => {
      if (elapsed >= 0) return
      elapsed = 0
      landed = false
      group.visible = true
    },
    startWave: (x: number, y: number) => {
      waveProgress = 0
      wave.position.set(x, y, 0.6)
    },
    update: (delta: number, { x, y, scale }: Placement) => {
      if (elapsed >= 0) {
        elapsed += delta
        if (elapsed >= IMPACT_TIME && !landed) {
          landed = true
          onImpact()
        }
        group.position.set(x + 4.35 * scale, y - 1.75 * scale, 0.35)
        group.scale.setScalar(scale)
        group.rotation.z = angleAt(elapsed)
        if (elapsed > SWING_TIME) {
          group.visible = false
          elapsed = -1
        }
      }

      if (waveProgress < 1) {
        waveProgress += delta * 1.5
        wave.scale.setScalar(0.3 + (1 - (1 - Math.min(1, waveProgress)) ** 3) * 7)
        wave.material.opacity = Math.max(0, 1 - waveProgress) * 0.8
      }
    }
  }
}
