interface FitOptions {
  /** Limite de altura da fonte, em px. */
  maxSize?: () => number
}

/** Ajusta a fonte para o texto ocupar a fração da tela indicada em `data-fit`. */
export const fitText = (element: HTMLElement, { maxSize }: FitOptions = {}) => {
  const ratio = Number(element.dataset.fit ?? 1)

  const fit = () => {
    element.style.fontSize = '100px'
    const range = document.createRange()
    range.selectNodeContents(element)
    const { width } = range.getBoundingClientRect()
    if (!width) return
    const size = ((innerWidth * ratio) / width) * 100
    element.style.fontSize = `${Math.min(size, maxSize?.() ?? Infinity)}px`
  }

  fit()
  document.fonts.ready.then(fit)
  addEventListener('resize', fit)
}
