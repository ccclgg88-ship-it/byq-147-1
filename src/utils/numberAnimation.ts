export function animateNumber(
  el: HTMLElement,
  from: number,
  to: number,
  duration: number = 800,
  decimal: number = 0
) {
  const startTime = performance.now()
  const diff = to - from

  function update(currentTime: number) {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    const current = from + diff * eased

    if (decimal > 0) {
      el.textContent = current.toFixed(decimal)
    } else {
      el.textContent = Math.round(current).toLocaleString()
    }

    if (progress < 1) {
      requestAnimationFrame(update)
    }
  }

  requestAnimationFrame(update)
}

export function formatNumber(num: number): string {
  return num.toLocaleString()
}
