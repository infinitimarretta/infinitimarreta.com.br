import * as THREE from 'three'

type Draw = (context: CanvasRenderingContext2D, width: number, height: number) => void

export const canvasTexture = (width: number, height: number, draw: Draw, srgb = true) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!, width, height)

  const texture = new THREE.CanvasTexture(canvas)
  if (srgb) texture.encoding = THREE.sRGBEncoding
  texture.anisotropy = 8
  return texture
}

export const radialTexture = (inner: string, middle: string) =>
  canvasTexture(256, 256, (context) => {
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128)
    gradient.addColorStop(0, inner)
    gradient.addColorStop(0.4, middle)
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 256, 256)
  })

export const glowSprite = (map: THREE.Texture, size: number, opacity: number) => {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      opacity
    })
  )
  sprite.scale.set(size, size, 1)
  return sprite
}
