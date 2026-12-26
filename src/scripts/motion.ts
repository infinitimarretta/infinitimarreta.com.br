export const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

/** Roda o callback agora e, no máximo uma vez por quadro, ao rolar ou redimensionar. */
export const onScrollFrame = (callback: () => void) => {
  let queued = false
  const schedule = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      callback()
    })
  }

  callback()
  document.fonts.ready.then(callback)
  addEventListener('scroll', schedule, { passive: true })
  addEventListener('resize', schedule)
}
