<template>
  <div class="ball-game">
    <div class="game-header">
      <div class="game-title">🎾 接球游戏</div>
      <div class="game-stats">
        <span class="timer">⏱️ {{ timeLeft }}s</span>
        <span class="score">⭐ {{ score }}</span>
      </div>
    </div>

    <div v-if="!gameStarted && !gameEnded" class="start-screen">
      <div class="start-emoji">🎮</div>
      <h2>准备好了吗？</h2>
      <p>30秒内接住尽可能多的球！</p>
      <button class="start-btn" @click="startGame">开始游戏</button>
    </div>

    <div v-else-if="gameEnded" class="end-screen">
      <div class="result-emoji">🎉</div>
      <h2>游戏结束！</h2>
      <div class="final-score">
        <span class="score-label">最终得分</span>
        <span class="score-value">{{ score }}</span>
      </div>
      <div class="rewards">
        <div class="reward-item">😊 心情 +15</div>
        <div class="reward-item">💰 金币 +{{ score }}</div>
      </div>
      <button class="confirm-btn" @click="confirmResult">领取奖励</button>
    </div>

    <div v-else class="game-area" @click="handleCatch">
      <div
        v-for="ball in balls"
        :key="ball.id"
        class="ball"
        :style="{ left: ball.x + 'px', top: ball.y + 'px', backgroundColor: ball.color }"
      >
        {{ ball.emoji }}
      </div>
      <div v-if="catchEffect" class="catch-effect" :style="{ left: catchEffect.x + 'px', top: catchEffect.y + 'px' }">
        +1
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const emit = defineEmits(['complete'])

const GAME_DURATION = 30
const BALL_SPEED = 3
const BALL_EMOJIS = ['🎾', '⚽', '🏀', '🎱', '🔮', '⭐', '🍎', '🍊', '🍇', '🍓']
const BALL_COLORS = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dfe6e9', '#fd79a8', '#a29bfe', '#74b9ff', '#55efc4']

const gameStarted = ref(false)
const gameEnded = ref(false)
const timeLeft = ref(GAME_DURATION)
const score = ref(0)
const balls = ref([])
const catchEffect = ref(null)

let gameLoop = null
let ballSpawnInterval = null
let timer = null
let ballIdCounter = 0

function startGame() {
  gameStarted.value = true
  gameEnded.value = false
  timeLeft.value = GAME_DURATION
  score.value = 0
  balls.value = []

  const gameArea = document.querySelector('.game-area')
  const areaWidth = gameArea ? gameArea.offsetWidth : 400
  const areaHeight = gameArea ? gameArea.offsetHeight : 400

  gameLoop = setInterval(() => {
    balls.value.forEach(ball => {
      ball.y += BALL_SPEED
    })
    balls.value = balls.value.filter(ball => ball.y < areaHeight + 50)
  }, 16)

  ballSpawnInterval = setInterval(() => {
    const emoji = BALL_EMOJIS[Math.floor(Math.random() * BALL_EMOJIS.length)]
    const color = BALL_COLORS[Math.floor(Math.random() * BALL_COLORS.length)]
    balls.value.push({
      id: ballIdCounter++,
      x: Math.random() * (areaWidth - 50),
      y: -50,
      emoji,
      color
    })
  }, 800)

  timer = setInterval(() => {
    timeLeft.value--
    if (timeLeft.value <= 0) {
      clearInterval(timer)
      timer = null
      endGame()
    }
  }, 1000)
}

function handleCatch(event) {
  if (!gameStarted.value || gameEnded.value) return

  const rect = event.currentTarget.getBoundingClientRect()
  const clickX = event.clientX - rect.left
  const clickY = event.clientY - rect.top

  for (let i = balls.value.length - 1; i >= 0; i--) {
    const ball = balls.value[i]
    const distance = Math.sqrt(Math.pow(clickX - (ball.x + 25), 2) + Math.pow(clickY - (ball.y + 25), 2))
    if (distance < 35) {
      balls.value.splice(i, 1)
      score.value++
      showCatchEffect(clickX, clickY)
      break
    }
  }
}

function showCatchEffect(x, y) {
  catchEffect.value = { x, y }
  setTimeout(() => {
    catchEffect.value = null
  }, 500)
}

function endGame() {
  clearInterval(gameLoop)
  clearInterval(ballSpawnInterval)
  clearInterval(timer)
  gameLoop = null
  ballSpawnInterval = null
  timer = null
  gameEnded.value = true
}

function confirmResult() {
  emit('complete', {
    score: score.value,
    rewards: {
      happiness: 15,
      coins: score.value
    }
  })
}

onUnmounted(() => {
  clearInterval(gameLoop)
  clearInterval(ballSpawnInterval)
  clearInterval(timer)
  gameLoop = null
  ballSpawnInterval = null
  timer = null
})
</script>

<style scoped>
.ball-game {
  width: 400px;
  height: 500px;
  background: linear-gradient(135deg, #e0f7fa 0%, #b2ebf2 100%);
  border-radius: 20px;
  border: 4px solid #4dd0e1;
  box-shadow: 0 8px 24px rgba(77, 208, 225, 0.3);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(135deg, #4dd0e1 0%, #26c6da 100%);
  color: white;
}

.game-title {
  font-size: 20px;
  font-weight: bold;
}

.game-stats {
  display: flex;
  gap: 15px;
}

.timer, .score {
  background: rgba(255, 255, 255, 0.3);
  padding: 6px 12px;
  border-radius: 12px;
  font-weight: bold;
  font-size: 14px;
}

.start-screen, .end-screen {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  text-align: center;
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
  color: #006064;
  margin: 0 0 10px 0;
}

.start-screen p {
  color: #00838f;
  font-size: 16px;
  margin-bottom: 30px;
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
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.4);
}

.start-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(255, 107, 107, 0.6);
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
  margin: 20px 0;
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

.rewards {
  display: flex;
  gap: 15px;
  margin-bottom: 30px;
}

.reward-item {
  background: rgba(255, 255, 255, 0.8);
  padding: 10px 20px;
  border-radius: 12px;
  font-weight: bold;
  color: #006064;
  border: 2px solid #80deea;
}

.game-area {
  flex: 1;
  position: relative;
  background: linear-gradient(180deg, #b2ebf2 0%, #80deea 100%);
  cursor: crosshair;
  overflow: hidden;
}

.ball {
  position: absolute;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.1s ease;
  pointer-events: none;
}

.catch-effect {
  position: absolute;
  font-size: 24px;
  font-weight: bold;
  color: #ff5722;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  animation: catchPop 0.5s ease-out forwards;
  pointer-events: none;
}

@keyframes catchPop {
  0% { opacity: 1; transform: translateY(0) scale(1); }
  100% { opacity: 0; transform: translateY(-30px) scale(1.5); }
}
</style>
