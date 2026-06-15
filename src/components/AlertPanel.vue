<template>
  <Teleport to="body">
    <Transition name="alert-panel-fade">
      <div v-if="store.alertPanelOpen" class="alert-panel-mask" @click.self="closePanel">
        <Transition name="alert-panel-slide" appear>
          <div v-if="store.alertPanelOpen" class="alert-panel">
            <div class="panel-header">
              <div class="panel-title">
                <span class="icon">⚠️</span>
                <span>人力异常预警中心</span>
                <span class="total-badge">{{ store.alerts.length }}</span>
              </div>
              <div class="header-actions">
                <button
                  v-if="store.unreadAlertCount > 0"
                  class="action-btn read-all-btn"
                  @click="store.markAllAlertsAsRead()"
                >
                  全部已读
                </button>
                <button class="action-btn close-btn" @click="closePanel">
                  ✕
                </button>
              </div>
            </div>

            <div class="severity-tabs">
              <button
                v-for="tab in severityTabs"
                :key="tab.key"
                class="tab-btn"
                :class="{ active: activeTab === tab.key }"
                @click="activeTab = tab.key"
              >
                <span
                  class="severity-dot"
                  :class="{
                    'dot-high': tab.key === 'high',
                    'dot-medium': tab.key === 'medium',
                    'dot-low': tab.key === 'low'
                  }"
                ></span>
                <span>{{ tab.label }}</span>
                <span class="tab-count">({{ tab.count }})</span>
              </button>
            </div>

            <div class="alerts-list">
              <div v-if="filteredAlerts.length === 0" class="empty-state">
                <div class="empty-icon">✅</div>
                <div class="empty-text">暂无{{ severityLabels[activeTab] }}预警</div>
              </div>
              <div
                v-for="alert in filteredAlerts"
                :key="alert.id"
                class="alert-item"
                :class="{
                  'severity-high': alert.severity === 'high',
                  'severity-medium': alert.severity === 'medium',
                  'severity-low': alert.severity === 'low',
                  'is-read': alert.isRead
                }"
                @click="onAlertClick(alert)"
              >
                <div class="alert-left">
                  <div
                    class="severity-indicator"
                    :class="{
                      'ind-high': alert.severity === 'high',
                      'ind-medium': alert.severity === 'medium',
                      'ind-low': alert.severity === 'low'
                    }"
                  ></div>
                </div>
                <div class="alert-body">
                  <div class="alert-header">
                    <span class="alert-title">{{ alert.title }}</span>
                    <span class="alert-type-tag">{{ alertTypeLabels[alert.type] }}</span>
                  </div>
                  <div class="alert-desc">{{ alert.description }}</div>
                  <div class="alert-meta">
                    <span v-if="alert.relatedDeptName" class="meta-tag dept-tag">
                      <span class="meta-icon">🏢</span>{{ alert.relatedDeptName }}
                    </span>
                    <span v-if="alert.relatedCity" class="meta-tag city-tag">
                      <span class="meta-icon">📍</span>{{ alert.relatedCity }}
                    </span>
                    <span v-if="alert.relatedMonth" class="meta-tag month-tag">
                      <span class="meta-icon">📅</span>{{ alert.relatedMonth }}
                    </span>
                    <span class="meta-time">
                      <span class="meta-icon">⏱</span>{{ formatTime(alert.triggerTime) }}
                    </span>
                  </div>
                </div>
                <div class="alert-right">
                  <button
                    v-if="!alert.isRead"
                    class="read-btn"
                    title="标记已读"
                    @click.stop="store.markAlertAsRead(alert.id)"
                  >
                    标已读
                  </button>
                  <span v-else class="read-label">已读</span>
                  <span class="goto-icon">→</span>
                </div>
              </div>
            </div>

            <div class="panel-footer">
              <span class="footer-tip">
                💡 点击预警项可联动筛选并高亮相关图表区域
              </span>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'
import type { AlertItem } from '@/types'

