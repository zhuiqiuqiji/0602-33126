<template>
  <div class="memory-game">
    <div class="game-header">
      <div class="game-title">🧠 记忆翻牌</div>
      <div class="game-stats">
        <span class="timer">⏱️ {{ timeLeft }}s</span>
        <span class="moves">👆 {{ moves }} 步</span>
        <span class="pairs">🃏 {{ matchedPairs }}/{{ totalPairs }}</span>
      </div>
    </div>

    <div v-if="!gameStarted && !gameEnded" class="start-screen">
      <div class="start-emoji">🎴</div>
      <h2>记忆大挑战</h2>
      <p>60秒内找出所有配对的卡片！</p>
      <div class="difficulty-select">
        <span class="diff-label">难度：</span>
        <button 
          v-for="d in difficulties" 
          :key="d.pairs"
          class="diff-btn"
          :class="{ active: selectedDifficulty === d.pairs }"
          @click="selectedDifficulty = d.pairs"
        >
          {{ d.name }}
        </button>
      </div>
      <button class="start-btn" @click="startGame">开始游戏</button>
    </div>

    <div v-else-if="gameEnded" class="end-screen">
      <div class="result-emoji">{{ isWin ? '🎉' : '😢' }}</div>
      <h2>{{ isWin ? '挑战成功！' : '时间到！' }}</h2>
      <div class="final-score">
        <span class="score-label">最终得分</span>
        <span class="score-value">{{ score }}</span>
      </div>
      <div class="final-stats">
        <span>用时: {{ formatTime(GAME_DURATION - timeLeft) }}</span>
        <span>步数: {{ moves }}</span>
        <span>配对: {{ matchedPairs }}/{{ totalPairs }}</span>
      </div>
      <div class="rewards">
        <div class="reward-item">😊 心情 +{{ happinessReward }}</div>
        <div class="reward-item">🧠 智慧 +1</div>
        <div class="reward-item">💰 金币 +{{ score }}</div>
      </div>
      <button class="confirm-btn" @click="confirmResult">领取奖励</button>
    </div>

    <div v-else class="game-area">
      <div class="card-grid" :style="gridStyle">
        <div
          v-for="(card, index) in cards"
          :key="card.id"
          class="card"
          :class="{ flipped: card.flipped || card.matched, matched: card.matched }"
          @click="flipCard(index)"
        >
          <div class="card-inner">
            <div class="card-front">
              <span class="card-emoji">{{ card.emoji }}</span>
            </div>
            <div class="card-back">
              <span class="back-icon">❓</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'

const emit = defineEmits(['complete'])

const GAME_DURATION = 60
const CARD_EMOJIS = ['🐱', '🐶', '🐰', '🦊', '🐼', '🦄', '🐧', '🦖', '🐹', '🦉', '🐸', '🦁']

const difficulties = [
  { pairs: 4, name: '简单' },
  { pairs: 6, name: '普通' },
  { pairs: 8, name: '困难' }
]

const gameStarted = ref(false)
const gameEnded = ref(false)
const timeLeft = ref(GAME_DURATION)
const moves = ref(0)
const matchedPairs = ref(0)
const selectedDifficulty = ref(6)
const cards = ref([])
const flippedIndices = ref([])
const isChecking = ref(false)
const isWin = ref(false)

let gameTimer = null

const totalPairs = computed(() => selectedDifficulty.value)

const score = computed(() => {
  if (!isWin.value) return Math.floor(matchedPairs.value * 10)
  const timeBonus = timeLeft.value * 2
  const movesPenalty = Math.max(0, moves.value - totalPairs.value * 2) * 2
  const baseScore = totalPairs.value * 20
  return Math.max(10, baseScore + timeBonus - movesPenalty)
})

const happinessReward = computed(() => {
  if (isWin.value) return 20
  return Math.floor(matchedPairs.value * 3)
})

const gridStyle = computed(() => {
  const pairs = selectedDifficulty.value
  let cols = 4
  if (pairs <= 4) cols = 4
  else if (pairs <= 6) cols = 4
  else cols = 4
  return {
    gridTemplateColumns: `repeat(${cols}, 1fr)`
  }
})

