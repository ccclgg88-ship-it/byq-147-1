<template>
  <div class="staff-trend-panel">
    <div class="title-bar">
      <span class="title">人员趋势</span>
      <div class="toggle-group">
        <button
          :class="['toggle-btn', { active: viewMode === 'count' }]"
          @click="viewMode = 'count'"
        >按人数</button>
        <button
          :class="['toggle-btn', { active: viewMode === 'netGrowth' }]"
          @click="viewMode = 'netGrowth'"
        >按净增长</button>
      </div>
    </div>
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, computed } from 'vue'
import * as echarts from 'echarts'
import { useDashboardStore } from '@/stores/dashboard'

interface TrendItem {
  month: string
  joined: number
  left: number
  netGrowth: number
  isAbnormal: boolean
}

const store = useDashboardStore()
const trendData = computed<TrendItem[]>(() => store.trendData)

const viewMode = ref<'count' | 'netGrowth'>('count')
const chartRef = ref<HTMLElement | null>(null)

let chartInstance: echarts.ECharts | null = null

function buildCountOption(data: TrendItem[]) {
  const months = data.map(d => d.month)
  const joinedData = data.map(d => d.joined)
  const leftData = data.map(d => d.left)

  const joinedAbnormal = data.map(d =>
    d.isAbnormal ? { value: d.joined, itemStyle: { color: '#ef4444' }, label: { show: true, formatter: '异常', color: '#ef4444', fontSize: 10 } } : { value: d.joined }
  )
  const leftAbnormal = data.map(d =>
    d.isAbnormal ? { value: d.left, itemStyle: { color: '#ef4444' }, label: { show: true, formatter: '异常', color: '#ef4444', fontSize: 10 } } : { value: d.left }
  )

  return {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0,0,0,0.75)',
      borderColor: '#333',
      textStyle: { color: '#fff' },
      formatter(params: any) {
        let html = `<div style="font-weight:bold;margin-bottom:4px">${params[0].axisValue}</div>`
        params.forEach((p: any) => {
          html += `<div>${p.marker} ${p.seriesName}: ${p.value}</div>`
        })
        return html
      }
    },
    grid: { left: 50, right: 20, top: 40, bottom: 30 },
    xAxis: {
      type: 'category',
      data: months,
      axisLine: { lineStyle: { color: '#555' } },
      axisLabel: { color: '#aaa' },
      axisTick: { show: false }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: { color: '#aaa' },
      splitLine: { lineStyle: { color: '#333' } }
    },
    animationDuration: 800,
    series: [
      {
        name: '入职',
        type: 'line',
        data: joinedAbnormal,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color: '#10b981', width: 2 },
        itemStyle: { color: '#10b981' },
        markPoint: {
          symbol: 'circle',
          symbolSize: 10,
          itemStyle: { color: '#ef4444' },
          label: { show: true, formatter: '异常', color: '#ef4444', fontSize: 10, position: 'top' },
          data: data
            .map((d, i) => (d.isAbnormal ? { coord: [d.month, d.joined] } : null))
            .filter(Boolean) as any[]
        }
      },
      {
        name: '离职',
        type: 'line',
        data: leftAbnormal,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color: '#ef4444', width: 2 },
        itemStyle: { color: '#ef4444' },
        markPoint: {
          symbol: 'circle',
          symbolSize: 10,
          itemStyle: { color: '#ef4444' },
          label: { show: true, formatter: '异常', color: '#ef4444', fontSize: 10, position: 'top' },
          data: data
            .map((d, i) => (d.isAbnormal ? { coord: [d.month, d.left] } : null))
            .filter(Boolean) as any[]
        }
      }
    ]
  }
}

function buildNetGrowthOption(data: TrendItem[]) {
  const months = data.map(d => d.month)
  const netData = data.map(d => d.netGrowth)

  return {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0,0,0,0.75)',
      borderColor: '#333',
      textStyle: { color: '#fff' },
      formatter(params: any) {
        const p = params[0]
        return `<div style="font-weight:bold;margin-bottom:4px">${p.axisValue}</div><div>${p.marker} 净增长: ${p.value}</div>`
      }
    },
    grid: { left: 50, right: 20, top: 40, bottom: 30 },
    xAxis: {
      type: 'category',
      data: months,
      axisLine: { lineStyle: { color: '#555' } },
      axisLabel: { color: '#aaa' },
      axisTick: { show: false }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: { color: '#aaa' },
      splitLine: { lineStyle: { color: '#333' } }
    },
    animationDuration: 800,
    series: [
      {
        name: '净增长',
        type: 'line',
        data: netData,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color: '#00d4ff', width: 2 },
        itemStyle: { color: '#00d4ff' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(16,185,129,0.35)' },
            { offset: 0.5, color: 'rgba(16,185,129,0.05)' },
            { offset: 0.5, color: 'rgba(239,68,68,0.05)' },
            { offset: 1, color: 'rgba(239,68,68,0.35)' }
          ])
        },
        markPoint: {
          symbol: 'circle',
          symbolSize: 10,
          itemStyle: { color: '#ef4444' },
          label: { show: true, formatter: '异常', color: '#ef4444', fontSize: 10, position: 'top' },
          data: data
            .map((d) => (d.isAbnormal ? { coord: [d.month, d.netGrowth] } : null))
            .filter(Boolean) as any[]
        },
        markLine: {
          silent: true,
          data: [{ yAxis: 0, lineStyle: { color: '#555', type: 'dashed' } }],
          label: { show: false }
        }
      }
    ]
  }
}

function renderChart() {
  if (!chartInstance) return
  const data = trendData.value
  if (!data || data.length === 0) return

  const option = viewMode.value === 'count' ? buildCountOption(data) : buildNetGrowthOption(data)
  chartInstance.setOption(option, true)
}

function initChart() {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  renderChart()
}

watch([viewMode, trendData], () => {
  renderChart()
})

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

function handleResize() {
  chartInstance?.resize()
}
</script>

<style scoped>
.staff-trend-panel {
  display: flex;
  flex-direction: column;
  background: transparent;
  overflow: hidden;
  height: 100%;
  width: 100%;
}

.title-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px 8px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  flex-shrink: 0;
}

.title {
  font-size: 15px;
  font-weight: 600;
  color: #e2e8f0;
}

.toggle-group {
  display: flex;
  gap: 6px;
}

.toggle-btn {
  padding: 3px 10px;
  font-size: 11px;
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 4px;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.2s;
}

.toggle-btn.active {
  border-color: #00d4ff;
  color: #00d4ff;
  background: rgba(0, 212, 255, 0.08);
}

.toggle-btn:hover {
  border-color: rgba(0, 212, 255, 0.5);
  color: #00d4ff;
}

.chart-container {
  flex: 1;
  min-height: 0;
  padding: 8px 12px 12px;
}
</style>
