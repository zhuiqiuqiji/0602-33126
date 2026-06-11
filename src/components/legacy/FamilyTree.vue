<template>
  <div class="legacy-system">
    <div class="tabs">
      <button 
        class="tab-btn" 
        :class="{ active: activeTab === 'tree' }"
        @click="activeTab = 'tree'"
      >
        🌳 家族树
      </button>
      <button 
        class="tab-btn" 
        :class="{ active: activeTab === 'memorial' }"
        @click="activeTab = 'memorial'"
      >
        🏛️ 纪念堂
      </button>
    </div>

    <div v-if="activeTab === 'tree'" class="family-tree">
      <h3>家族族谱</h3>
      <div v-if="!lineage || lineage.length === 0" class="empty-state">
        <p class="empty-icon">🌱</p>
        <p>暂无族谱记录</p>
        <p class="empty-desc">当老年宠物离世并孕育后代后，族谱将开始记录</p>
      </div>
      <div v-else class="tree-container">
        <div 
          v-for="(ancestor, index) in lineage" 
          :key="index"
          class="ancestor-card"
        >
          <div class="ancestor-header">
            <span class="gen-badge">第{{ ancestor.generation }}代</span>
            <span class="ancestor-name">{{ ancestor.name }}</span>
            <span class="ancestor-type">{{ getPetEmoji(ancestor.petType) }}</span>
          </div>
          <div class="ancestor-info">
            <div class="info-item">
              <span class="info-label">🕒 存活</span>
              <span class="info-value">{{ formatTime(ancestor.age) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">⏱️ 总时长</span>
              <span class="info-value">{{ formatTime(ancestor.totalPlayTime) }}</span>
            </div>
          </div>
          <div v-if="ancestor.trophies && ancestor.trophies.length > 0" class="ancestor-trophies">
            <span v-for="t in ancestor.trophies" :key="t.earnedAt" class="trophy" :title="t.name">
              {{ t.icon }}
            </span>
          </div>
          <div class="inheritance">
            <span class="inherit-label">属性继承</span>
            <span class="inherit-value">+{{ getInheritedBonus(ancestor) }}</span>
          </div>
          <div class="death-date">
            📅 {{ formatDate(ancestor.diedAt) }}
          </div>
        </div>
      </div>
    </div>

    <div v-if="activeTab === 'memorial'" class="memorial-hall">
      <h3>宠物纪念堂</h3>
      <div v-if="!lineage || lineage.length === 0" class="empty-state">
        <p class="empty-icon">🕯️</p>
        <p>暂无纪念</p>
        <p class="empty-desc">你养育的每一只宠物都将被永远铭记</p>
      </div>
      <div v-else class="memorial-list">
        <div 
          v-for="(ancestor, index) in lineage" 
          :key="index"
          class="memorial-item"
        >
          <div class="memorial-photo">
            <span class="pet-emoji-large">{{ getPetEmoji(ancestor.petType) }}</span>
            <div class="memorial-frame"></div>
          </div>
          <div class="memorial-info">
            <h4 class="memorial-name">{{ ancestor.name }}</h4>
            <p class="memorial-generation">第 {{ ancestor.generation }} 代</p>
            <div class="memorial-dates">
              <span>🎂 诞生</span>
              <span>🕊️ {{ formatDate(ancestor.diedAt) }}</span>
            </div>
            <div class="memorial-achievements">
              <div class="achievement">
                <span class="achievement-icon">⏱️</span>
                <span>{{ formatTime(ancestor.totalPlayTime) }}</span>
              </div>
              <div class="achievement">
                <span class="achievement-icon">🏆</span>
                <span>{{ ancestor.trophies?.length || 0 }} 奖杯</span>
              </div>
              <div class="achievement">
                <span class="achievement-icon">💕</span>
                <span>{{ getAverageStatus(ancestor) }} 平均属性</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { PET_TYPE_DATA } from '../../data/petTypes'

defineProps({
  lineage: {
    type: Array,
    default: () => []
  }
})

const activeTab = ref('tree')

function getPetEmoji(type) {
  return PET_TYPE_DATA[type]?.emoji || '🐾'
}

function formatTime(seconds) {
  if (!seconds) return '0秒'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  if (mins > 60) {
    const hours = Math.floor(mins / 60)
    const m = mins % 60
    return `${hours}小时${m}分`
  }
  if (mins > 0) {
    return `${mins}分${secs}秒`
  }
  return `${secs}秒`
}

function formatDate(timestamp) {
  if (!timestamp) return '-'
  return new Date(timestamp).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function getAverageStatus(ancestor) {
  if (ancestor.averageStatus !== undefined) {
    return Math.round(ancestor.averageStatus)
  }
  if (ancestor.hunger !== undefined) {
    return Math.round((ancestor.hunger + ancestor.happiness + ancestor.cleanliness + ancestor.health) / 4)
  }
  return 0
}

function getInheritedBonus(ancestor) {
  const avg = getAverageStatus(ancestor)
  return Math.round(avg * 0.2)
}
</script>

<style scoped>
.legacy-system {
  background: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  max-width: 600px;
  width: 100%;
}

.tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.tab-btn {
  flex: 1;
  padding: 12px;
  border: 2px solid #e0e0e0;
  background: #f5f5f5;
  border-radius: 10px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: #667eea;
  color: white;
}

.tab-btn:hover:not(.active) {
  background: #eee;
}

.family-tree h3, .memorial-hall h3 {
  color: #5a4a8f;
  margin-bottom: 16px;
  text-align: center;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.empty-desc {
  font-size: 12px;
  margin-top: 8px;
}

.tree-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
  padding: 8px;
}

.ancestor-card {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  padding: 16px;
  border-left: 4px solid #667eea;
}

.ancestor-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.gen-badge {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: bold;
}

.ancestor-name {
  font-weight: bold;
  color: #333;
  font-size: 16px;
}

.ancestor-type {
  font-size: 24px;
  margin-left: auto;
}

.ancestor-info {
  display: flex;
  gap: 20px;
  margin-bottom: 10px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #666;
}

.ancestor-trophies {
  margin-bottom: 10px;
}

.trophy {
  font-size: 20px;
  margin-right: 4px;
}

.inheritance {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 8px;
  margin-bottom: 8px;
}

.inherit-label {
  font-size: 12px;
  color: #667eea;
  font-weight: bold;
}

.inherit-value {
  font-size: 12px;
  color: #4caf50;
  font-weight: bold;
}

.death-date {
  font-size: 11px;
  color: #999;
  text-align: right;
}

.memorial-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 450px;
  overflow-y: auto;
  padding: 8px;
}

.memorial-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%);
  border-radius: 12px;
}

.memorial-photo {
  position: relative;
  width: 80px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.pet-emoji-large {
  font-size: 56px;
  z-index: 1;
}

.memorial-frame {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: 4px solid #8b6914;
  border-radius: 8px;
  background: rgba(139, 105, 20, 0.1);
}

.memorial-info {
  flex: 1;
}

.memorial-name {
  font-size: 18px;
  color: #333;
  margin: 0 0 4px 0;
}

.memorial-generation {
  font-size: 12px;
  color: #667eea;
  margin: 0 0 8px 0;
  font-weight: bold;
}

.memorial-dates {
  display: flex;
  gap: 16px;
  font-size: 11px;
  color: #888;
  margin-bottom: 12px;
}

.memorial-achievements {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.achievement {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #666;
  padding: 4px 10px;
  background: white;
  border-radius: 12px;
}

.achievement-icon {
  font-size: 14px;
}
</style>
