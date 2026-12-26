import * as THREE from 'three'
import { random } from './math'
import { radialTexture } from './textures'
import type { FrameState } from './types'

const SPARK_COUNT = 200

const createPoints = (
  positions: Float32Array,
  map: THREE.Texture,
  size: number,
  color: number,
  opacity: number
) => {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const points = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size,
      map,
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  )
  points.frustumCulled = false
  return points
}

/** Pó de magnésio que flutua na página toda e as faíscas da pancada. */
export const createParticles = (scene: THREE.Scene) => {
  const dustCount = innerWidth < 700 ? 260 : 520
  const dustPositions = new Float32Array(dustCount * 3)
  const dustVelocities = new Float32Array(dustCount * 3)
  const sparkPositions = new Float32Array(SPARK_COUNT * 3).fill(99)
  const sparkVelocities = new Float32Array(SPARK_COUNT * 3)

  for (let i = 0; i < dustCount; i++)
    dustPositions.set([random(-8, 8), random(-5, 5), random(-5, 5)], i * 3)

  const dot = radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,.3)')
  const dust = createPoints(dustPositions, dot, 0.075, 0xffd8cc, 0.6)
  const sparks = createPoints(sparkPositions, dot, 0.15, 0xff8a55, 0)
  scene.add(dust, sparks)

  return {
    burst: (x: number, y: number, pushFrom: { x: number; y: number }) => {
      for (let i = 0; i < SPARK_COUNT; i++) {
        sparkPositions.set([x + random(-0.2, 0.2), y, random(-0.1, 0.5)], i * 3)
        const angle = random(0, Math.PI * 2)
        const speed = random(1, 7)
        sparkVelocities.set(
          [Math.cos(angle) * speed, Math.abs(Math.sin(angle)) * speed * 0.9 - 1, random(-2, 5)],
          i * 3
        )
      }
      sparks.material.opacity = 1

      for (let i = 0; i < dustCount; i++) {
        const dx = dustPositions[i * 3]! - pushFrom.x
        const dy = dustPositions[i * 3 + 1]! - pushFrom.y
        const force = 5 / (Math.hypot(dx, dy) + 0.5) ** 2
        dustVelocities[i * 3]! += dx * force
        dustVelocities[i * 3 + 1]! += dy * force
      }
    },
    update: ({ delta, time, cameraY, motion }: FrameState) => {
      for (let i = 0; i < dustCount; i++) {
        const x = i * 3
        const y = x + 1
        dustVelocities[x]! *= 0.965
        dustVelocities[y]! *= 0.965
        dustPositions[x]! += (dustVelocities[x]! + Math.sin(time * 0.3 + i) * 0.05 * motion) * delta
        dustPositions[y]! += (dustVelocities[y]! + 0.07 * motion) * delta
        // O pó acompanha a câmera: o que sai por um lado volta pelo outro.
        if (dustPositions[y]! > cameraY + 5) dustPositions[y]! -= 10
        if (dustPositions[y]! < cameraY - 5) dustPositions[y]! += 10
      }
      dust.geometry.attributes.position!.needsUpdate = true

      if (sparks.material.opacity <= 0.01) return
      for (let i = 0; i < SPARK_COUNT * 3; i += 3) {
        sparkVelocities[i + 1]! -= 9 * delta
        for (let axis = 0; axis < 3; axis++)
          sparkPositions[i + axis]! += sparkVelocities[i + axis]! * delta
      }
      sparks.material.opacity *= Math.exp(-delta * 1.6)
      sparks.geometry.attributes.position!.needsUpdate = true
    }
  }
}
