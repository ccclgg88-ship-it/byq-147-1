<template>
  <div class="panel">
    <div class="title-bar">组织架构分布</div>
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { useDashboardStore } from '@/stores/dashboard'

const store = useDashboardStore()
const chartRef = ref<HTMLDivElement>()
let chartInstance: echarts.ECharts | null = null

const colorScheme = ['#00d4ff', '#0ea5e9', '#2563eb', '#7c3aed', '#a855f7', '#ec4899', '#10b981', '#f59e0b']

function buildSunburstData(data: any[], parentIndex: number = 0): any[] {
  if (!data || data.length === 0) return []
  return data.map((item: any, index: number) => {
    const colorIdx = (parentIndex + index) % colorScheme.length
    const node: any = {
      name: item.name,
      value: item.value || 0,
      code: item.code,
      head: item.head,
      itemStyle: {
        color: colorScheme[colorIdx]
      }
    }
    if (item.children && item.children.length > 0) {
      node.children = buildSunburstData(item.children, parentIndex + index + 1)
    }
    return node
  })
}

function getTotalValue(data: any[]): number {
  if (!data || data.length === 0) return 0
  return data.reduce((sum: number, item: any) => sum + (item.value || 0), 0)
}

function getOption(): echarts.EChartsOption {
  const data = store.orgData
  const total = getTotalValue(data)
  const sunburstData = buildSunburstData(data)

  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      borderColor: 'rgba(255, 255, 255, 0.1)',
      textStyle: {
        color: '#fff',
        fontSize: 13
      },
      formatter: (params: any) => {
        const d = params.data
        if (!d) return ''
        const pct = total > 0 ? ((d.value / total) * 100).toFixed(1) : '0.0'
        return `<div style="padding:4px 2px">
          <div style="font-weight:bold;margin-bottom:4px">${d.name}</div>
          <div>负责人：${d.head || '-'}</div>
          <div>人数：${d.value}</div>
          <div>占比：${pct}%</div>
        </div>`
      }
    },
    series: [
      {
        type: 'sunburst',
        data: sunburstData,
        radius: ['15%', '90%'],
        center: ['50%', '55%'],
        sort: null,
        emphasis: {
          focus: 'ancestor'
        },
        levels: [
          {},
          {
            r0: '15%',
            r: '40%',
            itemStyle: {
              borderWidth: 2,
              borderColor: 'rgba(0, 0, 0, 0.3)'
            },
            label: {
              rotate: 'tangential',
              fontSize: 13,
              color: '#fff',
              fontWeight: 'bold'
            }
          },
          {
            r0: '40%',
            r: '65%',
            itemStyle: {
              borderWidth: 1,
              borderColor: 'rgba(0, 0, 0, 0.2)'
            },
            label: {
              rotate: 'tangential',
              fontSize: 11,
              color: '#fff'
            }
          },
          {
            r0: '65%',
            r: '90%',
            itemStyle: {
              borderWidth: 1,
              borderColor: 'rgba(0, 0, 0, 0.15)'
            },
            label: {
              position: 'outside',
              fontSize: 10,
              color: 'rgba(255,255,255,0.7)',
              padding: 3,
              silent: false,
              rotate: 0
            }
          }
        ]
      }
    ]
  }
}

function initChart() {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value, null, { renderer: 'canvas' })
  chartInstance.setOption(getOption())

  chartInstance.on('click', (params: any) => {
    const code = params.data?.code
    if (!code) return
    if (store.activeDepartment === code) {
      store.setActiveDepartment(null)
    } else {
      store.setActiveDepartment(code)
    }
  })
}

function updateHighlight() {
  if (!chartInstance) return
  chartInstance.dispatchAction({
    type: 'downplay',
    seriesIndex: 0
  })
  if (store.activeDepartment) {
    chartInstance.dispatchAction({
      type: 'highlight',
      seriesIndex: 0,
      name: store.activeDepartmentName || ''
    })
  }
}

function handleResize() {
  chartInstance?.resize()
}

watch(
  () => store.orgData,
  () => {
    if (!chartInstance) return
    chartInstance.setOption(getOption(), true)
    updateHighlight()
  },
  { deep: true }
)

watch(
  () => store.activeDepartment,
  () => {
    updateHighlight()
  }
)

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})
</script>

<style scoped>
.panel {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: transparent;
}

.title-bar {
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0;
}

.chart-container {
  flex: 1;
  min-height: 0;
}
</style>
