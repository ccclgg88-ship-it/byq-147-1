<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'
import { useDashboardScale } from '@/composables/useDashboardScale'
import { useAutoCarousel } from '@/composables/useAutoCarousel'
import { useDataRefresh } from '@/composables/useDataRefresh'
import TopOverview from './TopOverview.vue'
import OrgDistribution from './OrgDistribution.vue'
import StaffTrend from './StaffTrend.vue'
import LevelAgeStructure from './LevelAgeStructure.vue'
import SeniorityFlow from './SeniorityFlow.vue'
import RegionMap from './RegionMap.vue'
import GlobalFilter from './GlobalFilter.vue'
import SkeletonLoader from './SkeletonLoader.vue'
import AlertPanel from './AlertPanel.vue'

const store = useDashboardStore()
const { containerRef } = useDashboardScale()
const { startCarousel, stopCarousel } = useAutoCarousel()
useDataRefresh()

watch(() => store.carouselMode, (val) => {
  if (val) {
    startCarousel()
  } else {
    stopCarousel()
    store.setActiveDepartment(null)
  }
})

onMounted(() => {
  store.loadData()
})
</script>

<template>
  <div class="dashboard-viewport">
    <div ref="containerRef" class="dashboard-container">
      <SkeletonLoader v-if="store.loading" />
      <template v-else>
        <header class="dashboard-header">
          <h1 class="dashboard-title">企业人力数据可视化大屏</h1>
          <GlobalFilter />
        </header>
        <TopOverview />
        <main class="dashboard-grid">
          <section class="grid-left">
            <OrgDistribution />
          </section>
          <section class="grid-center">
            <StaffTrend />
            <RegionMap />
          </section>
          <section class="grid-right">
            <LevelAgeStructure />
            <SeniorityFlow />
          </section>
        </main>
      </template>
    </div>
    <AlertPanel />
  </div>
</template>

<style scoped>
.dashboard-viewport {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #0a1628;
}
.dashboard-container {
  width: 1920px;
  height: 1080px;
  background: #0a1628;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.dashboard-header {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}
.dashboard-title {
  text-align: center;
  font-size: 22px;
  font-weight: 700;
  color: #e2e8f0;
  padding: 12px 0 4px;
  letter-spacing: 4px;
  background: linear-gradient(90deg, #00d4ff, #a855f7, #f59e0b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.dashboard-grid {
  flex: 1;
  display: grid;
  grid-template-columns: 25% 50% 25%;
  gap: 12px;
  padding: 8px 16px 16px;
  min-height: 0;
}
.grid-left {
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: rgba(10, 22, 40, 0.6);
  border: 1px solid rgba(0, 212, 255, 0.1);
  border-radius: 10px;
  overflow: hidden;
}
.grid-center {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
}
.grid-center > :first-child {
  flex: 1;
  min-height: 0;
  background: rgba(10, 22, 40, 0.6);
  border: 1px solid rgba(0, 212, 255, 0.1);
  border-radius: 10px;
  overflow: hidden;
}
.grid-center > :last-child {
  flex: 1;
  min-height: 0;
  background: rgba(10, 22, 40, 0.6);
  border: 1px solid rgba(0, 212, 255, 0.1);
  border-radius: 10px;
  overflow: hidden;
}
.grid-right {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
}
.grid-right > :first-child {
  flex: 1;
  min-height: 0;
  background: rgba(10, 22, 40, 0.6);
  border: 1px solid rgba(0, 212, 255, 0.1);
  border-radius: 10px;
  overflow: hidden;
}
.grid-right > :last-child {
  flex: 1;
  min-height: 0;
  background: rgba(10, 22, 40, 0.6);
  border: 1px solid rgba(0, 212, 255, 0.1);
  border-radius: 10px;
  overflow: hidden;
}
</style>
