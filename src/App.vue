<template>
  <div class="game-container">
    <div class="game-title">
      <h1>🐾 电子宠物养成 🐾</h1>
      <p class="subtitle" v-if="!showSelector">悉心照料你的小宠物，陪伴它成长吧！</p>
    </div>

    <div v-if="showSelector" class="selector-overlay">
      <PetSelector @select="onPetSelected" />
    </div>

    <template v-else>
      <GameHeader 
        :age="state.age" 
        :show-reset="state.isDead || state.isRunAway"
        @reset="showResetConfirm = true"
      />

      <div class="main-tabs">
        <button 
          v-for="tab in tabs" 
          :key="tab.id"
          class="main-tab-btn"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <span class="tab-icon">{{ tab.icon }}</span>
          <span class="tab-label">{{ tab.name }}</span>
        </button>
      </div>

      <div v-if="activeTab === 'home'" class="game-main">
        <div class="pet-area">
          <PetSprite 
            :state="state" 
            :message="message"
            :ai-behavior="ai.currentBehavior.value"
            :ai-behavior-name="ai.currentBehaviorName.value"
            :equipped-decorations="equippedDecorations"
            :background="backgroundData"
            @create-offspring="handleCreateOffspring"
          />
        </div>

        <div class="side-panels">
          <StatusPanel
            :state="state"
            :stage-name="stageName"
            :ai-memory="ai.memory"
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

      <div v-else-if="activeTab === 'games'" class="games-panel">
        <div class="games-grid">
          <div class="game-card" @click="startGame('ball')">
            <div class="game-icon">🎾</div>
            <h3>接球游戏</h3>
            <p>点击屏幕接住掉落的球！</p>
            <div class="game-rewards">
              <span>😊 +15</span>
              <span>💰 +分数</span>
            </div>
          </div>
          <div class="game-card" @click="startGame('race')">
            <div class="game-icon">🏃</div>
            <h3>赛跑游戏</h3>
            <p>快速点击让宠物冲刺！</p>
            <div class="game-rewards">
              <span>😊 +20</span>
              <span>💚 +5</span>
              <span>💰 +分数</span>
            </div>
          </div>
          <div class="game-card" @click="startGame('memory')">
            <div class="game-icon">🧠</div>
            <h3>记忆翻牌</h3>
            <p>翻开卡片找出配对的图案！</p>
            <div class="game-rewards">
              <span>😊 +20</span>
              <span>💰 +分数</span>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="activeTab === 'shop'" class="shop-panel">
        <DecorationShop
          :state="state"
          :owns-decoration="ownsDecoration"
          :owns-background="ownsBackground"
          @buy-decoration="handleBuyDecoration"
          @buy-background="handleBuyBackground"
          @equip-decoration="handleEquipDecoration"
          @set-background="handleSetBackground"
        />
      </div>

      <div v-else-if="activeTab === 'social'" class="social-panel">
        <div class="social-tabs">
          <button 
            class="social-tab-btn" 
            :class="{ active: socialTab === 'date' }"
            @click="socialTab = 'date'"
          >
            💕 宠物约会
          </button>
          <button 
            class="social-tab-btn" 
            :class="{ active: socialTab === 'contest' }"
            @click="socialTab = 'contest'"
          >
            🏆 宠物比赛
          </button>
        </div>
        <PetDate 
          v-if="socialTab === 'date'"
          :player-pet="state"
          @date-complete="handleDateComplete"
          @back="socialTab = 'date'"
        />
        <PetContest
          v-else-if="socialTab === 'contest'"
          :player-pet="state"
          @contest-complete="handleContestComplete"
          @back="socialTab = 'contest'"
        />
      </div>

      <div v-else-if="activeTab === 'save'" class="save-panel">
        <SaveManager
          :slots="saveSystem.slots"
          :current-slot="saveSystem.currentSlot.value"
          @save-to-slot="handleSaveSlot"
          @load-from-slot="handleLoadSlot"
          @delete-slot="handleDeleteSlot"
          @export-save="handleExportSave"
          @import-save="handleImportSave"
        />
      </div>

      <div v-else-if="activeTab === 'legacy'" class="legacy-panel">
        <FamilyTree :lineage="state.lineage" />
      </div>

      <div class="game-tips" v-if="activeTab === 'home'">
        <p>💡 <strong>提示：</strong>各项数值会随时间下降，请及时照顾宠物。数值过低宠物会生病甚至离家出走！</p>
      </div>
    </template>

    <div v-if="currentMinigame === 'ball'" class="game-overlay">
      <BallGame @complete="handleGameComplete" />
    </div>
    <div v-if="currentMinigame === 'race'" class="game-overlay">
      <RaceGame @complete="handleGameComplete" />
    </div>
    <div v-if="currentMinigame === 'memory'" class="game-overlay">
      <MemoryGame @complete="handleGameComplete" />
    </div>

    <div v-if="showResetConfirm" class="modal-overlay" @click.self="showResetConfirm = false">
      <div class="modal-content">
        <h3>确认重新开始？</h3>
        <p>当前宠物的数据将会丢失</p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showResetConfirm = false">取消</button>
          <button class="btn-confirm" @click="confirmReset">确认</button>
        </div>
      </div>
    </div>

    <div v-if="showOffspringConfirm" class="modal-overlay" @click.self="showOffspringConfirm = false">
      <div class="modal-content">
        <h3>🌱 孕育后代</h3>
        <p>新宠物将继承前代 20% 的属性和 50% 的金币</p>
        <div class="inherit-preview">
          <div v-if="pendingOffspring">
            <p>属性加成：</p>
            <p>🍖 +{{ pendingOffspring.baseStatsBonus.hunger }} | 😊 +{{ pendingOffspring.baseStatsBonus.happiness }}</p>
            <p>🛁 +{{ pendingOffspring.baseStatsBonus.cleanliness }} | 💚 +{{ pendingOffspring.baseStatsBonus.health }}</p>
            <p>💰 继承金币：{{ pendingOffspring.coins }}</p>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showOffspringConfirm = false">取消</button>
          <button class="btn-confirm" @click="confirmOffspring">确认孕育</button>
        </div>
      </div>
    </div>

    <div v-if="messageModal" class="message-toast" :class="messageModal.type">
      {{ messageModal.text }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { usePet } from './composables/usePet'
import GameHeader from './components/GameHeader.vue'
import PetSprite from './components/PetSprite.vue'
import StatusPanel from './components/StatusPanel.vue'
import ActionPanel from './components/ActionPanel.vue'
import PetSelector from './components/PetSelector.vue'
import DecorationShop from './components/DecorationShop.vue'
import SaveManager from './components/SaveManager.vue'
import BallGame from './components/minigames/BallGame.vue'
import RaceGame from './components/minigames/RaceGame.vue'
import MemoryGame from './components/minigames/MemoryGame.vue'
import PetDate from './components/social/PetDate.vue'
import PetContest from './components/social/PetContest.vue'
import FamilyTree from './components/legacy/FamilyTree.vue'

const {
  state,
  message,
  stageName,
  backgroundData,
  equippedDecorations,
  ai,
  saveSystem,
  feed,
  play,
  bath,
  heal,
  tick,
  resetPet,
  buyDecoration,
  buyBackground,
  equipDecoration,
  setBackground,
  ownsDecoration,
  ownsBackground,
  addCoins,
  addTrophy,
  createOffspring
} = usePet()

const showSelector = ref(true)
const activeTab = ref('home')
const socialTab = ref('date')
const currentMinigame = ref(null)
const showResetConfirm = ref(false)
const showOffspringConfirm = ref(false)
const pendingOffspring = ref(null)
const messageModal = ref(null)

const tabs = [
  { id: 'home', name: '主页', icon: '🏠' },
  { id: 'games', name: '小游戏', icon: '🎮' },
  { id: 'shop', name: '装饰', icon: '🛍️' },
  { id: 'social', name: '社交', icon: '💕' },
  { id: 'save', name: '存档', icon: '💾' },
  { id: 'legacy', name: '传承', icon: '🌳' }
]

let gameTimer = null

function onPetSelected(type, name) {
  resetPet(type, name)
  showSelector.value = false
  ai.startAI()
  saveSystem.startAutoSave()
}

function showToast(text, type = 'success') {
  messageModal.value = { text, type }
  setTimeout(() => {
    messageModal.value = null
  }, 2000)
}

function startGame(gameType) {
  if (state.isDead || state.isRunAway) return
  if (state.stage === 'egg') {
    showToast('🥚 蛋还不能玩游戏哦~', 'warning')
    return
  }
  currentMinigame.value = gameType
}

function handleGameComplete(result) {
  currentMinigame.value = null
  if (result.rewards) {
    if (result.rewards.happiness) {
      state.happiness = Math.min(100, state.happiness + result.rewards.happiness)
    }
    if (result.rewards.health) {
      state.health = Math.min(100, state.health + result.rewards.health)
    }
    if (result.rewards.coins) {
      addCoins(result.rewards.coins)
    }
  }
  showToast(`游戏结束！得分 ${result.score}，获得奖励！`, 'success')
}

function handleBuyDecoration(type, id) {
  const result = buyDecoration(type, id)
  showToast(result.message, result.success ? 'success' : 'warning')
}

function handleBuyBackground(id) {
  const result = buyBackground(id)
  showToast(result.message, result.success ? 'success' : 'warning')
}

function handleEquipDecoration(type, id) {
  equipDecoration(type, id)
  showToast('已装备！', 'success')
}

function handleSetBackground(id) {
  setBackground(id)
  showToast('已更换背景！', 'success')
}

function handleSaveSlot(slotIndex) {
  saveSystem.saveToSlot(slotIndex)
  showToast('保存成功！', 'success')
}

function handleLoadSlot(slotIndex) {
  const success = saveSystem.loadFromSlot(slotIndex)
  showToast(success ? '读取成功！' : '读取失败', success ? 'success' : 'warning')
}

function handleDeleteSlot(slotIndex) {
  saveSystem.deleteSlot(slotIndex)
  showToast('已删除存档', 'success')
}

function handleExportSave(slotIndex) {
  saveSystem.exportSave(slotIndex)
}

function handleImportSave({ file, slotIndex }) {
  saveSystem.importSave(file, slotIndex)
    .then(() => showToast('导入成功！', 'success'))
    .catch(() => showToast('导入失败', 'warning'))
}

function handleDateComplete(result) {
  if (result.rewards) {
    if (result.rewards.coins) addCoins(result.rewards.coins)
    if (result.rewards.happiness) {
      state.happiness = Math.min(100, state.happiness + result.rewards.happiness)
    }
  }
  showToast(result.message || '约会结束！', result.success ? 'success' : 'warning')
}

function handleContestComplete(result) {
  if (result.rewards) {
    if (result.rewards.coins) addCoins(result.rewards.coins)
    if (result.trophy) {
      addTrophy(result.trophy)
    }
  }
  showToast(result.message || '比赛结束！', result.success ? 'success' : 'warning')
}

function handleCreateOffspring() {
  pendingOffspring.value = createOffspring()
  if (pendingOffspring.value) {
    showOffspringConfirm.value = true
  }
}

function confirmOffspring() {
  if (pendingOffspring.value) {
    resetPet(
      pendingOffspring.value.petType,
      '小' + state.petName,
      pendingOffspring.value
    )
    ai.startAI()
    showOffspringConfirm.value = false
    pendingOffspring.value = null
    activeTab.value = 'home'
  }
}

function confirmReset() {
  showResetConfirm.value = false
  showSelector.value = true
}

onMounted(() => {
  gameTimer = setInterval(() => {
    tick()
  }, 1000)
})

onUnmounted(() => {
  if (gameTimer) clearInterval(gameTimer)
  ai.stopAI()
  saveSystem.stopAutoSave()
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
  position: relative;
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

.selector-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 20px;
}

.main-tabs {
  display: flex;
  gap: 8px;
  background: white;
  padding: 8px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  flex-wrap: wrap;
  justify-content: center;
}

.main-tab-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 16px;
  border: none;
  background: transparent;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 70px;
}

.main-tab-btn:hover {
  background: #f0f0f0;
}

.main-tab-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.tab-icon {
  font-size: 20px;
}

.tab-label {
  font-size: 12px;
  font-weight: 500;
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

.games-panel,
.shop-panel,
.save-panel,
.legacy-panel {
  width: 100%;
  max-width: 600px;
}

.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.game-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border: 3px solid transparent;
}

.game-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  border-color: #667eea;
}

