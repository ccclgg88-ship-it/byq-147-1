<script setup lang="ts">
import { useDashboardStore } from '@/stores/dashboard'
import AlertBadge from './AlertBadge.vue'

const store = useDashboardStore()

const statusOptions = [
  { label: '全部', value: 'all' },
  { label: '在职', value: '在职' },
  { label: '试用期', value: '试用期' },
  { label: '离职', value: '离职' },
]

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

function exportScreenshot() {
  const el = document.querySelector('.dashboard-container') as HTMLElement
  if (!el) return
  alert('截图功能已触发（需要 html2canvas 库支持）')
}
</script>

<template>
  <div class="global-filter">
    <div class="filter-section">
      <span class="filter-label">在职状态</span>
      <div class="filter-btns">
        <button
          v-for="opt in statusOptions"
          :key="opt.value"
          :class="['filter-btn', { active: store.filterStatus === opt.value }]"
          @click="store.setFilterStatus(opt.value)"
        >{{ opt.label }}</button>
      </div>
    </div>

    <div v-if="store.activeDepartment || store.filterStatus !== 'all'" class="active-filters">
      <span class="filter-label">当前筛选</span>
      <div class="filter-tags">
        <span v-if="store.activeDepartmentName" class="filter-tag">
          部门：{{ store.activeDepartmentName }}
          <button class="tag-close" @click="store.setActiveDepartment(null)">✕</button>
        </span>
        <span v-if="store.filterStatus !== 'all'" class="filter-tag">
          状态：{{ store.filterStatus }}
          <button class="tag-close" @click="store.setFilterStatus('all')">✕</button>
        </span>
        <button class="clear-all-btn" @click="store.clearFilters()">清除全部</button>
      </div>
    </div>

    <div class="filter-actions">
      <AlertBadge />
      <button
        :class="['action-btn', { active: store.carouselMode }]"
        @click="store.toggleCarouselMode()"
      >{{ store.carouselMode ? '停止轮播' : '自动轮播' }}</button>
      <button class="action-btn" @click="toggleFullscreen">全屏</button>
      <button class="action-btn" @click="exportScreenshot">截图</button>
    </div>
  </div>
</template>

<style scoped>
.global-filter {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 8px 20px;
  background: rgba(10, 22, 40, 0.6);
  border-bottom: 1px solid rgba(0, 212, 255, 0.1);
  flex-shrink: 0;
}
.filter-section {
  display: flex;
  align-items: center;
  gap: 8px;
}
.filter-label {
  font-size: 12px;
  color: #7c8da5;
  white-space: nowrap;
}
.filter-btns {
  display: flex;
  gap: 4px;
}
.filter-btn {
  padding: 3px 10px;
  font-size: 11px;
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 4px;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.2s;
}
.filter-btn.active {
  border-color: #00d4ff;
  color: #00d4ff;
  background: rgba(0, 212, 255, 0.08);
}
.filter-btn:hover {
  border-color: rgba(0, 212, 255, 0.5);
  color: #00d4ff;
}
.active-filters {
  display: flex;
  align-items: center;
  gap: 8px;
}
.filter-tags {
  display: flex;
  align-items: center;
  gap: 6px;
}
.filter-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  background: rgba(0, 212, 255, 0.1);
  border: 1px solid rgba(0, 212, 255, 0.25);
  border-radius: 4px;
  font-size: 11px;
  color: #00d4ff;
}
.tag-close {
  background: none;
  border: none;
  color: #00d4ff;
  cursor: pointer;
  font-size: 10px;
  padding: 0 2px;
}
.clear-all-btn {
  padding: 2px 8px;
  font-size: 11px;
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 4px;
  background: transparent;
  color: #ef4444;
  cursor: pointer;
}
.clear-all-btn:hover {
  background: rgba(239, 68, 68, 0.1);
}
.filter-actions {
  display: flex;
  gap: 6px;
  margin-left: auto;
}
.action-btn {
  padding: 3px 10px;
  font-size: 11px;
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 4px;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.2s;
}
.action-btn.active {
  border-color: #f59e0b;
  color: #f59e0b;
  background: rgba(245, 158, 11, 0.08);
}
.action-btn:hover {
  border-color: rgba(0, 212, 255, 0.5);
  color: #e2e8f0;
}
</style>
