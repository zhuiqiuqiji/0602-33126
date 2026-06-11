<template>
  <div class="pet-date">
    <div class="date-header">
      <span class="date-title">💕 宠物约会</span>
      <span class="date-subtitle">为你的宠物找个小伙伴吧！</span>
    </div>

    <div v-if="!matchedNpc" class="matching-section">
      <div class="player-pet-preview">
        <span class="pet-emoji-large">{{ getPetEmoji(playerPet.petType) }}</span>
        <span class="pet-name-large">{{ playerPet.petName }}</span>
      </div>
      
      <div class="matching-animation">
        <span class="heart">💖</span>
        <span class="matching-text">正在寻找约会对象...</span>
      </div>
      
      <button class="match-btn" @click="findMatch">
        🔍 开始匹配
      </button>
    </div>

    <div v-else class="date-section">
      <div class="pets-display">
        <div class="pet-card player-pet">
          <div class="pet-card-header">
            <span class="pet-role">你的宠物</span>
          </div>
          <span class="pet-emoji-large">{{ getPetEmoji(playerPet.petType) }}</span>
          <div class="pet-info">
            <span class="pet-name-large">{{ playerPet.petName }}</span>
            <span class="pet-type">{{ getPetTypeName(playerPet.petType) }}</span>
          </div>
          <div class="pet-stats-mini">
            <span title="心情">😊 {{ Math.round(playerPet.happiness) }}</span>
            <span title="健康">❤️ {{ Math.round(playerPet.health) }}</span>
          </div>
        </div>

        <div class="vs-section">
          <span class="vs-text">约会中</span>
          <span class="heart-beat">💕</span>
        </div>

        <div class="pet-card npc-pet">
          <div class="pet-card-header">
            <span class="pet-role">NPC宠物</span>
            <span class="pet-owner">主人: {{ matchedNpc.ownerName }}</span>
          </div>
          <span class="pet-emoji-large">{{ getPetEmoji(matchedNpc.petType) }}</span>
          <div class="pet-info">
            <span class="pet-name-large">{{ matchedNpc.name }}</span>
            <span class="pet-type">{{ getPetTypeName(matchedNpc.petType) }}</span>
          </div>
          <div class="pet-stats-mini">
            <span title="亲密度">💕 {{ matchedNpc.affinity }}</span>
            <span title="性格">{{ matchedNpc.personality }}</span>
          </div>
        </div>
      </div>

      <div v-if="dateResult" class="date-result" :class="resultClass">
        <div class="result-icon">{{ resultIcon }}</div>
        <div class="result-title">{{ dateResult.title }}</div>
        <div class="result-message">{{ dateResult.message }}</div>
        <div v-if="dateResult.rewards" class="rewards">
          <span v-if="dateResult.rewards.coins" class="reward-item">💰 +{{ dateResult.rewards.coins }} 金币</span>
          <span v-if="dateResult.rewards.affection" class="reward-item">💕 +{{ dateResult.rewards.affection }} 亲密度</span>
        </div>
      </div>

      <div v-else class="interaction-section">
        <div class="interaction-title">选择互动方式</div>
        <div class="interaction-buttons">
          <button class="interaction-btn chat-btn" @click="interact('chat')">
            <span class="btn-icon">💬</span>
            <span class="btn-name">聊天</span>
            <span class="btn-desc">增进了解</span>
          </button>
          <button class="interaction-btn play-btn" @click="interact('play')">
            <span class="btn-icon">🎮</span>
            <span class="btn-name">玩耍</span>
            <span class="btn-desc">一起游戏</span>
          </button>
          <button class="interaction-btn gift-btn" @click="interact('gift')">
            <span class="btn-icon">🎁</span>
            <span class="btn-name">交换礼物</span>
            <span class="btn-desc">表达心意</span>
          </button>
        </div>
      </div>

      <div class="date-actions">
        <button class="action-btn change-btn" @click="findMatch">
          🔄 换一个
        </button>
        <button class="action-btn back-btn" @click="goBack">
          🏠 返回
        </button>
      </div>
    </div>

    <div v-if="message" class="message" :class="messageType">
      {{ message }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { NPC_PETS } from '../../data/npcPets'
import { PET_TYPE_DATA } from '../../data/petTypes'

const props = defineProps({
  playerPet: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['dateComplete', 'back'])

const matchedNpc = ref(null)
const dateResult = ref(null)
const message = ref('')
const messageType = ref('success')

function showMessage(text, type = 'success') {
  message.value = text
  messageType.value = type
  setTimeout(() => {
    message.value = ''
  }, 3000)
}

function getPetEmoji(petType) {
  return PET_TYPE_DATA[petType]?.emoji || '🐾'
}

function getPetTypeName(petType) {
  return PET_TYPE_DATA[petType]?.name || '未知宠物'
}

function findMatch() {
  dateResult.value = null
  const randomIndex = Math.floor(Math.random() * NPC_PETS.length)
  matchedNpc.value = { ...NPC_PETS[randomIndex] }
  showMessage(`找到了 ${matchedNpc.value.name}！`, 'success')
}

function calculateSuccess(type) {
  const playerHappiness = props.playerPet.happiness || 50
  const playerHealth = props.playerPet.health || 50
  const npcAffinity = matchedNpc.value.affinity || 50
  
  let baseChance = 50
  
  if (type === 'chat') {
    baseChance += (playerHappiness - 50) * 0.3
    baseChance += (npcAffinity - 50) * 0.4
  } else if (type === 'play') {
    baseChance += (playerHealth - 50) * 0.4
    baseChance += (playerHappiness - 50) * 0.2
  } else if (type === 'gift') {
    baseChance += (npcAffinity - 50) * 0.5
    baseChance += (playerHappiness - 50) * 0.2
  }
  
  baseChance = Math.max(10, Math.min(90, baseChance))
  return Math.random() * 100 < baseChance
}

function interact(type) {
  const success = calculateSuccess(type)
  const rewards = { coins: 0, affection: 0 }
  
  let title, messageText
  
  if (success) {
    const bonusMultiplier = 1 + Math.random() * 0.5
    rewards.coins = Math.floor((10 + Math.random() * 20) * bonusMultiplier)
    rewards.affection = Math.floor((3 + Math.random() * 7) * bonusMultiplier)
    
    if (type === 'chat') {
      title = '聊得很开心！'
      messageText = `${props.playerPet.petName} 和 ${matchedNpc.value.name} 聊得非常投机，成为了好朋友！`
    } else if (type === 'play') {
      title = '玩得很尽兴！'
      messageText = `${props.playerPet.petName} 和 ${matchedNpc.value.name} 玩得非常开心，感情升温了！`
    } else {
      title = '礼物交换成功！'
      messageText = `${props.playerPet.petName} 和 ${matchedNpc.value.name} 交换了精心准备的礼物，非常感动！`
    }
  } else {
    rewards.coins = Math.floor(5 + Math.random() * 10)
    rewards.affection = Math.floor(1 + Math.random() * 3)
    
    if (type === 'chat') {
      title = '有点尴尬...'
      messageText = `${props.playerPet.petName} 和 ${matchedNpc.value.name} 似乎没有太多共同话题，但还是礼貌地交流了。`
    } else if (type === 'play') {
      title = '有点小摩擦...'
      messageText = `${props.playerPet.petName} 和 ${matchedNpc.value.name} 玩耍时发生了一点小争执，但很快就和好了。`
    } else {
      title = '礼物不太合适...'
      messageText = `${matchedNpc.value.name} 对 ${props.playerPet.petName} 的礼物反应平平，但还是礼貌地收下了。`
    }
  }
  
  dateResult.value = {
    success,
    title,
    message: messageText,
    rewards
  }
  
  emit('dateComplete', {
    success,
    interactionType: type,
    npc: matchedNpc.value,
    rewards
  })
}

const resultClass = computed(() => {
  if (!dateResult.value) return ''
  return dateResult.value.success ? 'success' : 'partial'
})

const resultIcon = computed(() => {
  if (!dateResult.value) return ''
  return dateResult.value.success ? '🎉' : '😊'
})

function goBack() {
  matchedNpc.value = null
  dateResult.value = null
  emit('back')
}
</script>

<style scoped>
.pet-date {
  background: linear-gradient(135deg, #fff9f0 0%, #fff5e6 100%);
  border-radius: 16px;
  padding: 20px;
  border: 3px solid #e8b86d;
  box-shadow: 0 4px 12px rgba(232, 184, 109, 0.2);
  max-width: 700px;
  margin: 0 auto;
}

.date-header {
  text-align: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px dashed #e8b86d;
}

.date-title {
  font-size: 22px;
  font-weight: bold;
  color: #8b5a2b;
  display: block;
}

.date-subtitle {
  font-size: 13px;
  color: #a0826d;
  margin-top: 5px;
}

.matching-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 40px 20px;
}

.player-pet-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.pet-emoji-large {
  font-size: 64px;
}

.pet-name-large {
  font-size: 20px;
  font-weight: bold;
  color: #5d4037;
}

.matching-animation {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.heart {
  font-size: 48px;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

.matching-text {
  color: #888;
  font-size: 14px;
}

.match-btn {
  padding: 15px 40px;
  font-size: 16px;
  font-weight: bold;
  color: white;
  background: linear-gradient(135deg, #e91e63 0%, #c2185b 100%);
  border: none;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(233, 30, 99, 0.3);
}

.match-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(233, 30, 99, 0.4);
}

.date-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.pets-display {
  display: flex;
  justify-content: center;
  align-items: stretch;
  gap: 20px;
  flex-wrap: wrap;
}

.pet-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 2px solid #e0d0b0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  min-width: 200px;
  flex: 1;
  max-width: 240px;
}

.player-pet {
  border-color: #4caf50;
  background: linear-gradient(135deg, #f1f8e9 0%, #e8f5e9 100%);
}

.npc-pet {
  border-color: #e91e63;
  background: linear-gradient(135deg, #fce4ec 0%, #f8bbd9 100%);
}

.pet-card-header {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.pet-role {
  font-size: 12px;
  font-weight: bold;
  padding: 3px 8px;
  border-radius: 10px;
  background: rgba(0,0,0,0.1);
}

.pet-owner {
  font-size: 11px;
  color: #666;
}

.pet-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.pet-type {
  font-size: 13px;
  color: #888;
}

.pet-stats-mini {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #666;
  background: rgba(255,255,255,0.6);
  padding: 6px 12px;
  border-radius: 15px;
}

.vs-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 0 10px;
}

.vs-text {
  font-size: 16px;
  font-weight: bold;
  color: #e91e63;
}

.heart-beat {
  font-size: 36px;
  animation: heartbeat 1s ease-in-out infinite;
}

@keyframes heartbeat {
  0%, 100% { transform: scale(1); }
  25% { transform: scale(1.1); }
  50% { transform: scale(1); }
  75% { transform: scale(1.1); }
}

.date-result {
  padding: 20px;
  border-radius: 12px;
  text-align: center;
  animation: fadeIn 0.5s ease;
}

.date-result.success {
  background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
  border: 2px solid #4caf50;
}

.date-result.partial {
  background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
  border: 2px solid #ff9800;
}

.result-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.result-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.result-message {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
  line-height: 1.5;
}

.rewards {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.reward-item {
  background: rgba(255,255,255,0.8);
  padding: 8px 16px;
  border-radius: 20px;
  font-weight: bold;
  color: #5d4037;
}

.interaction-section {
  text-align: center;
}

.interaction-title {
  font-size: 16px;
  font-weight: bold;
  color: #5d4037;
  margin-bottom: 15px;
}

.interaction-buttons {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.interaction-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 15px 10px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
  border: 2px solid transparent;
}

.interaction-btn:hover {
  transform: translateY(-3px);
}

.chat-btn {
  border-color: #2196f3;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
}

.chat-btn:hover {
  box-shadow: 0 6px 20px rgba(33, 150, 243, 0.3);
}

.play-btn {
  border-color: #ff9800;
  background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
}

.play-btn:hover {
  box-shadow: 0 6px 20px rgba(255, 152, 0, 0.3);
}

.gift-btn {
  border-color: #e91e63;
  background: linear-gradient(135deg, #fce4ec 0%, #f8bbd9 100%);
}

.gift-btn:hover {
  box-shadow: 0 6px 20px rgba(233, 30, 99, 0.3);
}

.btn-icon {
  font-size: 32px;
}

.btn-name {
  font-size: 14px;
  font-weight: bold;
  color: #333;
}

.btn-desc {
  font-size: 11px;
  color: #888;
}

.date-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
  flex-wrap: wrap;
}

.action-btn {
  padding: 10px 25px;
  font-size: 14px;
  font-weight: bold;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.change-btn {
  background: linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%);
  color: white;
}

.back-btn {
  background: linear-gradient(135deg, #757575 0%, #616161 100%);
  color: white;
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}

.message {
  margin-top: 16px;
  padding: 12px;
  border-radius: 8px;
  text-align: center;
  font-weight: bold;
  animation: fadeIn 0.3s ease;
}

.message.success {
  background: #e8f5e9;
  color: #2e7d32;
  border: 1px solid #4caf50;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 600px) {
  .pets-display {
    flex-direction: column;
  }
  
  .pet-card {
    max-width: 100%;
  }
  
  .interaction-buttons {
    grid-template-columns: 1fr;
  }
  
  .vs-section {
    flex-direction: row;
    padding: 10px 0;
  }
}
</style>
