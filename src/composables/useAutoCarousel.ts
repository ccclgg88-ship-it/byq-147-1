import { ref, onMounted, onUnmounted } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'

export function useAutoCarousel() {
  const store = useDashboardStore()
  let timer: ReturnType<typeof setInterval> | null = null

  function startCarousel() {
    stopCarousel()
    timer = setInterval(() => {
      store.nextCarousel()
    }, 15000)
  }

  function stopCarousel() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  onMounted(() => {
    if (store.carouselMode) {
      startCarousel()
    }
  })

  onUnmounted(() => {
    stopCarousel()
  })

  return { startCarousel, stopCarousel }
}
