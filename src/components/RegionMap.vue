<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { useDashboardStore } from '@/stores/dashboard'

const store = useDashboardStore()
const chartRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null
const selectedCity = ref<string | null>(null)

const cityCoords: Record<string, [number, number]> = {
  '北京': [116.46, 39.92], '上海': [121.48, 31.22], '广州': [113.23, 23.16],
  '深圳': [114.07, 22.62], '杭州': [120.19, 30.26], '成都': [104.06, 30.67],
  '武汉': [114.31, 30.52], '南京': [118.78, 32.04], '西安': [108.95, 34.27],
  '重庆': [106.54, 29.59], '苏州': [120.62, 31.32], '天津': [117.2, 39.13],
  '长沙': [112.94, 28.23], '郑州': [113.65, 34.76], '东莞': [113.75, 23.04],
  '青岛': [120.33, 36.07], '沈阳': [123.38, 41.8], '大连': [121.62, 38.92],
  '厦门': [118.1, 24.46], '合肥': [117.27, 31.86], '昆明': [102.73, 25.04],
  '贵阳': [106.71, 26.57], '济南': [117.0, 36.65], '福州': [119.3, 26.08],
  '哈尔滨': [126.63, 45.75], '长春': [125.35, 43.88], '太原': [112.53, 37.87],
  '南昌': [115.89, 28.68], '南宁': [108.33, 22.84], '石家庄': [114.48, 38.03],
}

const showCityModal = ref(false)
const cityEmployeeList = ref<any[]>([])

function getOption() {
  const data = store.cityData
  const maxCount = Math.max(...data.map(d => d.count), 1)

  const scatterData = data.map(d => ({
    name: d.city,
    value: [...(cityCoords[d.city] || [0, 0]), d.count],
  }))

  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(10,22,40,0.95)',
      borderColor: 'rgba(0,212,255,0.3)',
      borderWidth: 1,
      textStyle: { color: '#e2e8f0', fontSize: 12 },
      formatter: (params: any) => {
        if (params.seriesType === 'effectScatter' || params.seriesType === 'scatter') {
          return `<div style="font-weight:bold;margin-bottom:4px">${params.name}</div><div>员工人数：${params.value[2]}</div>`
        }
        return ''
      },
    },
    geo: {
      map: 'china',
      roam: false,
      zoom: 1.2,
      center: [104, 36],
      label: { show: false },
      itemStyle: {
        areaColor: 'rgba(0,40,80,0.6)',
        borderColor: 'rgba(0,212,255,0.2)',
        borderWidth: 1,
      },
      emphasis: {
        itemStyle: {
          areaColor: 'rgba(0,60,120,0.8)',
          borderColor: 'rgba(0,212,255,0.5)',
        },
      },
    },
    series: [
      {
        type: 'scatter',
        coordinateSystem: 'geo',
        data: scatterData,
        symbolSize: (val: number[]) => {
          return Math.max(8, Math.min(40, (val[2] / maxCount) * 40))
        },
        itemStyle: {
          color: (params: any) => {
            const ratio = params.value[2] / maxCount
            if (ratio > 0.7) return '#ef4444'
            if (ratio > 0.4) return '#f59e0b'
            return '#00d4ff'
          },
          shadowBlur: 10,
          shadowColor: 'rgba(0,212,255,0.5)',
        },
        label: {
          show: true,
          formatter: '{b}',
          position: 'right',
          fontSize: 10,
          color: '#94a3b8',
        },
      },
      {
        type: 'effectScatter',
        coordinateSystem: 'geo',
        data: scatterData.filter((d: any) => d.value[2] / maxCount > 0.5),
        symbolSize: (val: number[]) => Math.max(6, (val[2] / maxCount) * 20),
        showEffectOn: 'render',
        rippleEffect: { brushType: 'stroke', scale: 3, period: 4 },
        itemStyle: { color: '#f59e0b', shadowBlur: 10, shadowColor: '#f59e0b' },
        zlevel: 1,
      },
    ],
  }
}

async function initChart() {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  let loaded = false
  for (let i = 0; i < 2 && !loaded; i++) {
    try {
      const resp = await fetch('https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json')
      if (resp.ok) {
        const chinaJson = await resp.json()
        echarts.registerMap('china', chinaJson)
        loaded = true
      }
    } catch {
      // 重试
    }
  }
  if (!loaded) {
    if (chartInstance) {
      chartInstance.setOption({
        title: {
          text: '地图数据加载失败',
          left: 'center',
          top: 'center',
          textStyle: { color: '#94a3b8', fontSize: 14 },
        },
      })
    }
    return
  }
  chartInstance.setOption(getOption())

  chartInstance.on('click', (params: any) => {
    if (params.name && cityCoords[params.name]) {
      const cityInfo = store.cityData.find(c => c.city === params.name)
      if (cityInfo) {
        selectedCity.value = params.name
        cityEmployeeList.value = cityInfo.employees.slice(0, 10).map(e => ({
          name: e.name,
          department: e.department,
          position: e.position,
          level: e.level,
        }))
        showCityModal.value = true
      }
    }
  })
}

function handleResize() {
  chartInstance?.resize()
}

watch(() => store.cityData, () => {
  if (!chartInstance) return
  chartInstance.setOption(getOption(), true)
}, { deep: true })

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

<template>
  <div class="panel">
    <div class="title-bar">区域分布</div>
    <div ref="chartRef" class="chart-container"></div>
    <Teleport to="body">
      <div v-if="showCityModal" class="modal-overlay" @click.self="showCityModal = false">
        <div class="modal-content">
          <div class="modal-header">
            <span>{{ selectedCity }} - 员工列表</span>
            <button class="close-btn" @click="showCityModal = false">✕</button>
          </div>
          <div class="modal-body">
            <table class="employee-table">
              <thead>
                <tr>
                  <th>姓名</th>
                  <th>部门</th>
                  <th>职位</th>
                  <th>职级</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="emp in cityEmployeeList" :key="emp.name + emp.department">
                  <td>{{ emp.name }}</td>
                  <td>{{ emp.department }}</td>
                  <td>{{ emp.position }}</td>
                  <td>{{ emp.level }}</td>
                </tr>
              </tbody>
            </table>
            <div class="modal-footer">仅显示前10条记录</div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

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
  padding: 10px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  flex-shrink: 0;
}
.chart-container {
  flex: 1;
  min-height: 0;
}
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.modal-content {
  background: #0f1b2d;
  border: 1px solid rgba(0,212,255,0.3);
  border-radius: 12px;
  width: 480px;
  max-height: 400px;
  overflow: hidden;
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  color: #e2e8f0;
  font-weight: 600;
}
.close-btn {
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 18px;
  cursor: pointer;
}
.modal-body {
  padding: 12px 20px;
  overflow-y: auto;
  max-height: 300px;
}
.employee-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.employee-table th {
  color: #94a3b8;
  text-align: left;
  padding: 6px 8px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  font-weight: 500;
}
.employee-table td {
  color: #cbd5e1;
  padding: 6px 8px;
  border-bottom: 1px solid rgba(255,255,255,0.04);
}
.modal-footer {
  text-align: center;
  color: #4a5e7a;
  font-size: 11px;
  margin-top: 8px;
}
</style>
