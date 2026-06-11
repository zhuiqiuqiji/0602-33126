<template>
  <div class="decoration-shop">
    <div class="shop-header">
      <span class="shop-title">🏪 装饰商店</span>
      <span class="coins">💰 {{ state.coins }}</span>
    </div>

    <div class="tab-buttons">
      <button
        v-for="tab in tabs"
        :key="tab.type"
        class="tab-btn"
        :class="{ active: activeTab === tab.type }"
        @click="activeTab = tab.type"
      >
        <span class="tab-icon">{{ tab.icon }}</span>
        <span class="tab-text">{{ tab.name }}</span>
      </button>
    </div>

    <div class="shop-content">
      <div v-if="activeTab === 'background'" class="background-section">
        <h3 class="section-title">🎨 背景选择</h3>
        <div class="items-grid">
          <div
            v-for="bg in backgroundList"
            :key="bg.id"
            class="item-card background-card"
            :class="{ owned: ownsBackground(bg.id), equipped: state.background === bg.id }"
          >
            <div class="background-preview" :style="{ background: bg.gradient, borderColor: bg.borderColor }">
              <span class="preview-icon">🏠</span>
            </div>
            <div class="item-info">
              <span class="item-name">{{ bg.name }}</span>
              <span class="item-price" v-if="bg.price > 0">💰 {{ bg.price }}</span>
              <span class="item-price free" v-else>免费</span>
            </div>
            <div class="item-actions">
              <template v-if="ownsBackground(bg.id)">
                <span class="owned-badge" v-if="state.background !== bg.id">已拥有</span>
                <button
                  v-else
                  class="action-btn equipped-btn"
                  disabled
                >
                  使用中
                </button>
                <button
                  v-if="state.background !== bg.id"
                  class="action-btn equip-btn"
                  @click="handleSetBackground(bg.id)"
                >
                  使用
                </button>
              </template>
              <button
                v-else
                class="action-btn buy-btn"
                :disabled="state.coins < bg.price"
                @click="handleBuyBackground(bg.id)"
              >
                购买
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="decorations-section">
        <h3 class="section-title">{{ currentTabIcon }} {{ currentTabName }}</h3>
        <div class="items-grid">
          <div
            v-for="item in currentDecorations"
            :key="item.id"
            class="item-card decoration-card"
            :class="{ 
              owned: item.id === 'none' || ownsDecoration(activeTab, item.id),
              equipped: isEquipped(activeTab, item.id)
            }"
          >
            <div class="item-icon">
              <span v-if="item.icon">{{ item.icon }}</span>
              <span v-else class="no-icon">❌</span>
            </div>
            <div class="item-info">
              <span class="item-name">{{ item.name }}</span>
              <span class="item-price" v-if="item.price > 0">💰 {{ item.price }}</span>
              <span class="item-price free" v-else>免费</span>
            </div>
            <div class="item-actions">
              <template v-if="item.id === 'none' || ownsDecoration(activeTab, item.id)">
                <span class="owned-badge" v-if="!isEquipped(activeTab, item.id)">已拥有</span>
                <button
                  v-else
                  class="action-btn equipped-btn"
                  disabled
                >
                  装备中
                </button>
                <button
                  v-if="!isEquipped(activeTab, item.id)"
                  class="action-btn equip-btn"
                  @click="handleEquipDecoration(activeTab, item.id)"
                >
                  装备
                </button>
              </template>
              <button
                v-else
                class="action-btn buy-btn"
                :disabled="state.coins < item.price"
                @click="handleBuyDecoration(activeTab, item.id)"
              >
                购买
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { DECORATIONS, BACKGROUNDS } from '../data/decorations'

const props = defineProps({
  state: {
    type: Object,
    required: true
  },
  ownsDecoration: {
    type: Function,
    required: true
  },
  ownsBackground: {
    type: Function,
    required: true
  }
})

const emit = defineEmits(['buyDecoration', 'buyBackground', 'equipDecoration', 'setBackground'])

const activeTab = ref('hat')

const tabs = [
  { type: 'hat', name: '头饰', icon: '🎩' },
  { type: 'glasses', name: '眼镜', icon: '👓' },
  { type: 'outfit', name: '服饰', icon: '👕' },
  { type: 'background', name: '背景', icon: '🎨' }
]

const currentTabName = computed(() => {
  const tab = tabs.find(t => t.type === activeTab.value)
  return tab ? tab.name : ''
})

const currentTabIcon = computed(() => {
  const tab = tabs.find(t => t.type === activeTab.value)
  return tab ? tab.icon : ''
})

const currentDecorations = computed(() => {
  return DECORATIONS[activeTab.value] || []
})