const store = useDashboardStore()

const activeTab = ref<'all' | 'high' | 'medium' | 'low'>('all')

const severityLabels: Record<string, string> = {
  all: '',
  high: '高危',
  medium: '中危',
  low: '低危'
}

const alertTypeLabels: Record<string, string> = {
  monthly_turnover_abnormal: '月度离职',
  dept_turnover_high: '部门离职',
  probation_overload: '试用期',
  dept_headcount_drop: '人数骤降',
  age_structure_imbalance: '年龄结构',
  city_concentration_risk: '区域集中'
}

const severityTabs = computed(() => [
  { key: 'all' as const, label: '全部', count: store.alerts.length },
  { key: 'high' as const, label: '高危', count: store.highSeverityAlerts.length },
  { key: 'medium' as const, label: '中危', count: store.mediumSeverityAlerts.length },
  { key: 'low' as const, label: '低危', count: store.lowSeverityAlerts.length }
])

const filteredAlerts = computed(() => {
  if (activeTab.value === 'all') return store.alerts
  return store.alerts.filter(a => a.severity === activeTab.value)
})

function formatTime(t: string): string {
  if (!t) return ''
  const d = new Date(t)
  if (isNaN(d.getTime())) return t
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function closePanel() {
  store.closeAlertPanel()
}

function onAlertClick(alert: AlertItem) {
  store.handleAlertClick(alert)
}
</script>

<style scoped>
.alert-panel-mask {
  position: fixed;
  inset: 0;
  background: rgba(2, 8, 20, 0.65);
  z-index: 10000;
  display: flex;
  justify-content: flex-end;
  backdrop-filter: blur(2px);
}

.alert-panel {
  width: 480px;
  max-width: 90vw;
  height: 100vh;
  background: linear-gradient(180deg, rgba(10, 22, 40, 0.98) 0%, rgba(15, 30, 55, 0.98) 100%);
  border-left: 1px solid rgba(0, 212, 255, 0.15);
  display: flex;
  flex-direction: column;
  box-shadow: -8px 0 32px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}

.panel-header {
  padding: 16px 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  background: rgba(0, 0, 0, 0.2);
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
}

.panel-title .icon {
  font-size: 18px;
}

.total-badge {
  min-width: 24px;
  height: 20px;
  padding: 0 7px;
  border-radius: 10px;
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
  font-size: 11px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.action-btn {
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: transparent;
  color: #94a3b8;
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
  font-family: inherit;
}

.action-btn:hover {
  border-color: rgba(0, 212, 255, 0.3);
  color: #00d4ff;
}

.read-all-btn:hover {
  border-color: rgba(16, 185, 129, 0.3);
  color: #34d399;
}

.close-btn {
  padding: 4px 8px;
  font-size: 12px;
}

.severity-tabs {
  display: flex;
  padding: 10px 14px 0;
  gap: 4px;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}

.tab-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 8px 4px;
  font-size: 12px;
  border: none;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
  font-family: inherit;
  white-space: nowrap;
}

.tab-btn:hover {
  color: #94a3b8;
}

.tab-btn.active {
  color: #e2e8f0;
  border-bottom-color: #00d4ff;
  background: rgba(0, 212, 255, 0.04);
}

.severity-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #64748b;
  flex-shrink: 0;
}

.severity-dot.dot-high {
  background: #ef4444;
  box-shadow: 0 0 6px rgba(239, 68, 68, 0.6);
}

.severity-dot.dot-medium {
  background: #f59e0b;
  box-shadow: 0 0 6px rgba(245, 158, 11, 0.6);
}

.severity-dot.dot-low {
  background: #3b82f6;
  box-shadow: 0 0 6px rgba(59, 130, 246, 0.5);
}

.tab-count {
  color: #475569;
  font-size: 11px;
}

.alerts-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
}

.empty-state {
  padding: 60px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: #475569;
}

.empty-icon {
  font-size: 44px;
  opacity: 0.6;
}

