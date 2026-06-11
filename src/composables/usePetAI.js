import { ref, reactive, computed } from 'vue'
import { PET_TYPE_DATA } from '../data/petTypes'

export const AI_BEHAVIORS = {
  IDLE: 'idle',
  SLEEPING: 'sleeping',
  PLAYING: 'playing',
  EATING: 'eating',
  CLEANING: 'cleaning',
  DANCING: 'dancing',
  EXPLORING: 'exploring'
}

export const AI_BEHAVIOR_NAMES = {
  idle: '发呆中',
  sleeping: '呼呼大睡',
  playing: '自己玩耍',
  eating: '在吃东西',
  cleaning: '梳理毛发',
  dancing: '开心跳舞',
  exploring: '到处探索'
}

export function usePetAI(state) {
  const currentBehavior = ref(AI_BEHAVIORS.IDLE)
  const behaviorTimer = ref(null)
  const memory = reactive({
    interactionCount: 0,
    favoriteAction: null,
    actionHistory: [],
    lastInteractionTime: Date.now(),
    affection: 50
  })

  const actionPreferences = reactive({
    feed: 0,
    play: 0,
    bath: 0,
    heal: 0
  })

  const petType = computed(() => PET_TYPE_DATA[state.petType] || PET_TYPE_DATA.cat)
  const personality = computed(() => petType.value.personality)

  const currentBehaviorName = computed(() => AI_BEHAVIOR_NAMES[currentBehavior.value])

  function recordAction(action) {
    memory.interactionCount++
    memory.lastInteractionTime = Date.now()
    actionPreferences[action]++
    memory.actionHistory.push({ action, time: Date.now() })
    if (memory.actionHistory.length > 50) {
      memory.actionHistory.shift()
    }
    memory.affection = Math.min(100, memory.affection + 1)

    const counts = Object.entries(actionPreferences)
    const favorite = counts.reduce((a, b) => a[1] > b[1] ? a : b)
    memory.favoriteAction = favorite[0]
  }

  function getRandomBehavior() {
    const rand = Math.random()
    const p = personality.value
    const thresholds = [
      { behavior: AI_BEHAVIORS.SLEEPING, weight: p.sleepiness * 0.3 },
      { behavior: AI_BEHAVIORS.PLAYING, weight: p.playfulness * 0.3 },
      { behavior: AI_BEHAVIORS.EATING, weight: 0.15 },
      { behavior: AI_BEHAVIORS.CLEANING, weight: 0.15 },
      { behavior: AI_BEHAVIORS.DANCING, weight: p.affection * 0.1 },
      { behavior: AI_BEHAVIORS.EXPLORING, weight: p.independence * 0.1 },
      { behavior: AI_BEHAVIORS.IDLE, weight: 0.2 }
    ]

    const totalWeight = thresholds.reduce((sum, t) => sum + t.weight, 0)
    let cumulative = 0
    for (const t of thresholds) {
      cumulative += t.weight / totalWeight
      if (rand <= cumulative) {
        return t.behavior
      }
    }
    return AI_BEHAVIORS.IDLE
  }

  function executeBehavior() {
    if (state.isDead || state.isRunAway) return
    if (state.stage === 'egg') return

    const behavior = getRandomBehavior()
    currentBehavior.value = behavior

    switch (behavior) {
      case AI_BEHAVIORS.SLEEPING:
        state.health = clamp(state.health + 0.3)
        state.happiness = clamp(state.happiness + 0.1)
        break
      case AI_BEHAVIORS.PLAYING:
        state.happiness = clamp(state.happiness + 0.5)
        state.hunger = clamp(state.hunger - 0.2)
        break
      case AI_BEHAVIORS.EATING:
        state.hunger = clamp(state.hunger + 0.8)
        break
      case AI_BEHAVIORS.CLEANING:
        state.cleanliness = clamp(state.cleanliness + 0.6)
        break
      case AI_BEHAVIORS.DANCING:
        state.happiness = clamp(state.happiness + 1)
        break
      case AI_BEHAVIORS.EXPLORING:
        state.happiness = clamp(state.happiness + 0.3)
        state.cleanliness = clamp(state.cleanliness - 0.2)
        break
    }

    const duration = 3000 + Math.random() * 5000
    if (behaviorTimer.value) clearTimeout(behaviorTimer.value)
    behaviorTimer.value = setTimeout(() => {
      currentBehavior.value = AI_BEHAVIORS.IDLE
      scheduleNextBehavior()
    }, duration)
  }

  function scheduleNextBehavior() {
    if (state.isDead || state.isRunAway) return
    const delay = 5000 + Math.random() * 10000
    if (behaviorTimer.value) clearTimeout(behaviorTimer.value)
    behaviorTimer.value = setTimeout(() => {
      executeBehavior()
    }, delay)
  }

  function startAI() {
    scheduleNextBehavior()
  }

  function stopAI() {
    if (behaviorTimer.value) {
      clearTimeout(behaviorTimer.value)
      behaviorTimer.value = null
    }
  }

  function clamp(value, min = 0, max = 100) {
    return Math.max(min, Math.min(max, value))
  }

  function getAffectionBonus(action) {
    if (memory.favoriteAction === action) {
      return 1.3
    }
    return 1 + (memory.affection / 200)
  }

  function resetAI() {
    stopAI()
    currentBehavior.value = AI_BEHAVIORS.IDLE
    memory.interactionCount = 0
    memory.favoriteAction = null
    memory.actionHistory = []
    memory.lastInteractionTime = Date.now()
    memory.affection = 50
    Object.keys(actionPreferences).forEach(key => {
      actionPreferences[key] = 0
    })
  }

  function getMemoryState() {
    return {
      interactionCount: memory.interactionCount,
      favoriteAction: memory.favoriteAction,
      actionHistory: [...memory.actionHistory],
      lastInteractionTime: memory.lastInteractionTime,
      affection: memory.affection,
      actionPreferences: { ...actionPreferences }
    }
  }

  function loadMemoryState(savedMemory) {
    if (!savedMemory) return
    if (savedMemory.interactionCount !== undefined) memory.interactionCount = savedMemory.interactionCount
    if (savedMemory.favoriteAction !== undefined) memory.favoriteAction = savedMemory.favoriteAction
    if (savedMemory.actionHistory) memory.actionHistory = [...savedMemory.actionHistory]
    if (savedMemory.lastInteractionTime !== undefined) memory.lastInteractionTime = savedMemory.lastInteractionTime
    if (savedMemory.affection !== undefined) memory.affection = savedMemory.affection
    if (savedMemory.actionPreferences) {
      Object.keys(savedMemory.actionPreferences).forEach(key => {
        if (actionPreferences[key] !== undefined) {
          actionPreferences[key] = savedMemory.actionPreferences[key]
        }
      })
    }
  }

  return {
    currentBehavior,
    currentBehaviorName,
    memory,
    actionPreferences,
    recordAction,
    startAI,
    stopAI,
    getAffectionBonus,
    resetAI,
    getMemoryState,
    loadMemoryState,
    petType,
    personality
  }
}
