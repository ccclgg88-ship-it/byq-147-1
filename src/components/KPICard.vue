<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { animateNumber } from '@/utils/numberAnimation'

const props = defineProps<{
  label: string
  value: number
  suffix?: string
  decimal?: number
  icon?: string
  color?: string
}>()

const displayValue = ref('0')
const valueRef = ref<HTMLElement | null>(null)

watch(() => props.value, (newVal, oldVal) => {
  if (valueRef.value) {
    animateNumber(valueRef.value, oldVal || 0, newVal, 800, props.decimal || 0)
  }
})

onMounted(() => {
  if (valueRef.value) {
    animateNumber(valueRef.value, 0, props.value, 1200, props.decimal || 0)
  }
})
</script>

<template>
  <div class="kpi-card" :style="{ '--accent': color || '#00d4ff' }">
    <div class="kpi-icon">{{ icon }}</div>
    <div class="kpi-content">
      <div class="kpi-label">{{ label }}</div>
      <div class="kpi-value">
        <span ref="valueRef" class="kpi-number">{{ displayValue }}</span>
        <span v-if="suffix" class="kpi-suffix">{{ suffix }}</span>
      </div>
    </div>
    <div class="kpi-glow"></div>
  </div>
</template>

<style scoped>
.kpi-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.06) 0%, rgba(10, 22, 40, 0.8) 100%);
  border: 1px solid rgba(0, 212, 255, 0.15);
  border-radius: 12px;
  overflow: hidden;
  min-width: 0;
  flex: 1;
}
.kpi-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--accent), transparent);
}
.kpi-icon {
  font-size: 28px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 212, 255, 0.08);
  border-radius: 10px;
  flex-shrink: 0;
}
.kpi-content {
  flex: 1;
  min-width: 0;
}
.kpi-label {
  font-size: 12px;
  color: #7c8da5;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.kpi-value {
  display: flex;
  align-items: baseline;
  gap: 4px;
}
.kpi-number {
  font-family: "Orbitron", "DIN Alternate", monospace;
  font-size: 28px;
  font-weight: 700;
  color: #e2e8f0;
  line-height: 1;
}
.kpi-suffix {
  font-size: 12px;
  color: #7c8da5;
}
.kpi-glow {
  position: absolute;
  top: -50%;
  right: -30%;
  width: 100px;
  height: 100px;
  background: radial-gradient(circle, var(--accent) 0%, transparent 70%);
  opacity: 0.05;
  pointer-events: none;
}
</style>