.empty-text {
  font-size: 13px;
}

.alert-item {
  display: flex;
  gap: 8px;
  padding: 12px 12px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.04);
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  overflow: hidden;
}

.alert-item:hover {
  background: rgba(0, 212, 255, 0.04);
  border-color: rgba(0, 212, 255, 0.12);
  transform: translateX(-2px);
}

.alert-item.severity-high {
  border-left: 3px solid #ef4444;
}

.alert-item.severity-high:hover {
  border-left: 3px solid #ef4444;
  background: rgba(239, 68, 68, 0.05);
}

.alert-item.severity-medium {
  border-left: 3px solid #f59e0b;
}

.alert-item.severity-medium:hover {
  border-left: 3px solid #f59e0b;
  background: rgba(245, 158, 11, 0.05);
}

.alert-item.severity-low {
  border-left: 3px solid #3b82f6;
}

.alert-item.severity-low:hover {
  border-left: 3px solid #3b82f6;
  background: rgba(59, 130, 246, 0.05);
}

.alert-item.is-read {
  opacity: 0.65;
}

.alert-left {
  padding-top: 4px;
  flex-shrink: 0;
  display: flex;
}

.severity-indicator {
  width: 0;
  height: 0;
}

.alert-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.alert-header {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.alert-title {
  font-size: 13px;
  font-weight: 600;
  color: #e2e8f0;
  line-height: 1.4;
}

.alert-type-tag {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 3px;
  background: rgba(148, 163, 184, 0.12);
  color: #7c8da5;
  white-space: nowrap;
  flex-shrink: 0;
}

.alert-desc {
  font-size: 12px;
  color: #7c8da5;
  line-height: 1.6;
}

.alert-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 2px;
}

.meta-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 3px;
  background: rgba(0, 212, 255, 0.06);
  color: #00d4ff;
  white-space: nowrap;
}

.dept-tag {
  background: rgba(124, 58, 237, 0.08);
  color: #a78bfa;
}

.city-tag {
  background: rgba(16, 185, 129, 0.08);
  color: #34d399;
}

.month-tag {
  background: rgba(59, 130, 246, 0.08);
  color: #60a5fa;
}

.meta-icon {
  font-size: 10px;
  opacity: 0.8;
}

.meta-time {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  color: #475569;
  margin-left: auto;
}

.alert-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  flex-shrink: 0;
  padding-left: 4px;
}

.read-btn {
  font-size: 10px;
  padding: 2px 8px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: transparent;
  color: #7c8da5;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.15s;
  font-family: inherit;
}

.read-btn:hover {
  border-color: rgba(16, 185, 129, 0.4);
  color: #34d399;
  background: rgba(16, 185, 129, 0.06);
}

.read-label {
  font-size: 10px;
  color: #34d399;
  padding: 2px 0;
}

.goto-icon {
  color: #475569;
  font-size: 12px;
  transition: transform 0.2s;
}

.alert-item:hover .goto-icon {
  transform: translateX(3px);
  color: #00d4ff;
}

.panel-footer {
  padding: 10px 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(0, 0, 0, 0.15);
  flex-shrink: 0;
}

.footer-tip {
  font-size: 11px;
  color: #475569;
  line-height: 1.5;
}

/* 动画 */
.alert-panel-fade-enter-active,
.alert-panel-fade-leave-active {
  transition: opacity 0.25s ease;
}

.alert-panel-fade-enter-from,
.alert-panel-fade-leave-to {
  opacity: 0;
}

.alert-panel-slide-enter-active,
.alert-panel-slide-leave-active {
  transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}

.alert-panel-slide-enter-from,
.alert-panel-slide-leave-to {
  transform: translateX(100%);
}

/* 滚动条样式 */
.alerts-list::-webkit-scrollbar {
  width: 6px;
}

.alerts-list::-webkit-scrollbar-track {
  background: transparent;
}

.alerts-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 3px;
}

.alerts-list::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.15);
}
</style>
