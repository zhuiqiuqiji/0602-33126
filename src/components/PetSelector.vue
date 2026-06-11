<template>
  <div class="pet-selector">
    <h3>选择你的宠物</h3>
    <div class="pet-grid">
      <div 
        v-for="pet in petList" 
        :key="pet.id"
        class="pet-card"
        :class="{ selected: selectedType === pet.id }"
        @click="selectPet(pet.id)"
      >
        <div class="pet-emoji">{{ pet.emoji }}</div>
        <div class="pet-info">
          <div class="pet-name">{{ pet.name }}</div>
          <div class="pet-rarity" :style="{ color: rarityColor(pet.rarity) }">
            {{ rarityName(pet.rarity) }}
          </div>
        </div>
        <div class="pet-stats">
          <div v-if="pet.baseStats.hunger" class="stat-bonus" :class="pet.baseStats.hunger > 0 ? 'positive' : 'negative'">
            🍖 {{ pet.baseStats.hunger > 0 ? '+' : '' }}{{ pet.baseStats.hunger }}
          </div>
          <div v-if="pet.baseStats.happiness" class="stat-bonus" :class="pet.baseStats.happiness > 0 ? 'positive' : 'negative'">
            😊 {{ pet.baseStats.happiness > 0 ? '+' : '' }}{{ pet.baseStats.happiness }}
          </div>
          <div v-if="pet.baseStats.cleanliness" class="stat-bonus" :class="pet.baseStats.cleanliness > 0 ? 'positive' : 'negative'">
            🛁 {{ pet.baseStats.cleanliness > 0 ? '+' : '' }}{{ pet.baseStats.cleanliness }}
          </div>
          <div v-if="pet.baseStats.health" class="stat-bonus" :class="pet.baseStats.health > 0 ? 'positive' : 'negative'">
            💚 {{ pet.baseStats.health > 0 ? '+' : '' }}{{ pet.baseStats.health }}
          </div>
        </div>
      </div>
    </div>
    <div class="name-input">
      <label>给它取个名字：</label>
      <input v-model="petName" type="text" placeholder="小宝贝" maxlength="10" />
    </div>
    <button class="confirm-btn" @click="confirmSelection">
      🐣 开始养成
    </button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { PET_TYPE_DATA, RARITY_COLORS, RARITY_NAMES } from '../data/petTypes'

const emit = defineEmits(['select'])

const selectedType = ref('cat')
const petName = ref('')

const petList = computed(() => Object.values(PET_TYPE_DATA))

function rarityColor(rarity) {
  return RARITY_COLORS[rarity] || '#999'
}

function rarityName(rarity) {
  return RARITY_NAMES[rarity] || '普通'
}

function selectPet(id) {
  selectedType.value = id
}

function confirmSelection() {
  emit('select', selectedType.value, petName.value || '小宝贝')
}
</script>

<style scoped>
.pet-selector {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  max-width: 600px;
  width: 100%;
}

.pet-selector h3 {
  text-align: center;
  color: #5a4a8f;
  margin-bottom: 20px;
  font-size: 22px;
}

.pet-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
  padding: 8px;
}

.pet-card {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 3px solid transparent;
}

.pet-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.pet-card.selected {
  border-color: #7c3aed;
  background: linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%);
}

.pet-emoji {
  font-size: 40px;
  text-align: center;
  margin-bottom: 8px;
}

.pet-info {
  text-align: center;
  margin-bottom: 8px;
}

.pet-name {
  font-weight: bold;
  color: #333;
  font-size: 14px;
}

.pet-rarity {
  font-size: 11px;
  font-weight: bold;
}

.pet-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  justify-content: center;
}

.stat-bonus {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.8);
}

.stat-bonus.positive {
  color: #2e7d32;
}

.stat-bonus.negative {
  color: #c62828;
}

.name-input {
  margin-top: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: center;
}

.name-input label {
  font-weight: bold;
  color: #555;
}

.name-input input {
  padding: 10px 16px;
  border: 2px solid #ddd;
  border-radius: 10px;
  font-size: 15px;
  outline: none;
  transition: border-color 0.2s ease;
}

.name-input input:focus {
  border-color: #7c3aed;
}

.confirm-btn {
  width: 100%;
  margin-top: 20px;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
}

.confirm-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}
</style>
