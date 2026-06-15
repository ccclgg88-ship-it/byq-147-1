<template>
  <div class="panel">
    <div class="title-bar">职级与年龄结构</div>
    <div class="charts-container">
      <div class="chart-wrapper left-chart">
        <div class="sub-title">部门职级分布</div>
        <div ref="levelChartRef" class="chart-area"></div>
      </div>
      <div class="chart-wrapper right-chart">
        <div class="sub-title">年龄分布</div>
        <div ref="ageChartRef" class="chart-area"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { useDashboardStore } from '@/stores/dashboard'

const dashboardStore = useDashboardStore()

const levelChartRef = ref<HTMLElement | null>(null)
const ageChartRef = ref<HTMLElement | null>(null)

let levelChart: echarts.ECharts | null = null
let ageChart: echarts.ECharts | null = null

const levelColors = ['#00d4ff', '#0ea5e9', '#2563eb', '#7c3aed', '#a855f7', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#f97316']
const ageColors = ['#00d4ff', '#10b981', '#f59e0b', '#ef4444']

function renderLevelChart() {
  if (!levelChart || !dashboardStore.levelData.length) return

  const allLevels = new Set<string>()
  dashboardStore.levelData.forEach(d => {
    Object.keys(d.levels).forEach(l => allLevels.add(l))
  })
  const levelKeys = Array.from(allLevels).sort()
  const departments = dashboardStore.levelData.map(d => d.department)

  const series = levelKeys.map((key, i) => ({
    name: key,
    type: 'bar' as const,
    stack: 'total',
    barWidth: '45%',
    itemStyle: { color: levelColors[i % levelColors.length] },
    data: dashboardStore.levelData.map(d => d.levels[key] ?? 0)
  }))

  levelChart.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(10,22,40,0.95)',
      borderColor: 'rgba(0,212,255,0.3)',
      borderWidth: 1,
      textStyle: { color: '#e2e8f0', fontSize: 12 }
    },
    legend: {
      data: levelKeys,
      textStyle: { color: '#94a3b8', fontSize: 10 },
      top: 0,
      type: 'scroll',
      itemWidth: 10,
      itemHeight: 10,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '18%',
      containLabel: true
    },
    xAxis: {
      type: 'category' as const,
      data: departments,
      axisLabel: {
        color: '#94a3b8',
        rotate: 25,
        fontSize: 10,
        interval: 0
      },
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      axisTick: { show: false }
    },
    yAxis: {
      type: 'value' as const,
      axisLabel: { color: '#64748b', fontSize: 10 },
      axisLine: { show: false },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } }
    },
    series
  })
}

function renderAgeChart() {
  if (!ageChart || !dashboardStore.ageData.length) return

  const data = dashboardStore.ageData.map(d => ({
    value: d.count,
    name: d.label
  }))

  ageChart.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(10,22,40,0.95)',
      borderColor: 'rgba(0,212,255,0.3)',
      borderWidth: 1,
      textStyle: { color: '#e2e8f0', fontSize: 12 },
      formatter: '{b}: {c}人 ({d}%)'
    },
    color: ageColors,
    series: [
      {
        type: 'pie',
        radius: ['42%', '68%'],
        center: ['50%', '55%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderColor: 'rgba(10,22,40,0.8)',
          borderWidth: 2
        },
        label: {
          show: true,
          color: '#cbd5e1',
          fontSize: 11,
          formatter: '{b}\n{d}%',
          lineHeight: 16
        },
        labelLine: {
          length: 8,
          length2: 6,
          lineStyle: { color: 'rgba(255,255,255,0.25)' }
        },
        data
      }
    ],
    graphic: {
      type: 'text',
      left: 'center',
      top: '48%',
      style: {
        text: '年龄分布',
        textAlign: 'center',
        fill: '#94a3b8',
        fontSize: 12,
        fontWeight: 500
      }
    }
  })
}

function initCharts() {
  if (levelChartRef.value) {
    levelChart = echarts.init(levelChartRef.value)
    renderLevelChart()
  }
  if (ageChartRef.value) {
    ageChart = echarts.init(ageChartRef.value)
    renderAgeChart()
  }
}

function handleResize() {
  levelChart?.resize()
  ageChart?.resize()
}

watch(
  () => [dashboardStore.levelData, dashboardStore.ageData],
  () => {
    renderLevelChart()
    renderAgeChart()
  },
  { deep: true }
)

onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  levelChart?.dispose()
  ageChart?.dispose()
  levelChart = null
  ageChart = null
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
  font-size: 15px;
  font-weight: 600;
  color: #e2e8f0;
  padding: 12px 16px 8px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  flex-shrink: 0;
}

.charts-container {
  flex: 1;
  display: flex;
  min-height: 0;
  padding: 8px 12px 12px;
  gap: 12px;
}

.chart-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.sub-title {
  font-size: 12px;
  color: #7c8da5;
  margin-bottom: 4px;
  text-align: center;
  flex-shrink: 0;
}

.chart-area {
  flex: 1;
  min-height: 0;
  width: 100%;
}
</style>
