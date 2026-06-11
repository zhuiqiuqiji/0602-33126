<template>
  <div class="status-panel">
    <div class="status-header">
      <span class="status-title">宠物状态</span>
      <div class="header-right">
        <span class="coins">💰 {{ state.coins }}</span>
        <span class="stage-badge" :class="'stage-' + state.stage">{{ stageName }}</span>
      </div>
    </div>
    
    <div class="pet-type-info">
      <span class="type-emoji">{{ petTypeData.emoji }}</span>
      <span class="type-name">{{ petTypeData.name }}</span>
      <span class="affection" v-if="aiMemory">
        💕 亲密度: {{ aiMemory.affection }}
      </span>
    </div>

    <div v-if="aiMemory && aiMemory.favoriteAction" class="favorite-action">
      💝 最爱: {{ actionName(aiMemory.favoriteAction) }}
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
            :style="{ width: state.hunger + '%' }"
            :class="getStatusClass(state.hunger)"
          ></div>
        </div>
        <span class="status-value" :class="getStatusClass(state.hunger)">{{ Math.round(state.hunger) }}</span>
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
            :style="{ width: state.happiness + '%' }"
            :class="getStatusClass(state.happiness)"
          ></div>
        </div>
        <span class="status-value" :class="getStatusClass(state.happiness)">{{ Math.round(state.happiness) }}</span>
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
            :style="{ width: state.cleanliness + '%' }"
            :class="getStatusClass(state.cleanliness)"
          ></div>
        </div>
        <span class="status-value" :class="getStatusClass(state.cleanliness)">{{ Math.round(state.cleanliness) }}</span>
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
            :style="{ width: state.health + '%' }"
            :class="getStatusClass(state.health)"
          ></div>
        </div>
        <span class="status-value" :class="getStatusClass(state.health)">{{ Math.round(state.health) }}</span>
      </div>
    </div>

    <div v-if="state.trophies && state.trophies.length > 0" class="trophies">
      <span class="trophies-label">🏆 奖杯:</span>
      <span class="trophy" v-for="t in state.trophies.slice(0, 3)" :key="t.earnedAt" :title="t.name">
        {{ t.icon }}
      </span>
    </div>

    <div v-if="state.isSick" class="sick-warning">
      ⚠️ 宠物生病了！请及时治疗
    </div>
  </div>
</template>

<script setup>
import { PET_TYPE_DATA } from '../data/petTypes'
import { computed } from 'vue'

const props = defineProps({
  state: Object,
  stageName: String,
  aiMemory: Object
})

const petTypeData = computed(() => PET_TYPE_DATA[props.state.petType] || PET_TYPE_DATA.cat)

function getStatusClass(value) {
  if (value >= 70) return 'status-good'
  if (value >= 30) return 'status-warning'
  return 'status-danger'
}

function actionName(action) {
  const names = {
    feed: '喂食',
    play: '玩耍',
    bath: '洗澡',
    heal: '看病'
  }
  return names[action] || action
}
</script>

<style scoped>
.status-panel {
  background: linear-gradient(135deg, #fff9f0 0%, #fff5e6 100%);
  border-radius: 16px;
  padding: 20px;
  border: 3px solid #e8b86d;
  box-shadow: 0 4px 12px rgba(232, 184, 109, 0.2);
  width: 320px;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 2px dashed #e8b86d;
}

.status-title {
  font-size: 18px;
  font-weight: bold;
  color: #8b5a2b;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.coins {
  background: linear-gradient(135deg, #ffd700 0%, #ffb300 100%);
  padding: 4px 10px;
  border-radius: 12px;
  font-weight: bold;
  color: #5d4037;
  font-size: 13px;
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
.stage-adult { background: linear-gradient(135deg, #dda0dd 0%, #9966cc 100%); }
.stage-old { background: linear-gradient(135deg, #b0b0b0 0%, #707070 100%); }

.pet-type-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 10px;
}

.type-emoji {
  font-size: 24px;
}

.type-name {
  font-weight: bold;
  color: #555;
}

.affection {
  margin-left: auto;
  font-size: 12px;
  color: #e91e63;
}

.favorite-action {
  font-size: 12px;
  color: #795548;
  margin-bottom: 10px;
  text-align: center;
  padding: 4px;
  background: rgba(255, 192, 203, 0.3);
  border-radius: 8px;
}

.status-row {
  margin-bottom: 10px;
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

.trophies {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  padding: 8px;
  background: rgba(255, 248, 225, 0.8);
  border-radius: 8px;
}

.trophies-label {
  font-size: 12px;
  color: #666;
}

.trophy {
  font-size: 18px;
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
