<template>
  <div class="status-panel">
    <div class="status-header">
      <span class="status-title">宠物状态</span>
      <span class="stage-badge" :class="'stage-' + stage">{{ stageName }}</span>
    </div>
    
    <div class="status-row">
      <div class="status-item">
        <div class="status-label">
          <span class="status-icon">🍖</span>
          <span>饥饿度</span>
        </div>
        <div class="status-bar">
          <div 
            class="status-fill" 
            :style="{ width: hunger + '%' }"
            :class="getStatusClass(hunger)"
          ></div>
        </div>
        <span class="status-value" :class="getStatusClass(hunger)">{{ Math.round(hunger) }}</span>
      </div>
    </div>

    <div class="status-row">
      <div class="status-item">
        <div class="status-label">
          <span class="status-icon">😊</span>
          <span>心情</span>
        </div>
        <div class="status-bar">
          <div 
            class="status-fill" 
            :style="{ width: happiness + '%' }"
            :class="getStatusClass(happiness)"
          ></div>
        </div>
        <span class="status-value" :class="getStatusClass(happiness)">{{ Math.round(happiness) }}</span>
      </div>
    </div>

    <div class="status-row">
      <div class="status-item">
        <div class="status-label">
          <span class="status-icon">🛁</span>
          <span>清洁度</span>
        </div>
        <div class="status-bar">
          <div 
            class="status-fill" 
            :style="{ width: cleanliness + '%' }"
            :class="getStatusClass(cleanliness)"
          ></div>
        </div>
        <span class="status-value" :class="getStatusClass(cleanliness)">{{ Math.round(cleanliness) }}</span>
      </div>
    </div>

    <div class="status-row">
      <div class="status-item">
        <div class="status-label">
          <span class="status-icon">💚</span>
          <span>健康值</span>
        </div>
        <div class="status-bar">
          <div 
            class="status-fill" 
            :style="{ width: health + '%' }"
            :class="getStatusClass(health)"
          ></div>
        </div>
        <span class="status-value" :class="getStatusClass(health)">{{ Math.round(health) }}</span>
      </div>
    </div>

    <div v-if="isSick" class="sick-warning">
      ⚠️ 宠物生病了！请及时治疗
    </div>
  </div>
</template>

<script setup>
defineProps({
  hunger: Number,
  happiness: Number,
  cleanliness: Number,
  health: Number,
  stage: String,
  stageName: String,
  isSick: Boolean
})

function getStatusClass(value) {
  if (value >= 70) return 'status-good'
  if (value >= 30) return 'status-warning'
  return 'status-danger'
}
</script>

<style scoped>
.status-panel {
  background: linear-gradient(135deg, #fff9f0 0%, #fff5e6 100%);
  border-radius: 16px;
  padding: 20px;
  border: 3px solid #e8b86d;
  box-shadow: 0 4px 12px rgba(232, 184, 109, 0.2);
  width: 280px;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px dashed #e8b86d;
}

.status-title {
  font-size: 18px;
  font-weight: bold;
  color: #8b5a2b;
}

.stage-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: bold;
  color: white;
}

.stage-egg { background: linear-gradient(135deg, #ffd89b 0%, #f5a623 100%); }
.stage-baby { background: linear-gradient(135deg, #a8e6cf 0%, #56c596 100%); }
.stage-youth { background: linear-gradient(135deg, #87ceeb 0%, #4a90d9 100%); }
.stage-adult { background: linear-gradient(135deg, #dda0dd 0%, #9966cc 100%); }
.stage-old { background: linear-gradient(135deg, #b0b0b0 0%, #707070 100%); }

.status-row {
  margin-bottom: 12px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-label {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 80px;
  font-size: 13px;
  color: #666;
}

.status-icon {
  font-size: 16px;
}

.status-bar {
  flex: 1;
  height: 16px;
  background: #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #ccc;
}

.status-fill {
  height: 100%;
  border-radius: 8px;
  transition: width 0.3s ease, background-color 0.3s ease;
}

.status-good {
  background: linear-gradient(90deg, #81c784 0%, #4caf50 100%);
  color: #2e7d32;
}

.status-warning {
  background: linear-gradient(90deg, #ffd54f 0%, #ffb300 100%);
  color: #e65100;
}

.status-danger {
  background: linear-gradient(90deg, #ef5350 0%, #e53935 100%);
  color: #c62828;
  animation: pulse-danger 1s ease-in-out infinite;
}

@keyframes pulse-danger {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.status-value {
  width: 30px;
  text-align: right;
  font-size: 13px;
  font-weight: bold;
}

.sick-warning {
  margin-top: 12px;
  padding: 10px;
  background: linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%);
  border: 2px solid #ef5350;
  border-radius: 8px;
  color: #c62828;
  font-size: 13px;
  text-align: center;
  font-weight: bold;
  animation: pulse-danger 1s ease-in-out infinite;
}
</style>
