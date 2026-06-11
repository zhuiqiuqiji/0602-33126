<template>
  <div class="action-panel">
    <button 
      class="action-btn feed-btn" 
      @click="$emit('feed')"
      :disabled="disabled"
    >
      <span class="btn-icon">🍖</span>
      <span class="btn-text">喂食</span>
      <span class="btn-effect">+25 饥饿度</span>
    </button>

    <button 
      class="action-btn play-btn" 
      @click="$emit('play')"
      :disabled="disabled"
    >
      <span class="btn-icon">🎮</span>
      <span class="btn-text">玩耍</span>
      <span class="btn-effect">+25 心情</span>
    </button>

    <button 
      class="action-btn bath-btn" 
      @click="$emit('bath')"
      :disabled="disabled"
    >
      <span class="btn-icon">🛁</span>
      <span class="btn-text">洗澡</span>
      <span class="btn-effect">+30 清洁度</span>
    </button>

    <button 
      class="action-btn heal-btn" 
      @click="$emit('heal')"
      :disabled="disabled"
    >
      <span class="btn-icon">💊</span>
      <span class="btn-text">看病</span>
      <span class="btn-effect">+30 健康值</span>
    </button>
  </div>
</template>

<script setup>
defineProps({
  disabled: Boolean
})

defineEmits(['feed', 'play', 'bath', 'heal'])
</script>

<style scoped>
.action-panel {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding: 20px;
  background: linear-gradient(135deg, #f0f8ff 0%, #e6f2ff 100%);
  border-radius: 16px;
  border: 3px solid #7eb8da;
  box-shadow: 0 4px 12px rgba(126, 184, 218, 0.2);
  width: 280px;
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 14px 10px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
}

.action-btn:not(:disabled):hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.action-btn:not(:disabled):active {
  transform: translateY(-1px);
}

.btn-icon {
  font-size: 28px;
  margin-bottom: 4px;
}

.btn-text {
  font-size: 15px;
  font-weight: bold;
  color: white;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
}

.btn-effect {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.9);
  margin-top: 2px;
}

.feed-btn {
  background: linear-gradient(135deg, #ff9a56 0%, #ff6b35 100%);
  border: 2px solid #e55a2b;
}

.feed-btn:not(:disabled):hover {
  background: linear-gradient(135deg, #ffac70 0%, #ff7f4f 100%);
}

.play-btn {
  background: linear-gradient(135deg, #66bb6a 0%, #43a047 100%);
  border: 2px solid #388e3c;
}

.play-btn:not(:disabled):hover {
  background: linear-gradient(135deg, #81c784 0%, #66bb6a 100%);
}

.bath-btn {
  background: linear-gradient(135deg, #42a5f5 0%, #1e88e5 100%);
  border: 2px solid #1976d2;
}

.bath-btn:not(:disabled):hover {
  background: linear-gradient(135deg, #64b5f6 0%, #42a5f5 100%);
}

.heal-btn {
  background: linear-gradient(135deg, #ec407a 0%, #d81b60 100%);
  border: 2px solid #c2185b;
}

.heal-btn:not(:disabled):hover {
  background: linear-gradient(135deg, #f06292 0%, #ec407a 100%);
}
</style>