.game-icon {
  font-size: 56px;
  margin-bottom: 12px;
}

.game-card h3 {
  margin: 0 0 8px 0;
  color: #333;
}

.game-card p {
  color: #666;
  font-size: 13px;
  margin: 0 0 12px 0;
}

.game-rewards {
  display: flex;
  justify-content: center;
  gap: 12px;
  font-size: 12px;
  color: #667eea;
  font-weight: bold;
}

.social-panel {
  width: 100%;
  max-width: 500px;
}

.social-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.social-tab-btn {
  flex: 1;
  padding: 12px;
  border: 2px solid #e0e0e0;
  background: white;
  border-radius: 10px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
}

.social-tab-btn.active {
  background: linear-gradient(135deg, #e91e63 0%, #9c27b0 100%);
  border-color: #e91e63;
  color: white;
}

.game-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: 20px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 300;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 16px;
  padding: 28px;
  text-align: center;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.modal-content h3 {
  color: #333;
  margin: 0 0 12px 0;
}

.modal-content p {
  color: #666;
  margin: 0 0 20px 0;
}

.inherit-preview {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
}

.inherit-preview p {
  margin: 4px 0;
  font-size: 14px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.btn-cancel, .btn-confirm {
  padding: 10px 24px;
  border-radius: 10px;
  font-weight: bold;
  cursor: pointer;
  border: none;
  transition: all 0.2s ease;
}

.btn-cancel {
  background: #e0e0e0;
  color: #666;
}

.btn-confirm {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-cancel:hover {
  background: #d0d0d0;
}

.btn-confirm:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.message-toast {
  position: fixed;
  top: 30px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 24px;
  border-radius: 12px;
  color: white;
  font-weight: bold;
  z-index: 400;
  animation: toastIn 0.3s ease;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.message-toast.success {
  background: linear-gradient(135deg, #4caf50 0%, #388e3c 100%);
}

.message-toast.warning {
  background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
}

@keyframes toastIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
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

  .main-tab-btn {
    padding: 8px 12px;
    min-width: 56px;
  }

  .tab-label {
    display: none;
  }
}
</style>
