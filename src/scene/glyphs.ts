/**
 * Contornos da fonte Anton (licença OFL), com a maiúscula em 1000 de altura.
 * Desenhar as letras na cena permite que elas voem e tremam com a marretada.
 */
export interface Glyph {
  width: number
  path: string
}

export const glyphs: Record<string, Glyph> = {
  I: { width: 193, path: 'M0 0 L0 1000 L193 1000 L193 0 Z' },
  N: {
    width: 491,
    path: 'M0 0 L0 1000 L206 1000 L298 521 L298 1000 L491 1000 L491 0 L295 0 L195 500 L195 0 Z'
  },
  F: {
    width: 400,
    path: 'M0 0 L0 1000 L400 1000 L400 805 L201 805 L201 646 L390 646 L390 453 L201 453 L201 0 Z'
  },
  T: { width: 438, path: 'M119 0 L119 808 L0 808 L0 1000 L438 1000 L438 808 L319 808 L319 0 Z' },
  M: {
    width: 780,
    path: 'M0 0 L0 1000 L305 1000 L389 390 L472 1000 L780 1000 L780 0 L597 0 L597 720 L482 0 L302 0 L181 720 L181 0 Z'
  },
  A: {
    width: 531,
    path: 'M0 0 L97 1000 L436 1000 L531 0 L341 0 L327 161 L207 161 L194 0 Z M221 321 L312 321 L268 830 L259 830 Z'
  },
  R: {
    width: 489,
    path: 'M0 0 L0 1000 L307 1000 Q384 1000 423 965 Q462 930 475 867 Q489 805 489 720 Q489 638 468 589 Q447 540 390 522 Q437 512 456 475 Q475 438 475 378 L475 0 L278 0 L278 391 Q278 435 260 446 Q242 456 202 456 L202 0 Z M203 630 L252 630 Q293 630 293 720 Q293 778 284 797 Q275 815 250 815 L203 815 Z'
  },
  E: {
    width: 413,
    path: 'M0 0 L0 1000 L400 1000 L400 807 L203 807 L203 612 L392 612 L392 424 L203 424 L203 195 L413 195 L413 0 Z'
  }
}
