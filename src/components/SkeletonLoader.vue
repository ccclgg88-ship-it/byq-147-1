<script setup lang="ts">
</script>

<template>
  <div class="skeleton-wrapper">
    <div class="skeleton-header">
      <div class="skeleton-title"></div>
      <div class="skeleton-kpi-row">
        <div v-for="i in 6" :key="i" class="skeleton-kpi"></div>
      </div>
    </div>
    <div class="skeleton-grid">
      <div class="skeleton-panel left-panel"></div>
      <div class="skeleton-center">
        <div class="skeleton-panel center-top"></div>
        <div class="skeleton-panel center-bottom"></div>
      </div>
      <div class="skeleton-right">
        <div class="skeleton-panel right-top"></div>
        <div class="skeleton-panel right-bottom"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.skeleton-wrapper {
  width: 1920px;
  height: 1080px;
  padding: 20px;
  background: #0a1628;
  box-sizing: border-box;
}
.skeleton-header {
  margin-bottom: 16px;
}
.skeleton-title {
  width: 300px;
  height: 28px;
  background: rgba(0, 212, 255, 0.08);
  border-radius: 6px;
  margin: 0 auto 16px;
  animation: pulse 1.5s ease-in-out infinite;
}
.skeleton-kpi-row {
  display: flex;
  gap: 16px;
}
.skeleton-kpi {
  flex: 1;
  height: 80px;
  background: rgba(0, 212, 255, 0.06);
  border: 1px solid rgba(0, 212, 255, 0.08);
  border-radius: 10px;
  animation: pulse 1.5s ease-in-out infinite;
}
.skeleton-kpi:nth-child(2) { animation-delay: 0.1s; }
.skeleton-kpi:nth-child(3) { animation-delay: 0.2s; }
.skeleton-kpi:nth-child(4) { animation-delay: 0.3s; }
.skeleton-kpi:nth-child(5) { animation-delay: 0.4s; }
.skeleton-kpi:nth-child(6) { animation-delay: 0.5s; }
.skeleton-grid {
  display: grid;
  grid-template-columns: 25% 50% 25%;
  gap: 16px;
  height: calc(100% - 140px);
}
.skeleton-panel {
  background: rgba(0, 212, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.08);
  border-radius: 10px;
  animation: pulse 1.5s ease-in-out infinite;
}
.left-panel {
  grid-row: 1 / 3;
  animation-delay: 0.2s;
}
.skeleton-center {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.center-top {
  flex: 1;
  animation-delay: 0.3s;
}
.center-bottom {
  flex: 1;
  animation-delay: 0.4s;
}
.skeleton-right {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.right-top {
  flex: 1;
  animation-delay: 0.5s;
}
.right-bottom {
  flex: 1;
  animation-delay: 0.6s;
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>
