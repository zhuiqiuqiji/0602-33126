<template>
  <div class="race-game">
    <div class="game-header">
      <div class="game-title">🏃 赛跑游戏</div>
      <div class="game-stats">
        <span class="timer">⏱️ {{ timeLeft }}s</span>
        <span class="clicks">👆 {{ clickCount }}</span>
      </div>
    </div>

    <div v-if="!gameStarted && !gameEnded" class="start-screen">
      <div class="start-emoji">🏁</div>
      <h2>准备赛跑！</h2>
      <p>20秒内快速点击让宠物跑得更远！</p>
      <button class="start-btn" @click="startGame">开始比赛</button>
    </div>

    <div v-else-if="gameEnded" class="end-screen">
      <div class="result-emoji">{{ progress >= 100 ? '🏆' : '🎉' }}</div>
      <h2>{{ progress >= 100 ? '冠军！' : '比赛结束！' }}</h2>
      <div class="final-score">
        <span class="score-label">最终成绩</span>
        <span class="score-value">{{ score }}m</span>
      </div>
      <div class="final-clicks">
        <span>总点击: {{ clickCount }} 次</span>
      </div>
      <div class="rewards">
        <div class="reward-item">😊 心情 +20</div>
        <div class="reward-item">💚 健康 +5</div>
        <div class="reward-item">💰 金币 +{{ score }}</div>
      </div>
      <button class="confirm-btn" @click="confirmResult">领取奖励</button>
    </div>

    <div v-else class="game-area">
      <div class="race-track">
        <div class="track-lines">
          <div class="track-line" v-for="i in 5" :key="i"></div>
        </div>
        <div class="start-line">起</div>
        <div class="finish-line">终</div>
        
        <div 
          class="runner" 
          :style="{ left: progress + '%' }"
          :class="{ running: isRunning }"
        >
          <div class="runner-emoji">🐾</div>
        </div>

        <div class="opponent opponent1" :style="{ left: opponent1Progress + '%' }">
          <div class="opponent-emoji">🐢</div>
        </div>
        <div class="opponent opponent2" :style="{ left: opponent2Progress + '%' }">
          <div class="opponent-emoji">🐇</div>
        </div>
      </div>

      <div class="progress-section">
        <div class="progress-label">比赛进度</div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progress + '%' }"></div>
        </div>
        <div class="progress-text">{{ Math.round(progress) }}%</div>
      </div>

      <div class="distance-display">
        <span class="distance-label">已跑距离</span>
        <span class="distance-value">{{ score }}m</span>
      </div>

      <button 
        class="race-btn" 
        @click="handleClick"
        :class="{ active: isButtonPressed }"
        @mousedown="isButtonPressed = true"
        @mouseup="isButtonPressed = false"
        @mouseleave="isButtonPressed = false"
      >
        🏃 冲刺！
      </button>

      <div class="speed-indicator" :class="speedClass">
        <span>{{ speedText }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'

const emit = defineEmits(['complete'])

const GAME_DURATION = 20
const DISTANCE_PER_CLICK = 2
const TRACK_LENGTH = 200

const gameStarted = ref(false)
const gameEnded = ref(false)
const timeLeft = ref(GAME_DURATION)
const clickCount = ref(0)
const progress = ref(0)
const opponent1Progress = ref(0)
const opponent2Progress = ref(0)
const isRunning = ref(false)
const isButtonPressed = ref(false)
const lastClickTime = ref(0)
const clickSpeed = ref(0)

let gameLoop = null
let opponentLoop = null

const score = computed(() => Math.round(progress.value * TRACK_LENGTH / 100))

const speedClass = computed(() => {
  if (clickSpeed.value > 8) return 'speed-fast'
  if (clickSpeed.value > 4) return 'speed-medium'
  return 'speed-slow'
})

const speedText = computed(() => {
  if (clickSpeed.value > 8) return '🔥 极速！'
  if (clickSpeed.value > 6) return '💨 飞快！'
  if (clickSpeed.value > 4) return '⚡ 快速！'
  if (clickSpeed.value > 2) return '🏃 加速！'
  return '🐌 加油！'
})

function startGame() {
  gameStarted.value = true
  gameEnded.value = false
  timeLeft.value = GAME_DURATION
  clickCount.value = 0
  progress.value = 0
  opponent1Progress.value = 0
  opponent2Progress.value = 0
  clickSpeed.value = 0

  gameLoop = setInterval(() => {
    timeLeft.value--
    if (timeLeft.value <= 0) {
      endGame()
    }
  }, 1000)

  opponentLoop = setInterval(() => {
    if (opponent1Progress.value < 100) {
      opponent1Progress.value += Math.random() * 0.8 + 0.3
    }
    if (opponent2Progress.value < 100) {
      opponent2Progress.value += Math.random() * 1.2 + 0.5
    }
  }, 100)
}

function handleClick() {
  if (!gameStarted.value || gameEnded.value) return
  if (progress.value >= 100) return

  const now = Date.now()
  const timeDiff = now - lastClickTime.value
  
  if (timeDiff > 0) {
    clickSpeed.value = 1000 / timeDiff
  }
  lastClickTime.value = now

  clickCount.value++
  progress.value = Math.min(100, progress.value + DISTANCE_PER_CLICK)
  
  isRunning.value = true
  setTimeout(() => {
    isRunning.value = false
  }, 100)

  if (progress.value >= 100) {
    setTimeout(() => endGame(), 300)
  }
}

function endGame() {
  clearInterval(gameLoop)
  clearInterval(opponentLoop)
  gameEnded.value = true
}

function confirmResult() {
  emit('complete', {
    score: score.value,
    rewards: {
      happiness: 20,
      health: 5,
      coins: score.value
    }
  })
}

onUnmounted(() => {
  clearInterval(gameLoop)
  clearInterval(opponentLoop)
})
</script>

<style scoped>
.race-game {
  width: 400px;
  height: 550px;
  background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
  border-radius: 20px;
  border: 4px solid #ff9800;
  box-shadow: 0 8px 24px rgba(255, 152, 0, 0.3);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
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

.timer, .clicks {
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
  color: #e65100;
  margin: 0 0 10px 0;
}

.start-screen p {
  color: #ef6c00;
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
  background: linear-gradient(135deg, #4caf50 0%, #388e3c 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(76, 175, 80, 0.4);
}

.start-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.6);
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
  margin: 20px 0 10px 0;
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

.final-clicks {
  color: #e65100;
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 20px;
}

.rewards {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
  flex-wrap: wrap;
  justify-content: center;
}

.reward-item {
  background: rgba(255, 255, 255, 0.8);
  padding: 8px 16px;
  border-radius: 12px;
  font-weight: bold;
  color: #e65100;
  border: 2px solid #ffcc80;
  font-size: 14px;
}

.game-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
  gap: 15px;
}

.race-track {
  position: relative;
  height: 120px;
  background: linear-gradient(180deg, #8d6e63 0%, #6d4c41 100%);
  border-radius: 12px;
  border: 3px solid #5d4037;
  overflow: hidden;
}

.track-lines {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
}

.track-line {
  height: 2px;
  background: repeating-linear-gradient(
    90deg,
    #fff 0px,
    #fff 20px,
    transparent 20px,
    transparent 40px
  );
  opacity: 0.5;
}

.start-line, .finish-line {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: white;
  font-size: 14px;
  writing-mode: vertical-rl;
}

.start-line {
  left: 0;
  background: linear-gradient(90deg, #4caf50 0%, #45a049 100%);
}

.finish-line {
  right: 0;
  background: linear-gradient(90deg, #f44336 0%, #d32f2f 100%);
}

.runner, .opponent {
  position: absolute;
  bottom: 10px;
  transform: translateX(-50%);
  transition: left 0.1s ease;
}

.runner {
  z-index: 10;
}

.runner.running .runner-emoji {
  animation: run 0.1s ease-in-out infinite;
}

.runner-emoji {
  font-size: 36px;
  filter: drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.3));
}

@keyframes run {
  0%, 100% { transform: rotate(-5deg) scale(1); }
  50% { transform: rotate(5deg) scale(1.1); }
}

.opponent {
  z-index: 5;
}

.opponent1 {
  bottom: 45px;
}

.opponent2 {
  bottom: 80px;
}

.opponent-emoji {
  font-size: 28px;
  filter: drop-shadow(1px 1px 2px rgba(0, 0, 0, 0.3));
}

.progress-section {
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-label {
  font-size: 14px;
  color: #e65100;
  font-weight: bold;
  white-space: nowrap;
}

.progress-bar {
  flex: 1;
  height: 20px;
  background: #d7ccc8;
  border-radius: 10px;
  overflow: hidden;
  border: 2px solid #8d6e63;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #66bb6a 0%, #43a047 100%);
  border-radius: 8px;
  transition: width 0.1s ease;
}

.progress-text {
  font-size: 14px;
  font-weight: bold;
  color: #e65100;
  width: 50px;
  text-align: right;
}

.distance-display {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.6);
  padding: 12px 20px;
  border-radius: 12px;
  border: 2px solid #ffcc80;
}

.distance-label {
  font-size: 14px;
  color: #e65100;
  font-weight: bold;
}

.distance-value {
  font-size: 24px;
  font-weight: bold;
  color: #e65100;
}

.race-btn {
  flex: 1;
  min-height: 80px;
  font-size: 28px;
  font-weight: bold;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  background: linear-gradient(135deg, #ff7043 0%, #f4511e 100%);
  color: white;
  box-shadow: 0 6px 0 #d84315, 0 8px 20px rgba(244, 81, 30, 0.4);
  transition: all 0.1s ease;
  user-select: none;
}

.race-btn:hover {
  background: linear-gradient(135deg, #ff8a65 0%, #ff7043 100%);
}

.race-btn.active {
  transform: translateY(4px);
  box-shadow: 0 2px 0 #d84315, 0 4px 10px rgba(244, 81, 30, 0.4);
  background: linear-gradient(135deg, #f4511e 0%, #e64a19 100%);
}

.speed-indicator {
  text-align: center;
  padding: 8px;
  border-radius: 10px;
  font-weight: bold;
  font-size: 16px;
  transition: all 0.3s ease;
}

.speed-slow {
  background: rgba(158, 158, 158, 0.3);
  color: #757575;
}

.speed-medium {
  background: rgba(255, 193, 7, 0.3);
  color: #f57f17;
}

.speed-fast {
  background: rgba(244, 67, 54, 0.3);
  color: #d32f2f;
  animation: pulse-fast 0.3s ease-in-out infinite;
}

@keyframes pulse-fast {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}
</style>
