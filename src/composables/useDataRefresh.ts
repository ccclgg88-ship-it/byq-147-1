import { onMounted, onUnmounted } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'

export function useDataRefresh() {
  const store = useDashboardStore()
  let timer: ReturnType<typeof setInterval> | null = null

  onMounted(() => {
    timer = setInterval(() => {
      store.refreshData()
    }, 30000)
  })

  onUnmounted(() => {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  })
}