function shuffleArray(array) {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function startGame() {
  gameStarted.value = true
  gameEnded.value = false
  timeLeft.value = GAME_DURATION
  moves.value = 0
  matchedPairs.value = 0
  flippedIndices.value = []
  isChecking.value = false
  isWin.value = false

  const pairs = selectedDifficulty.value
  const selectedEmojis = shuffleArray(CARD_EMOJIS).slice(0, pairs)
  const cardPairs = []
  
  selectedEmojis.forEach((emoji, idx) => {
    cardPairs.push({ id: idx * 2, emoji, pairId: idx, flipped: false, matched: false })
    cardPairs.push({ id: idx * 2 + 1, emoji, pairId: idx, flipped: false, matched: false })
  })
  
  cards.value = shuffleArray(cardPairs)

  gameTimer = setInterval(() => {
    timeLeft.value--
    if (timeLeft.value <= 0) {
      endGame(false)
    }
  }, 1000)
}

function flipCard(index) {
  if (isChecking.value) return
  if (cards.value[index].flipped || cards.value[index].matched) return
  if (flippedIndices.value.length >= 2) return

  cards.value[index].flipped = true
  flippedIndices.value.push(index)

  if (flippedIndices.value.length === 2) {
    moves.value++
    isChecking.value = true
    
    const [first, second] = flippedIndices.value
    const firstCard = cards.value[first]
    const secondCard = cards.value[second]

    if (firstCard.pairId === secondCard.pairId) {
      setTimeout(() => {
        firstCard.matched = true
        secondCard.matched = true
        matchedPairs.value++
        flippedIndices.value = []
        isChecking.value = false

        if (matchedPairs.value === totalPairs.value) {
          endGame(true)
        }
      }, 500)
    } else {
      setTimeout(() => {
        firstCard.flipped = false
        secondCard.flipped = false
        flippedIndices.value = []
        isChecking.value = false
      }, 1000)
    }
  }
}

function endGame(win) {
  clearInterval(gameTimer)
  isWin.value = win
  gameEnded.value = true
}

function confirmResult() {
  emit('complete', {
    score: score.value,
    isWin: isWin.value,
    matchedPairs: matchedPairs.value,
    moves: moves.value,
    rewards: {
      happiness: happinessReward.value,
      coins: score.value
    }
  })
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

onUnmounted(() => {
  clearInterval(gameTimer)
})
</script>

<style scoped>
.memory-game {
  width: 420px;
  background: linear-gradient(135deg, #e8eaf6 0%, #c5cae9 100%);
  border-radius: 20px;
  border: 4px solid #7986cb;
  box-shadow: 0 8px 24px rgba(121, 134, 203, 0.3);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(135deg, #7986cb 0%, #5c6bc0 100%);
  color: white;
}

.game-title {
  font-size: 20px;
  font-weight: bold;
}

.game-stats {
  display: flex;
  gap: 10px;
}

.timer, .moves, .pairs {
  background: rgba(255, 255, 255, 0.3);
  padding: 6px 12px;
  border-radius: 12px;
  font-weight: bold;
  font-size: 12px;
}

.start-screen, .end-screen {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  text-align: center;
  min-height: 350px;
}

.start-emoji, .result-emoji {
  font-size: 80px;
  margin-bottom: 20px;
  animation: bounce 1s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-15px); }
}

.start-screen h2, .end-screen h2 {
  font-size: 28px;
  color: #283593;
  margin: 0 0 10px 0;
}

.start-screen p {
  color: #3949ab;
  font-size: 16px;
  margin-bottom: 20px;
}

.difficulty-select {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 25px;
}

.diff-label {
  font-size: 14px;
  color: #283593;
  font-weight: bold;
}

.diff-btn {
  padding: 8px 20px;
  border: 2px solid #7986cb;
  background: white;
  color: #3949ab;
  border-radius: 20px;
  cursor: pointer;
  font-weight: bold;
  font-size: 14px;
  transition: all 0.2s ease;
}

.diff-btn:hover {
  background: #e8eaf6;
}

.diff-btn.active {
  background: linear-gradient(135deg, #7986cb 0%, #5c6bc0 100%);
  color: white;
  border-color: #5c6bc0;
}

.start-btn, .confirm-btn {
  padding: 15px 40px;
  font-size: 18px;
  font-weight: bold;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.start-btn {
  background: linear-gradient(135deg, #66bb6a 0%, #43a047 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 187, 106, 0.4);
}

.start-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(102, 187, 106, 0.6);
}

.confirm-btn {
  background: linear-gradient(135deg, #66bb6a 0%, #43a047 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 187, 106, 0.4);
}

.confirm-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(102, 187, 106, 0.6);
}

.final-score {
  background: linear-gradient(135deg, #fff9c4 0%, #fff59d 100%);
  padding: 20px 40px;
  border-radius: 16px;
  margin: 15px 0;
  border: 3px solid #fbc02d;
}

.score-label {
  display: block;
  font-size: 14px;
  color: #f57f17;
  margin-bottom: 5px;
}

.score-value {
  display: block;
  font-size: 48px;
  font-weight: bold;
  color: #e65100;
}

.final-stats {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
  font-size: 14px;
  color: #283593;
  font-weight: 500;
}

.rewards {
  display: flex;
  gap: 10px;
  margin-bottom: 25px;
  flex-wrap: wrap;
  justify-content: center;
}

.reward-item {
  background: rgba(255, 255, 255, 0.8);
  padding: 8px 16px;
  border-radius: 12px;
  font-weight: bold;
  color: #283593;
  border: 2px solid #9fa8da;
  font-size: 14px;
}

.game-area {
  padding: 20px;
  display: flex;
  justify-content: center;
}

.card-grid {
  display: grid;
  gap: 10px;
  width: 100%;
  max-width: 360px;
}

.card {
  aspect-ratio: 1;
  perspective: 1000px;
  cursor: pointer;
}

.card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 0.5s;
  transform-style: preserve-3d;
}

.card.flipped .card-inner,
.card.matched .card-inner {
  transform: rotateY(180deg);
}

.card-front, .card-back {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-front {
  background: linear-gradient(135deg, #fff 0%, #f0f0f0 100%);
  transform: rotateY(180deg);
  border: 3px solid #7986cb;
}

.card-back {
  background: linear-gradient(135deg, #7986cb 0%, #5c6bc0 100%);
  border: 3px solid #3f51b5;
}

.card.matched .card-front {
  background: linear-gradient(135deg, #c8e6c9 0%, #a5d6a7 100%);
  border-color: #4caf50;
  animation: match-pulse 0.5s ease;
}

@keyframes match-pulse {
  0%, 100% { transform: rotateY(180deg) scale(1); }
  50% { transform: rotateY(180deg) scale(1.1); }
}

.card-emoji {
  font-size: 36px;
}

.back-icon {
  font-size: 28px;
  color: white;
}

@media (max-width: 480px) {
  .memory-game {
    width: 100%;
    max-width: 360px;
  }
  
  .card-emoji {
    font-size: 28px;
  }
  
  .game-stats {
    gap: 6px;
  }
  
  .timer, .moves, .pairs {
    padding: 4px 8px;
    font-size: 11px;
  }
}
</style>
