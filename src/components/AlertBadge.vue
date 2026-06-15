<template>
  <button
    class="alert-badge-btn"
    :class="{ 'has-unread': store.unreadAlertCount > 0 }"
    @click="store.toggleAlertPanel()"
  >
    <span class="alert-icon">🔔</span>
    <span class="alert-label">预警中心</span>
    <span v-if="store.unreadAlertCount > 0" class="badge-count">
      {{ store.unreadAlertCount > 99 ? '99+' : store.unreadAlertCount }}
    </span>
  </button>
</template>

<script setup lang="ts">
import { useDashboardStore } from '@/stores/dashboard'

const store = useDashboardStore()
</script>

<style scoped>
.alert-badge-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  font-size: 11px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 4px;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
}

.alert-badge-btn:hover {
  border-color: rgba(239, 68, 68, 0.5);
  color: #fca5a5;
}

.alert-badge-btn.has-unread {
  border-color: rgba(239, 68, 68, 0.4);
  color: #fca5a5;
  background: rgba(239, 68, 68, 0.06);
}

.alert-icon {
  font-size: 12px;
}

.alert-label {
  font-size: 11px;
}

.badge-count {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: #fff;
  font-size: 9px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(239, 68, 68, 0.4);
  animation: pulse-badge 2s ease-in-out infinite;
}

@keyframes pulse-badge {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}
</style>
