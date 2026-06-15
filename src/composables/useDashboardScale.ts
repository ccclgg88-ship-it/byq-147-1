import { ref, onMounted, onUnmounted } from 'vue'

export function useDashboardScale() {
  const scale = ref(1)
  const containerRef = ref<HTMLElement | null>(null)

  function updateScale() {
    const designWidth = 1920
    const designHeight = 1080
    const scaleX = window.innerWidth / designWidth
    const scaleY = window.innerHeight / designHeight
    scale.value = Math.min(scaleX, scaleY)

    if (containerRef.value) {
      containerRef.value.style.transform = `scale(${scale.value})`
      containerRef.value.style.transformOrigin = 'left top'
    }
  }

  onMounted(() => {
    updateScale()
    window.addEventListener('resize', updateScale)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', updateScale)
  })

  return { scale, containerRef, updateScale }
}
