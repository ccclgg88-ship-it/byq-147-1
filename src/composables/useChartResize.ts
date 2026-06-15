import { onMounted, onUnmounted, type Ref } from 'vue'
import type { EChartsType } from 'echarts/core'

export function useChartResize(chartRefs: Ref<(EChartsType | null)[]>) {
  function handleResize() {
    chartRefs.value.forEach(chart => {
      if (chart) {
        chart.resize()
      }
    })
  }

  onMounted(() => {
    window.addEventListener('resize', handleResize)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
  })

  return { handleResize }
}
