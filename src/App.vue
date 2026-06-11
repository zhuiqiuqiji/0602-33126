<template>
  <div class="game-container">
    <div class="game-title">
      <h1>🐾 电子宠物养成 🐾</h1>
      <p class="subtitle">悉心照料你的小宠物，陪伴它成长吧！</p>
    </div>

    <GameHeader 
      :age="state.age" 
      :show-reset="state.isDead || state.isRunAway"
      @reset="resetPet"
    />

    <div class="game-main">
      <div class="pet-area">
        <PetSprite :state="state" :message="message" />
      </div>

      <div class="side-panels">
        <StatusPanel
          :hunger="state.hunger"
          :happiness="state.happiness"
          :cleanliness="state.cleanliness"
          :health="state.health"
          :stage="state.stage"
          :stage-name="stageName"
          :is-sick="state.isSick"
        />
        
        <ActionPanel
          :disabled="state.isDead || state.isRunAway"
          @feed="feed"
          @play="play"
          @bath="bath"
          @heal="heal"
        />
      </div>
    </div>

    <div class="game-tips">
      <p>💡 <strong>提示：</strong>各项数值会随时间下降，请及时照顾宠物。数值过低宠物会生病甚至离家出走！</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { usePet } from './composables/usePet'
import GameHeader from './components/GameHeader.vue'
import PetSprite from './components/PetSprite.vue'
import StatusPanel from './components/StatusPanel.vue'
import ActionPanel from './components/ActionPanel.vue'

const {
  state,
  message,
  stageName,
  feed,
  play,
  bath,
  heal,
  tick,
  resetPet
} = usePet()

let gameTimer = null

onMounted(() => {
  gameTimer = setInterval(() => {
    tick()
  }, 1000)
})

onUnmounted(() => {
  if (gameTimer) clearInterval(gameTimer)
})
</script>

<style scoped>
.game-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  gap: 20px;
}

.game-title {
  text-align: center;
}

.game-title h1 {
  font-size: 32px;
  color: #5a4a8f;
  margin: 0;
  text-shadow: 2px 2px 4px rgba(90, 74, 143, 0.2);
}

.subtitle {
  color: #888;
  margin: 8px 0 0;
  font-size: 14px;
}

.game-main {
  display: flex;
  gap: 28px;
  align-items: flex-start;
  flex-wrap: wrap;
  justify-content: center;
}

.pet-area {
  display: flex;
  align-items: center;
  justify-content: center;
}

.side-panels {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.game-tips {
  max-width: 640px;
  padding: 14px 20px;
  background: linear-gradient(135deg, #fff8e1 0%, #ffecb3 100%);
  border: 2px solid #ffca28;
  border-radius: 12px;
  color: #795548;
  font-size: 13px;
  line-height: 1.6;
}

.game-tips p {
  margin: 0;
}

@media (max-width: 768px) {
  .game-main {
    flex-direction: column;
    align-items: center;
  }

  .game-title h1 {
    font-size: 24px;
  }
}
</style>
