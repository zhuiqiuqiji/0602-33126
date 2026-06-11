<template>
  <div class="game-header">
    <div class="time-info">
      <div class="time-item">
        <span class="time-icon">⏱️</span>
        <div class="time-content">
          <span class="time-label">存活时间</span>
          <span class="time-value">{{ formatTime(age) }}</span>
        </div>
      </div>
      <div class="time-item">
        <span class="time-icon">📅</span>
        <div class="time-content">
          <span class="time-label">当前时间</span>
          <span class="time-value">{{ currentTime }}</span>
        </div>
      </div>
    </div>
    <button v-if="showReset" class="reset-btn" @click="$emit('reset')">
      🔄 重新开始
    </button>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

defineProps({
  age: Number,
  showReset: Boolean
})

defineEmits(['reset'])

const currentTime = ref('')
let timeTimer = null

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  if (mins > 0) {
    return `${mins}分${secs}秒`
  }
  return `${secs}秒`
}

function updateCurrentTime() {
  const now = new Date()
  const h = String(now.getHours()).padStart(2, '0')
  const m = String(now.getMinutes()).padStart(2, '0')
  const s = String(now.getSeconds()).padStart(2, '0')
  currentTime.value = `${h}:${m}:${s}`
}

onMounted(() => {
  updateCurrentTime()
  timeTimer = setInterval(updateCurrentTime, 1000)
})

onUnmounted(() => {
  if (timeTimer) clearInterval(timeTimer)
})
</script>

<style scoped>
.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
  width: 100%;
  max-width: 640px;
}

.time-info {
  display: flex;
  gap: 24px;
}

.time-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.time-icon {
  font-size: 28px;
}

.time-content {
  display: flex;
  flex-direction: column;
}

.time-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.75);
}

.time-value {
  font-size: 18px;
  font-weight: bold;
  color: white;
  font-family: 'Courier New', monospace;
}

.reset-btn {
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-radius: 10px;
  color: white;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
}

.reset-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.reset-btn:active {
  transform: translateY(0);
}
</style>
