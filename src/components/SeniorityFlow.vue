<template>
  <div class="seniority-flow-panel">
    <div class="title-bar">司龄与流动分析</div>
    <div class="content-wrapper">
      <div class="section top-section">
        <div class="section-header">司龄分布</div>
        <div ref="chartRef" class="chart-container"></div>
      </div>

      <div class="section bottom-section">
        <div class="section-header">离职率TOP5部门</div>
        <div class="table-wrapper">
          <table class="turnover-table">
            <thead>
              <tr>
                <th>排名</th>
                <th>部门</th>
                <th>离职率</th>
                <th>离职/总人数</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(item, index) in turnoverData"
                :key="item.department"
                :class="{ 'alt-row': index % 2 === 1 }"
              >
                <td>{{ index + 1 }}</td>
                <td>{{ item.department }}</td>
                <td>
                  <div class="rate-cell">
                    <div class="rate-bar-bg">
                      <div
                        class="rate-bar-fill"
                        :style="{
                          width: Math.min(item.turnoverRate, 100) + '%',
                          backgroundColor: getRateColor(item.turnoverRate),
                        }"
                      ></div>
                    </div>
                    <span :style="{ color: getRateColor(item.turnoverRate) }">
                      {{ item.turnoverRate.toFixed(1) }}%
                    </span>
                  </div>
                </td>
                <td>{{ item.left }}/{{ item.total }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { useDashboardStore } from '@/stores/dashboard'

const dashboardStore = useDashboardStore()

const chartRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const seniorityData = computed(() => dashboardStore.seniorityData)
const turnoverData = computed(() => dashboardStore.turnoverData)

function getRateColor(rate: number): string {
  if (rate > 15) return '#ef4444'
  if (rate >= 10) return '#f97316'
  return '#22c55e'
}

function initChart() {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  updateChart()
}

function updateChart() {
  if (!chartInstance || !seniorityData.value) return

  const labels = seniorityData.value.map((d) => d.label)
  const counts = seniorityData.value.map((d) => d.count)

  chartInstance.setOption({
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0,0,0,0.7)',
      borderColor: 'rgba(0,212,255,0.3)',
      textStyle: { color: '#e2e8f0' },
    },
    grid: {
      left: '12%',
      right: '8%',
      top: '12%',
      bottom: '15%',
    },
    xAxis: {
      type: 'category',
      data: labels,
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.15)' } },
      axisTick: { show: false },
      axisLabel: { color: '#94a3b8', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
      axisLabel: { color: '#64748b', fontSize: 10 },
    },
    series: [
      {
        type: 'bar',
        data: counts,
        barWidth: '40%',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#00d4ff' },
            { offset: 1, color: '#0ea5e9' },
          ]),
          borderRadius: [4, 4, 0, 0],
        },
        label: {
          show: true,
          position: 'top',
          color: '#e2e8f0',
          fontSize: 12,
          fontWeight: 'bold',
        },
      },
    ],
  })
}

function handleResize() {
  chartInstance?.resize()
}

watch(seniorityData, () => {
  updateChart()
})

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
  chartInstance = null
})
</script>

<style scoped>
.seniority-flow-panel {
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

.content-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 8px 12px 12px;
  gap: 10px;
}

.section {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.top-section {
  flex: 55;
}

.bottom-section {
  flex: 45;
}

.section-header {
  font-size: 12px;
  color: #7c8da5;
  margin-bottom: 4px;
  padding-left: 4px;
  flex-shrink: 0;
}

.chart-container {
  flex: 1;
  min-height: 0;
  width: 100%;
}

.table-wrapper {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}

.turnover-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.turnover-table thead th {
  color: #7c8da5;
  font-weight: 500;
  text-align: left;
  padding: 5px 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  white-space: nowrap;
  position: sticky;
  top: 0;
  background: rgba(10, 22, 40, 0.95);
}

.turnover-table tbody td {
  color: #cbd5e1;
  padding: 5px 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
}

.turnover-table tbody tr.alt-row {
  background: rgba(255, 255, 255, 0.02);
}

.rate-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.rate-bar-bg {
  flex: 1;
  height: 5px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 3px;
  overflow: hidden;
  min-width: 40px;
}

.rate-bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease;
}
</style>
