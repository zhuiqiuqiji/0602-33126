<template>
  <div class="pet-contest">
    <div class="contest-header">
      <span class="contest-title">🏆 宠物比赛</span>
      <span class="contest-subtitle">参加比赛赢取奖杯和金币！</span>
    </div>

    <div v-if="!selectedContest" class="contest-selection">
      <div class="contest-grid">
        <div 
          v-for="(contest, key) in CONTEST_DATA" 
          :key="key"
          class="contest-card"
          @click="selectContest(key)"
        >
          <span class="contest-icon">{{ contest.icon }}</span>
          <span class="contest-name">{{ contest.name }}</span>
          <span class="contest-desc">{{ contest.description }}</span>
          <div class="contest-info">
            <span class="info-item">
              主属性: {{ getStatName(contest.mainStat) }}
            </span>
            <span class="info-item">
              奖励: 💰 50-150
            </span>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="!contestStarted" class="contest-ready">
      <div class="selected-contest-info">
        <span class="contest-icon-large">{{ CONTEST_DATA[selectedContest].icon }}</span>
        <h2 class="contest-name-large">{{ CONTEST_DATA[selectedContest].name }}</h2>
        <p class="contest-desc-large">{{ CONTEST_DATA[selectedContest].description }}</p>
      </div>

      <div class="contestants-preview">
        <div class="contestant-card player">
          <div class="contestant-badge">你的宠物</div>
          <span class="pet-emoji">{{ getPetEmoji(playerPet.petType) }}</span>
          <span class="pet-name">{{ playerPet.petName }}</span>
          <div class="contestant-stats">
            <div class="stat-row">
              <span class="stat-label">{{ getStatName(CONTEST_DATA[selectedContest].mainStat) }}</span>
              <span class="stat-value main-stat">
                {{ Math.round(playerPet[CONTEST_DATA[selectedContest].mainStat]) }}
              </span>
            </div>
            <div 
              v-for="stat in CONTEST_DATA[selectedContest].bonusStats" 
              :key="stat"
              class="stat-row"
            >
              <span class="stat-label">{{ getStatName(stat) }}</span>
              <span class="stat-value">{{ Math.round(playerPet[stat]) }}</span>
            </div>
          </div>
        </div>

        <div class="vs-section">
          <span class="vs-text">VS</span>
        </div>

        <div class="contestant-card npc">
          <div class="contestant-badge">对手</div>
          <span class="pet-emoji">{{ getPetEmoji(opponent.petType) }}</span>
          <span class="pet-name">{{ opponent.name }}</span>
          <span class="pet-owner">主人: {{ opponent.ownerName }}</span>
          <div class="contestant-stats">
            <div class="stat-row">
              <span class="stat-label">{{ getStatName(CONTEST_DATA[selectedContest].mainStat) }}</span>
              <span class="stat-value main-stat">
                {{ Math.round(opponent.stats[CONTEST_DATA[selectedContest].mainStat]) }}
              </span>
            </div>
            <div 
              v-for="stat in CONTEST_DATA[selectedContest].bonusStats" 
              :key="stat"
              class="stat-row"
            >
              <span class="stat-label">{{ getStatName(stat) }}</span>
              <span class="stat-value">{{ Math.round(opponent.stats[stat]) }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="contest-actions">
        <button class="action-btn start-btn" @click="startContest">
          🎯 开始比赛
        </button>
        <button class="action-btn change-opponent-btn" @click="changeOpponent">
          🔄 换对手
        </button>
        <button class="action-btn back-btn" @click="goBack">
          🏠 返回
        </button>
      </div>
    </div>

    <div v-else class="contest-result" :class="resultClass">
      <div v-if="!contestEnded" class="contest-animation">
        <div class="competing">
          <span class="pet-emoji competing-pet" :class="{ shake: true }">
            {{ getPetEmoji(playerPet.petType) }}
          </span>
          <span class="competing-text">比赛进行中...</span>
          <span class="pet-emoji competing-pet" :class="{ shake: true }">
            {{ getPetEmoji(opponent.petType) }}
          </span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progress + '%' }"></div>
        </div>
      </div>

      <div v-else class="result-content">
        <div class="result-icon">{{ resultIcon }}</div>
        <div class="result-title">{{ contestResult.title }}</div>
        <div class="result-message">{{ contestResult.message }}</div>
        
        <div class="score-display">
          <div class="score-item player-score">
            <span class="score-label">{{ playerPet.petName }}</span>
            <span class="score-value">{{ contestResult.playerScore }}</span>
          </div>
          <div class="score-vs">:</div>
          <div class="score-item npc-score">
            <span class="score-label">{{ opponent.name }}</span>
            <span class="score-value">{{ contestResult.opponentScore }}</span>
          </div>
        </div>

        <div v-if="contestResult.rewards" class="rewards">
          <span v-if="contestResult.rewards.coins" class="reward-item">
            💰 +{{ contestResult.rewards.coins }} 金币
          </span>
          <span v-if="contestResult.rewards.trophy" class="reward-item">
            🏆 获得 {{ contestResult.rewards.trophy.name }}
          </span>
        </div>

        <div class="result-actions">
          <button class="action-btn again-btn" @click="playAgain">
            🔄 再来一局
          </button>
          <button class="action-btn change-contest-btn" @click="changeContest">
            📋 换比赛
          </button>
          <button class="action-btn back-btn" @click="goBack">
            🏠 返回
          </button>
        </div>
      </div>
    </div>

    <div v-if="message" class="message" :class="messageType">
      {{ message }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { NPC_PETS, CONTEST_DATA } from '../../data/npcPets'
import { PET_TYPE_DATA } from '../../data/petTypes'

const props = defineProps({
  playerPet: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['contestComplete', 'back'])

const selectedContest = ref(null)
const opponent = ref(null)
const contestStarted = ref(false)
const contestEnded = ref(false)
const contestResult = ref(null)
const progress = ref(0)
const message = ref('')
const messageType = ref('success')
let progressTimer = null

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

function getStatName(stat) {
  const names = {
    hunger: '🍖 饥饿度',
    happiness: '😊 心情',
    cleanliness: '🛁 清洁度',
    health: '❤️ 健康值'
  }
  return names[stat] || stat
}

function selectContest(contestKey) {
  selectedContest.value = contestKey
  selectRandomOpponent()
  showMessage(`选择了 ${CONTEST_DATA[contestKey].name}！`, 'success')
}

function selectRandomOpponent() {
  const randomIndex = Math.floor(Math.random() * NPC_PETS.length)
  opponent.value = { ...NPC_PETS[randomIndex] }
}

function changeOpponent() {
  selectRandomOpponent()
  showMessage('已更换对手！', 'success')
}

function calculateScore(pet, contestData, isPlayer = true) {
  const stats = isPlayer ? pet : pet.stats
  const mainStat = stats[contestData.mainStat] || 50
  let score = mainStat * 2
  
  contestData.bonusStats.forEach(stat => {
    score += (stats[stat] || 50) * 0.5
  })
  
  const randomFactor = 0.8 + Math.random() * 0.4
  return Math.round(score * randomFactor)
}

function startContest() {
  contestStarted.value = true
  contestEnded.value = false
  progress.value = 0
  
  progressTimer = setInterval(() => {
    progress.value += 2
    if (progress.value >= 100) {
      clearInterval(progressTimer)
      endContest()
    }
  }, 50)
}

function endContest() {
  const contestData = CONTEST_DATA[selectedContest.value]
  const playerScore = calculateScore(props.playerPet, contestData, true)
  const opponentScore = calculateScore(opponent.value, contestData, false)
  
  const won = playerScore > opponentScore
  const rewards = { coins: 0, trophy: null }
  let title, messageText
  
  if (won) {
    rewards.coins = 100 + Math.floor(Math.random() * 50)
    rewards.trophy = {
      name: contestData.name + '冠军',
      icon: contestData.icon,
      contestType: selectedContest.value,
      earnedAt: Date.now()
    }
    title = '🎉 获胜了！'
    messageText = `${props.playerPet.petName} 在 ${contestData.name} 中表现出色，击败了 ${opponent.value.name}！`
  } else if (playerScore === opponentScore) {
    rewards.coins = 50 + Math.floor(Math.random() * 30)
    title = '🤝 平局！'
    messageText = `${props.playerPet.petName} 和 ${opponent.value.name} 实力相当，打成了平局！`
  } else {
    rewards.coins = 20 + Math.floor(Math.random() * 20)
    title = '😢 惜败...'
    messageText = `${props.playerPet.petName} 虽然很努力，但还是输给了 ${opponent.value.name}。再接再厉！`
  }
  
  contestResult.value = {
    won,
    title,
    message: messageText,
    playerScore,
    opponentScore,
    rewards
  }
  
  contestEnded.value = true
  
  emit('contestComplete', {
    contestType: selectedContest.value,
    won,
    opponent: opponent.value,
    playerScore,
    opponentScore,
    rewards
  })
}

const resultClass = computed(() => {
  if (!contestResult.value) return ''
  if (contestResult.value.won) return 'win'
  if (contestResult.value.playerScore === contestResult.value.opponentScore) return 'draw'
  return 'lose'
})

const resultIcon = computed(() => {
  if (!contestResult.value) return ''
  if (contestResult.value.won) return '🏆'
  if (contestResult.value.playerScore === contestResult.value.opponentScore) return '🤝'
  return '💪'
})

function playAgain() {
  contestStarted.value = false
  contestEnded.value = false
  contestResult.value = null
  progress.value = 0
  selectRandomOpponent()
}

function changeContest() {
  selectedContest.value = null
  opponent.value = null
  contestStarted.value = false
  contestEnded.value = false
  contestResult.value = null
  progress.value = 0
}

function goBack() {
  selectedContest.value = null
  opponent.value = null
  contestStarted.value = false
  contestEnded.value = false
  contestResult.value = null
  progress.value = 0
  if (progressTimer) {
    clearInterval(progressTimer)
  }
  emit('back')
}

onUnmounted(() => {
  if (progressTimer) {
    clearInterval(progressTimer)
  }
})
</script>

<style scoped>
.pet-contest {
  background: linear-gradient(135deg, #fff9f0 0%, #fff5e6 100%);
  border-radius: 16px;
  padding: 20px;
  border: 3px solid #e8b86d;
  box-shadow: 0 4px 12px rgba(232, 184, 109, 0.2);
  max-width: 800px;
  margin: 0 auto;
}

.contest-header {
  text-align: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px dashed #e8b86d;
}

.contest-title {
  font-size: 22px;
  font-weight: bold;
  color: #8b5a2b;
  display: block;
}

.contest-subtitle {
  font-size: 13px;
  color: #a0826d;
  margin-top: 5px;
}

.contest-selection {
  padding: 10px 0;
}

.contest-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.contest-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 2px solid #e0d0b0;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
}

.contest-card:hover {
  transform: translateY(-3px);
  border-color: #ff9800;
  box-shadow: 0 6px 20px rgba(255, 152, 0, 0.3);
}

.contest-icon {
  font-size: 48px;
}

.contest-name {
  font-size: 16px;
  font-weight: bold;
  color: #5d4037;
}

.contest-desc {
  font-size: 12px;
  color: #888;
  line-height: 1.4;
}

.contest-info {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 8px;
  padding-top: 10px;
  border-top: 1px dashed #eee;
}

.info-item {
  font-size: 11px;
  color: #666;
}

.contest-ready {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.selected-contest-info {
  text-align: center;
  padding: 20px;
  background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
  border-radius: 12px;
  border: 2px solid #ff9800;
}

.contest-icon-large {
  font-size: 64px;
  display: block;
  margin-bottom: 10px;
}

.contest-name-large {
  font-size: 24px;
  font-weight: bold;
  color: #e65100;
  margin: 0 0 8px 0;
}

.contest-desc-large {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.contestants-preview {
  display: flex;
  justify-content: center;
  align-items: stretch;
  gap: 20px;
  flex-wrap: wrap;
}

.contestant-card {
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
  max-width: 260px;
}

.contestant-card.player {
  border-color: #4caf50;
  background: linear-gradient(135deg, #f1f8e9 0%, #e8f5e9 100%);
}

.contestant-card.npc {
  border-color: #f44336;
  background: linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%);
}

.contestant-badge {
  font-size: 12px;
  font-weight: bold;
  padding: 4px 12px;
  border-radius: 12px;
  background: rgba(0,0,0,0.1);
  margin-bottom: 5px;
}

.pet-emoji {
  font-size: 56px;
}

.pet-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.pet-owner {
  font-size: 12px;
  color: #888;
}

.contestant-stats {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed #eee;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.stat-label {
  color: #666;
}

.stat-value {
  font-weight: bold;
  color: #555;
}

.stat-value.main-stat {
  color: #ff9800;
  font-size: 16px;
}

.vs-section {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 15px;
}

.vs-text {
  font-size: 28px;
  font-weight: bold;
  color: #ff5722;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
}

.contest-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
  flex-wrap: wrap;
}

.action-btn {
  padding: 12px 28px;
  font-size: 14px;
  font-weight: bold;
  border: none;
  border-radius: 22px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.start-btn {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  color: white;
}

.change-opponent-btn {
  background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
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

.contest-result {
  min-height: 300px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.contest-result.win {
  background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
  border-radius: 12px;
  padding: 30px;
}

.contest-result.draw {
  background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
  border-radius: 12px;
  padding: 30px;
}

.contest-result.lose {
  background: linear-gradient(135deg, #fce4ec 0%, #f8bbd9 100%);
  border-radius: 12px;
  padding: 30px;
}

.contest-animation {
  text-align: center;
}

.competing {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 30px;
  margin-bottom: 30px;
}

.competing-pet {
  font-size: 72px;
}

.competing-pet.shake {
  animation: shake 0.5s ease-in-out infinite;
}

@keyframes shake {
  0%, 100% { transform: translateX(0) rotate(0); }
  25% { transform: translateX(-5px) rotate(-5deg); }
  75% { transform: translateX(5px) rotate(5deg); }
}

.competing-text {
  font-size: 18px;
  font-weight: bold;
  color: #5d4037;
}

.progress-bar {
  width: 100%;
  height: 20px;
  background: #e0e0e0;
  border-radius: 10px;
  overflow: hidden;
  border: 2px solid #ccc;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #ff9800 0%, #ff5722 100%);
  border-radius: 10px;
  transition: width 0.1s linear;
}

.result-content {
  text-align: center;
  animation: fadeIn 0.5s ease;
}

.result-icon {
  font-size: 64px;
  margin-bottom: 15px;
}

.result-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.result-message {
  font-size: 14px;
  color: #666;
  margin-bottom: 20px;
  line-height: 1.5;
}

.score-display {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.score-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px 25px;
  background: rgba(255,255,255,0.8);
  border-radius: 12px;
}

.score-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
}

.score-value {
  font-size: 32px;
  font-weight: bold;
  color: #333;
}

.player-score .score-value {
  color: #4caf50;
}

.npc-score .score-value {
  color: #f44336;
}

.score-vs {
  font-size: 24px;
  font-weight: bold;
  color: #888;
}

.rewards {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 25px;
  flex-wrap: wrap;
}

.reward-item {
  background: rgba(255,255,255,0.9);
  padding: 10px 20px;
  border-radius: 20px;
  font-weight: bold;
  color: #5d4037;
  font-size: 14px;
}

.result-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
  flex-wrap: wrap;
}

.again-btn {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  color: white;
}

.change-contest-btn {
  background: linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%);
  color: white;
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
  .contest-grid {
    grid-template-columns: 1fr;
  }
  
  .contestants-preview {
    flex-direction: column;
  }
  
  .contestant-card {
    max-width: 100%;
  }
  
  .vs-section {
    padding: 10px 0;
  }
  
  .competing {
    flex-direction: column;
    gap: 15px;
  }
  
  .competing-pet {
    font-size: 56px;
  }
}
</style>
