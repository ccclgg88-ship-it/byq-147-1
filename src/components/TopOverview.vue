<script setup lang="ts">
import { computed } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'
import KPICard from './KPICard.vue'

const store = useDashboardStore()

const genderDisplay = computed(() => {
  const { male, female } = store.kpiData.genderRatio
  const total = male + female
  if (total === 0) return '0:0'
  const malePct = Math.round(male / total * 100)
  const femalePct = 100 - malePct
  return `${malePct}:${femalePct}`
})
</script>

<template>
  <div class="top-overview">
    <div class="kpi-row">
      <KPICard label="在职总人数" :value="store.kpiData.totalEmployees" icon="👥" color="#00d4ff" />
      <KPICard label="本月入职" :value="store.kpiData.monthlyJoined" icon="🟢" color="#10b981" />
      <KPICard label="本月离职" :value="store.kpiData.monthlyLeft" icon="🔴" color="#ef4444" />
      <KPICard label="试用期人数" :value="store.kpiData.probationCount" icon="⏳" color="#f59e0b" />
      <KPICard label="平均年龄" :value="store.kpiData.averageAge" :decimal="1" suffix="岁" icon="📊" color="#6366f1" />
      <div class="kpi-card kpi-gender" style="--accent: #a855f7">
        <div class="kpi-icon">⚖️</div>
        <div class="kpi-content">
          <div class="kpi-label">男女比例</div>
          <div class="kpi-value">
            <span class="kpi-number gender-text">{{ genderDisplay }}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="update-time">
      数据更新时间：{{ store.lastRefreshTime || store.kpiData.lastUpdateTime }}
    </div>
  </div>
</template>

<style scoped>
.top-overview {
  padding: 0 20px 8px;
}
.kpi-row {
  display: flex;
  gap: 16px;
}
.kpi-gender {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.06) 0%, rgba(10, 22, 40, 0.8) 100%);
  border: 1px solid rgba(168, 85, 247, 0.15);
  border-radius: 12px;
  overflow: hidden;
  min-width: 0;
  flex: 1;
}
.kpi-gender::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #a855f7, transparent);
}
.kpi-gender .kpi-icon {
  font-size: 28px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(168, 85, 247, 0.08);
  border-radius: 10px;
  flex-shrink: 0;
}
.kpi-gender .kpi-content {
  flex: 1;
  min-width: 0;
}
.kpi-gender .kpi-label {
  font-size: 12px;
  color: #7c8da5;
  margin-bottom: 4px;
}
.kpi-gender .kpi-value {
  display: flex;
  align-items: baseline;
}
.gender-text {
  font-family: "Orbitron", "DIN Alternate", monospace;
  font-size: 24px;
  font-weight: 700;
  color: #e2e8f0;
  line-height: 1;
}
.update-time {
  text-align: right;
  font-size: 11px;
  color: #4a5e7a;
  margin-top: 8px;
  padding-right: 4px;
}
</style>
