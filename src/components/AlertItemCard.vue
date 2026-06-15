<template>
  <div class="alert-card" :class="severity">
    <div class="card-top">
      <div class="alert-title">
        <span v-if="!alert.isRead" class="unread-dot"></span>
        <span class="title-text">{{ alert.title }}</span>
      </div>
      <button
        v-if="!alert.isRead"
        class="read-btn"
        @click.stop="handleMarkRead"
        title="标记已读"
      >✓</button>
    </div>
    <div class="alert-desc">{{ alert.description }}</div>
    <div class="alert-meta">
      <div class="meta-tags">
        <span v-if="alert.relatedDeptName" class="meta-tag dept">
          <span class="tag-icon">🏢</span>
          {{ alert.relatedDeptName }}
        </span>
        <span v-if="alert.relatedCity" class="meta-tag city">
          <span class="tag-icon">📍</span>
          {{ alert.relatedCity }}
        </span>
        <span v-if="alert.relatedMonth" class="meta-tag month">
          <span class="tag-icon">📅</span>
          {{ alert.relatedMonth }}
        </span>
      </div>
      <div class="meta-time">
        <span class="time-icon">⏱</span>
        {{ alert.triggerTime }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDashboardStore } from '@/stores/dashboard'
import type { AlertItem, AlertSeverity } from '@/types'

const props = defineProps<{
  alert: AlertItem
  severity: AlertSeverity
}>()

const store = useDashboardStore()

function handleMarkRead() {
  store.markAlertAsRead(props.alert.id)
}
</script>

<style scoped>
.alert-card {
  padding: 12px 14px;
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  gap: 8px;
}

.alert-title {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  min-width: 0;
}

.unread-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ef4444;
  flex-shrink: 0;
  box-shadow: 0 0 6px rgba(239, 68, 68, 0.6);
  animation: blink 1.5s ease-in-out infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.title-text {
  font-size: 13px;
  font-weight: 600;
  color: #e2e8f0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.alert-card.high .title-text {
  color: #fca5a5;
}

.alert-card.medium .title-text {
  color: #fcd34d;
}

.read-btn {
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(16, 185, 129, 0.25);
  border-radius: 4px;
  background: transparent;
  color: #34d399;
  cursor: pointer;
  font-size: 11px;
  transition: all 0.2s;
  flex-shrink: 0;
}

.read-btn:hover {
  background: rgba(16, 185, 129, 0.12);
  border-color: rgba(16, 185, 129, 0.5);
}

.alert-desc {
  font-size: 12px;
  color: #94a3b8;
  line-height: 1.5;
  margin-bottom: 10px;
  padding-left: 12px;
}

.alert-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 12px;
  gap: 8px;
  flex-wrap: wrap;
}

.meta-tags {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.meta-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
  color: #7c8da5;
}

.meta-tag.dept {
  color: #60a5fa;
  background: rgba(59, 130, 246, 0.08);
  border-color: rgba(59, 130, 246, 0.15);
}

.meta-tag.city {
  color: #a78bfa;
  background: rgba(167, 139, 250, 0.08);
  border-color: rgba(167, 139, 250, 0.15);
}

.meta-tag.month {
  color: #34d399;
  background: rgba(52, 211, 153, 0.08);
  border-color: rgba(52, 211, 153, 0.15);
}

.tag-icon {
  font-size: 10px;
}

.meta-time {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  color: #4a5e7a;
}

.time-icon {
  font-size: 10px;
}
</style>