const backgroundList = computed(() => {
  return Object.values(BACKGROUNDS)
})

function isEquipped(type, id) {
  return props.state.equipped && props.state.equipped[type] === id
}

function handleBuyDecoration(type, id) {
  emit('buyDecoration', type, id)
}

function handleBuyBackground(id) {
  emit('buyBackground', id)
}

function handleEquipDecoration(type, id) {
  emit('equipDecoration', type, id)
}

function handleSetBackground(id) {
  emit('setBackground', id)
}
</script>

<style scoped>
.decoration-shop {
  background: linear-gradient(135deg, #f3e8ff 0%, #e8d5ff 100%);
  border-radius: 16px;
  padding: 20px;
  border: 3px solid #9c7cd4;
  box-shadow: 0 4px 12px rgba(156, 124, 212, 0.2);
  width: 420px;
  max-height: 600px;
  display: flex;
  flex-direction: column;
}

.shop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px dashed #9c7cd4;
}

.shop-title {
  font-size: 20px;
  font-weight: bold;
  color: #5a3d8c;
}

.coins {
  background: linear-gradient(135deg, #ffd700 0%, #ffb300 100%);
  padding: 6px 14px;
  border-radius: 14px;
  font-weight: bold;
  color: #5d4037;
  font-size: 14px;
}

.tab-buttons {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.tab-btn {
  flex: 1;
  min-width: 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 8px;
  border: 2px solid #b39ddb;
  border-radius: 12px;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn:hover:not(.active) {
  background: #f3e8ff;
  transform: translateY(-2px);
}

.tab-btn.active {
  background: linear-gradient(135deg, #9c7cd4 0%, #7e57c2 100%);
  border-color: #7e57c2;
  color: white;
}

.tab-icon {
  font-size: 20px;
}

.tab-text {
  font-size: 12px;
  font-weight: bold;
}

.shop-content {
  flex: 1;
  overflow-y: auto;
  padding-right: 8px;
}

.shop-content::-webkit-scrollbar {
  width: 6px;
}

.shop-content::-webkit-scrollbar-track {
  background: #f3e8ff;
  border-radius: 3px;
}

.shop-content::-webkit-scrollbar-thumb {
  background: #b39ddb;
  border-radius: 3px;
}

.section-title {
  font-size: 16px;
  color: #5a3d8c;
  margin: 0 0 12px 0;
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.item-card {
  background: white;
  border-radius: 12px;
  padding: 12px;
  border: 2px solid #e0d4f5;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.item-card:hover:not(.equipped) {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(156, 124, 212, 0.2);
}

.item-card.owned {
  border-color: #81c784;
  background: linear-gradient(135deg, #f1f8f0 0%, #e8f5e9 100%);
}

.item-card.equipped {
  border-color: #4caf50;
  background: linear-gradient(135deg, #c8e6c9 0%, #a5d6a7 100%);
}

.item-icon {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  background: linear-gradient(135deg, #f3e8ff 0%, #e8d5ff 100%);
  border-radius: 12px;
}

.no-icon {
  font-size: 24px;
  opacity: 0.5;
}

.background-preview {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  border: 3px solid;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-icon {
  font-size: 24px;
}

.item-info {
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-name {
  font-size: 13px;
  font-weight: bold;
  color: #5a3d8c;
}

.item-price {
  font-size: 12px;
  color: #ff8f00;
  font-weight: bold;
}

.item-price.free {
  color: #4caf50;
}

.item-actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.action-btn {
  width: 100%;
  padding: 8px 12px;
  border: none;
  border-radius: 8px;
  font-size: 12px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
}

.buy-btn {
  background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
  color: white;
}

.buy-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #ffb74d 0%, #ff9800 100%);
}

.buy-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
  opacity: 0.6;
}

.equip-btn {
  background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
  color: white;
}

.equip-btn:hover {
  background: linear-gradient(135deg, #64b5f6 0%, #2196f3 100%);
}

.equipped-btn {
  background: linear-gradient(135deg, #4caf50 0%, #388e3c 100%);
  color: white;
  cursor: default;
}

.owned-badge {
  padding: 6px 12px;
  background: #e8f5e9;
  color: #388e3c;
  border-radius: 8px;
  font-size: 12px;
  font-weight: bold;
  text-align: center;
}

@media (max-width: 768px) {
  .decoration-shop {
    width: 100%;
    max-width: 360px;
  }

  .items-grid {
    grid-template-columns: 1fr;
  }

  .tab-btn {
    min-width: 60px;
    padding: 8px 4px;
  }

  .tab-icon {
    font-size: 18px;
  }

  .tab-text {
    font-size: 11px;
  }
}
</style>
