export const random = (min: number, max: number) => min + Math.random() * (max - min)

export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value))

export const smoothstep = (value: number) => {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

/** Fração a andar neste quadro para uma aproximação suave que não depende do FPS. */
export const damp = (speed: number, delta: number) => 1 - Math.exp(-delta * speed)
