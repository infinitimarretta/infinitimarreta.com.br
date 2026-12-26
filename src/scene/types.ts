/** Medidas da tela e a conversão de pixels para unidades da cena. */
export interface Viewport {
  width: number
  height: number
  aspect: number
  /** Altura visível no plano z = 0. */
  worldHeight: number
  portrait: boolean
}

/** Posição e escala do emblema no hero. */
export interface Placement {
  x: number
  y: number
  scale: number
}

export interface FrameState {
  delta: number
  time: number
  cameraY: number
  /** Ponteiro suavizado, de -1 a 1. */
  pointer: { x: number; y: number }
  /** 0 quando a pessoa pede menos movimento; multiplica as animações. */
  motion: 0 | 1
}
