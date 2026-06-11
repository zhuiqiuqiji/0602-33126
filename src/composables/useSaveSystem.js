import { ref, reactive, watch } from 'vue'

const STORAGE_KEY = 'digital_pet_save'
const MAX_SLOTS = 3
const AUTO_SAVE_INTERVAL = 30000

export function useSaveSystem(getState, loadState) {
  const slots = reactive([null, null, null])
  const currentSlot = ref(0)
  const autoSaveTimer = ref(null)
  const lastSaveTime = ref(null)

  function loadSlots() {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      if (data) {
        const parsed = JSON.parse(data)
        Object.assign(slots, parsed.slots || [null, null, null])
        currentSlot.value = parsed.currentSlot ?? 0
      }
    } catch (e) {
      console.error('Failed to load save slots:', e)
    }
  }

  function saveSlots() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        slots,
        currentSlot: currentSlot.value
      }))
      lastSaveTime.value = Date.now()
    } catch (e) {
      console.error('Failed to save slots:', e)
    }
  }

  function saveToSlot(slotIndex) {
    const state = getState()
    const saveData = {
      state: { ...state },
      savedAt: Date.now(),
      version: 1
    }
    slots[slotIndex] = saveData
    currentSlot.value = slotIndex
    saveSlots()
    return saveData
  }

  function loadFromSlot(slotIndex) {
    const slot = slots[slotIndex]
    if (!slot) return false
    loadState(slot.state)
    currentSlot.value = slotIndex
    return true
  }

  function deleteSlot(slotIndex) {
    slots[slotIndex] = null
    saveSlots()
  }

  function autoSave() {
    if (getState().isDead || getState().isRunAway) return
    saveToSlot(currentSlot.value)
  }

  function startAutoSave() {
    if (autoSaveTimer.value) {
      clearInterval(autoSaveTimer.value)
    }
    autoSaveTimer.value = setInterval(() => {
      autoSave()
    }, AUTO_SAVE_INTERVAL)
  }

  function stopAutoSave() {
    if (autoSaveTimer.value) {
      clearInterval(autoSaveTimer.value)
      autoSaveTimer.value = null
    }
  }

  function exportSave(slotIndex) {
    const slot = slots[slotIndex]
    if (!slot) return null
    const dataStr = JSON.stringify(slot, null, 2)
    const blob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pet_save_${slotIndex}_${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    return true
  }

  function importSave(file, slotIndex) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result)
          if (data && data.state) {
            slots[slotIndex] = data
            saveSlots()
            resolve(true)
          } else {
            reject(new Error('Invalid save file format'))
          }
        } catch (err) {
          reject(err)
        }
      }
      reader.onerror = reject
      reader.readAsText(file)
    })
  }

  function formatSaveTime(timestamp) {
    if (!timestamp) return '空'
    const date = new Date(timestamp)
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  loadSlots()

  return {
    slots,
    currentSlot,
    lastSaveTime,
    saveToSlot,
    loadFromSlot,
    deleteSlot,
    autoSave,
    startAutoSave,
    stopAutoSave,
    exportSave,
    importSave,
    formatSaveTime,
    MAX_SLOTS
  }
}
