<template>
  <div class="save-manager">
    <div class="save-header">
      <span class="save-title">💾 存档管理</span>
      <span class="save-subtitle">管理你的宠物存档</span>
    </div>
    
    <div class="slots-container">
      <div 
        v-for="(slot, index) in slots" 
        :key="index"
        class="slot-card"
        :class="{ 'slot-active': currentSlot === index, 'slot-empty': !slot }"
      >
        <div class="slot-header">
          <span class="slot-number">槽位 {{ index + 1 }}</span>
          <span v-if="currentSlot === index" class="current-badge">当前</span>
        </div>
        
        <div v-if="slot" class="slot-content">
          <div class="pet-info-row">
            <span class="pet-emoji">{{ getPetEmoji(slot.state.petType) }}</span>
            <div class="pet-details">
              <div class="pet-name">{{ slot.state.name || '未命名' }}</div>
              <div class="pet-type">{{ getPetTypeName(slot.state.petType) }}</div>
            </div>
          </div>
          
          <div class="slot-stats">
            <div class="stat-item">
              <span class="stat-label">🎂 年龄</span>
              <span class="stat-value">{{ calculateAge(slot.state.birthTime) }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">💰 金币</span>
              <span class="stat-value">{{ slot.state.coins || 0 }}</span>
            </div>
          </div>
          
          <div class="slot-stats">
            <div class="stat-item">
              <span class="stat-label">❤️ 健康</span>
              <span class="stat-value">{{ Math.round(slot.state.health || 0) }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">😊 心情</span>
              <span class="stat-value">{{ Math.round(slot.state.happiness || 0) }}</span>
            </div>
          </div>
          
          <div class="save-time">
            🕐 {{ formatSaveTime(slot.savedAt) }}
          </div>
        </div>
        
        <div v-else class="slot-empty-content">
          <span class="empty-icon">📭</span>
          <span class="empty-text">空槽位</span>
        </div>
        
        <div class="slot-actions">
          <button class="action-btn save-btn" @click="handleSave(index)" title="保存到此槽位">
            💾 保存
          </button>
          <button 
            class="action-btn load-btn" 
            @click="handleLoad(index)" 
            :disabled="!slot"
            title="读取此槽位"
          >
            📂 读取
          </button>
          <button 
            class="action-btn delete-btn" 
            @click="handleDelete(index)" 
            :disabled="!slot"
            title="删除此槽位"
          >
            🗑️ 删除
          </button>
          <button 
            class="action-btn export-btn" 
            @click="handleExport(index)" 
            :disabled="!slot"
            title="导出为JSON"
          >
            📤 导出
          </button>
          <label class="action-btn import-btn" :class="{ disabled: !slot }" title="导入JSON">
            📥 导入
            <input 
              type="file" 
              accept=".json" 
              style="display: none"
              @change="(e) => handleImport(e, index)"
            />
          </label>
        </div>
      </div>
    </div>
    
    <div v-if="message" class="message" :class="messageType">
      {{ message }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { PET_TYPE_DATA } from '../data/petTypes'

const props = defineProps({
  slots: {
    type: Array,
    required: true
  },
  currentSlot: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['saveToSlot', 'loadFromSlot', 'deleteSlot', 'exportSave', 'importSave'])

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

function calculateAge(birthTime) {
  if (!birthTime) return '0天'
  const diff = Date.now() - birthTime
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  if (days > 0) return `${days}天${hours}小时`
  if (hours > 0) return `${hours}小时`
  return '刚出生'
}

function formatSaveTime(timestamp) {
  if (!timestamp) return '未知时间'
  const date = new Date(timestamp)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function handleSave(index) {
  emit('saveToSlot', index)
  showMessage(`已保存到槽位 ${index + 1}`, 'success')
}

function handleLoad(index) {
  if (!props.slots[index]) return
  const success = emit('loadFromSlot', index)
  if (success !== false) {
    showMessage(`已读取槽位 ${index + 1}`, 'success')
  }
}

function handleDelete(index) {
  if (!props.slots[index]) return
  if (confirm(`确定要删除槽位 ${index + 1} 的存档吗？此操作不可恢复！`)) {
    emit('deleteSlot', index)
    showMessage(`已删除槽位 ${index + 1}`, 'warning')
  }
}

function handleExport(index) {
  if (!props.slots[index]) return
  const result = emit('exportSave', index)
  if (result !== false) {
    showMessage(`已导出槽位 ${index + 1} 的存档`, 'success')
  }
}

async function handleImport(event, index) {
  const file = event.target.files[0]
  if (!file) return
  
  try {
    await emit('importSave', file, index)
    showMessage(`已导入存档到槽位 ${index + 1}`, 'success')
  } catch (error) {
    showMessage('导入失败：' + error.message, 'error')
  }
  
  event.target.value = ''
}
</script>

<style scoped>
.save-manager {
  background: linear-gradient(135deg, #fff9f0 0%, #fff5e6 100%);
  border-radius: 16px;
  padding: 20px;
  border: 3px solid #e8b86d;
  box-shadow: 0 4px 12px rgba(232, 184, 109, 0.2);
  max-width: 900px;
  margin: 0 auto;
}

.save-header {
  text-align: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px dashed #e8b86d;
}

.save-title {
  font-size: 22px;
  font-weight: bold;
  color: #8b5a2b;
  display: block;
}

.save-subtitle {
  font-size: 13px;
  color: #a0826d;
  margin-top: 5px;
}

.slots-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}

.slot-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  border: 2px solid #e0d0b0;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.slot-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(232, 184, 109, 0.3);
}

.slot-active {
  border-color: #4caf50;
  background: linear-gradient(135deg, #f1f8e9 0%, #e8f5e9 100%);
}

.slot-empty {
  background: linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%);
  border-style: dashed;
}

.slot-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
}

.slot-number {
  font-weight: bold;
  color: #5d4037;
  font-size: 15px;
}

.current-badge {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  color: white;
  padding: 2px 8px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: bold;
}

.pet-info-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.pet-emoji {
  font-size: 36px;
}

.pet-details {
  flex: 1;
}

.pet-name {
  font-weight: bold;
  color: #333;
  font-size: 16px;
}

.pet-type {
  font-size: 12px;
  color: #888;
}

.slot-stats {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 6px 8px;
  background: #f9f5f0;
  border-radius: 6px;
}

.stat-label {
  font-size: 11px;
  color: #888;
  margin-bottom: 2px;
}

.stat-value {
  font-size: 14px;
  font-weight: bold;
  color: #5d4037;
}

.save-time {
  font-size: 11px;
  color: #999;
  text-align: center;
  padding: 6px;
  background: #fafafa;
  border-radius: 6px;
  margin-top: 8px;
}

.slot-empty-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 0;
  color: #ccc;
}

.empty-icon {
  font-size: 40px;
  margin-bottom: 8px;
}

.empty-text {
  font-size: 14px;
}

.slot-actions {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 4px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #eee;
}

.action-btn {
  padding: 8px 4px;
  border: none;
  border-radius: 6px;
  font-size: 11px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
}

.action-btn:hover:not(:disabled):not(.disabled) {
  transform: scale(1.05);
}

.action-btn:disabled,
.action-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.save-btn {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  color: white;
}

.load-btn {
  background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
  color: white;
}

.delete-btn {
  background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%);
  color: white;
}

.export-btn {
  background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
  color: white;
}

.import-btn {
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

.message.warning {
  background: #fff3e0;
  color: #e65100;
  border: 1px solid #ff9800;
}

.message.error {
  background: #ffebee;
  color: #c62828;
  border: 1px solid #f44336;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 768px) {
  .slots-container {
    grid-template-columns: 1fr;
  }
  
  .slot-actions {
    grid-template-columns: repeat(5, 1fr);
  }
  
  .action-btn {
    font-size: 10px;
    padding: 6px 2px;
  }
}
</style>
