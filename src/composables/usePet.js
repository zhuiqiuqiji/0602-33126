import { reactive, computed, ref } from 'vue'
import { usePetAI } from './usePetAI'
import { useSaveSystem } from './useSaveSystem'
import { PET_TYPES, PET_TYPE_DATA } from '../data/petTypes'
import { DECORATIONS, BACKGROUNDS } from '../data/decorations'

export const STAGES = {
  EGG: 'egg',
  BABY: 'baby',
  ADULT: 'adult',
  OLD: 'old'
}

export const STAGE_NAMES = {
  egg: '蛋',
  baby: '幼年',
  adult: '成年',
  old: '老年'
}

export const STAGE_AGE = {
  egg: 0,
  baby: 30,
  adult: 120,
  old: 300
}

const INITIAL_STATE = {
  hunger: 80,
  happiness: 80,
  cleanliness: 80,
  health: 100,
  age: 0,
  stage: STAGES.EGG,
  isSick: false,
  isRunAway: false,
  isDead: false,
  lastUpdate: Date.now(),
  birthTime: Date.now(),
  petType: 'cat',
  petName: '小宝贝',
  coins: 100,
  equipped: {
    hat: 'none',
    glasses: 'none',
    outfit: 'none'
  },
  inventory: [],
  background: 'default',
  generation: 1,
  lineage: [],
  trophies: [],
  totalPlayTime: 0,
  totalInteractions: 0
}

export function usePet() {
  const state = reactive({ ...INITIAL_STATE })

  const message = ref('')
  const messageTimer = ref(null)

  const petTypeData = computed(() => PET_TYPE_DATA[state.petType] || PET_TYPE_DATA.cat)
  const stageName = computed(() => STAGE_NAMES[state.stage])
  const backgroundData = computed(() => BACKGROUNDS[state.background] || BACKGROUNDS.default)

  const averageStatus = computed(() => {
    return (state.hunger + state.happiness + state.cleanliness + state.health) / 4
  })

  const equippedDecorations = computed(() => {
    const result = {}
    Object.keys(state.equipped).forEach(type => {
      const id = state.equipped[type]
      const list = DECORATIONS[type] || []
      result[type] = list.find(d => d.id === id) || null
    })
    return result
  })

  const ai = usePetAI(state)

  function showMessage(msg) {
    message.value = msg
    if (messageTimer.value) clearTimeout(messageTimer.value)
    messageTimer.value = setTimeout(() => {
      message.value = ''
    }, 2000)
  }

  function clamp(value, min = 0, max = 100) {
    return Math.max(min, Math.min(max, value))
  }

  function updateStage() {
    if (state.age >= STAGE_AGE.old) {
      state.stage = STAGES.OLD
    } else if (state.age >= STAGE_AGE.adult) {
      state.stage = STAGES.ADULT
    } else if (state.age >= STAGE_AGE.baby) {
      state.stage = STAGES.BABY
    } else {
      state.stage = STAGES.EGG
    }
  }

  function applyBonus(baseValue, statName) {
    const bonus = petTypeData.value.baseStats[statName] || 0
    return baseValue + bonus
  }

  function feed() {
    if (state.isRunAway || state.isDead) return
    const bonus = ai.getAffectionBonus('feed')
    state.hunger = clamp(state.hunger + applyBonus(25 * bonus, 'hunger'))
    state.happiness = clamp(state.happiness + 5 * bonus)
    state.coins += 5
    state.totalInteractions++
    ai.recordAction('feed')
    showMessage('🍖 喂食成功！宠物很开心~ (+5金币)')
  }

  function play() {
    if (state.isRunAway || state.isDead) return
    if (state.stage === STAGES.EGG) {
      showMessage('🥚 蛋还不能玩耍哦~')
      return
    }
    const bonus = ai.getAffectionBonus('play')
    state.happiness = clamp(state.happiness + applyBonus(25 * bonus, 'happiness'))
    state.coins += 8
    state.totalInteractions++
    ai.recordAction('play')
    showMessage('🎮 玩耍中！宠物很开心~ (+8金币)')
  }

  function bath() {
    if (state.isRunAway || state.isDead) return
    if (state.stage === STAGES.EGG) {
      showMessage('🥚 蛋不需要洗澡~')
      return
    }
    const bonus = ai.getAffectionBonus('bath')
    state.cleanliness = clamp(state.cleanliness + applyBonus(30 * bonus, 'cleanliness'))
    state.happiness = clamp(state.happiness + 5 * bonus)
    state.coins += 5
    state.totalInteractions++
    ai.recordAction('bath')
    showMessage('🛁 洗澡完成！干干净净~ (+5金币)')
  }

  function heal() {
    if (state.isRunAway || state.isDead) return
    if (state.stage === STAGES.EGG) {
      showMessage('🥚 蛋不会生病~')
      return
    }
    const bonus = ai.getAffectionBonus('heal')
    state.health = clamp(state.health + applyBonus(30 * bonus, 'health'))
    state.isSick = false
    state.coins += 3
    state.totalInteractions++
    ai.recordAction('heal')
    showMessage('💊 看病完成！恢复健康~ (+3金币)')
  }

  function tick() {
    if (state.isRunAway || state.isDead) return

    const now = Date.now()
    const deltaMs = now - state.lastUpdate
    state.lastUpdate = now

    const delta = deltaMs / 1000

    state.age += delta
    state.totalPlayTime += delta

    if (state.stage !== STAGES.EGG) {
      state.hunger = clamp(state.hunger - 1 * delta)
      state.happiness = clamp(state.happiness - 0.8 * delta)
      state.cleanliness = clamp(state.cleanliness - 0.6 * delta)
    }

    if (state.hunger < 20 || state.cleanliness < 20) {
      state.health = clamp(state.health - 0.5 * delta)
    }

    if (state.happiness < 20) {
      state.health = clamp(state.health - 0.3 * delta)
    }

    if (state.health < 30 && !state.isSick && state.stage !== STAGES.EGG) {
      state.isSick = true
      showMessage('😷 宠物生病了！快带它去看病~')
    }

    if (state.isSick) {
      state.health = clamp(state.health - 0.8 * delta)
      state.happiness = clamp(state.happiness - 0.5 * delta)
    }

    if (state.health <= 0) {
      state.isDead = true
      ai.stopAI()
      showMessage('💔 宠物因为照顾不当离开了...')
      return
    }

    if (averageStatus.value < 15 && state.stage !== STAGES.EGG && !state.isRunAway) {
      state.isRunAway = true
      ai.stopAI()
      showMessage('🏃 宠物离家出走了...')
      return
    }

    updateStage()
  }

  function setPetType(type, name = '小宝贝') {
    if (!PET_TYPE_DATA[type]) return false
    state.petType = type
    state.petName = name
    return true
  }

  function setPetName(name) {
    state.petName = name
  }

  function equipDecoration(type, id) {
    if (state.equipped[type] === id) return false
    state.equipped[type] = id
    return true
  }

  function buyDecoration(type, id) {
    const list = DECORATIONS[type] || []
    const item = list.find(d => d.id === id)
    if (!item) return { success: false, message: '商品不存在' }
    if (state.inventory.includes(`${type}:${id}`)) {
      return { success: false, message: '已拥有该装饰' }
    }
    if (state.coins < item.price) {
      return { success: false, message: '金币不足' }
    }
    state.coins -= item.price
    state.inventory.push(`${type}:${id}`)
    return { success: true, message: `购买成功！获得 ${item.name}` }
  }

  function setBackground(id) {
    if (!BACKGROUNDS[id]) return false
    if (state.background === id) return false
    state.background = id
    return true
  }

  function buyBackground(id) {
    const bg = BACKGROUNDS[id]
    if (!bg) return { success: false, message: '背景不存在' }
    if (state.inventory.includes(`bg:${id}`)) {
      return { success: false, message: '已拥有该背景' }
    }
    if (state.coins < bg.price) {
      return { success: false, message: '金币不足' }
    }
    state.coins -= bg.price
    state.inventory.push(`bg:${id}`)
    return { success: true, message: `购买成功！获得 ${bg.name}` }
  }

  function ownsDecoration(type, id) {
    return state.inventory.includes(`${type}:${id}`)
  }

  function ownsBackground(id) {
    return state.inventory.includes(`bg:${id}`)
  }

  function addCoins(amount) {
    state.coins = Math.max(0, state.coins + amount)
  }

  function addTrophy(trophy) {
    state.trophies.push({
      ...trophy,
      earnedAt: Date.now()
    })
  }

  function createOffspring() {
    if (state.stage !== STAGES.OLD || !state.isDead) return null

    const inheritRatio = 0.2
    const offspring = {
      petType: state.petType,
      coins: Math.floor(state.coins * 0.5),
      generation: state.generation + 1,
      lineage: [...state.lineage, {
        name: state.petName,
        petType: state.petType,
        age: state.age,
        generation: state.generation,
        trophies: state.trophies,
        totalPlayTime: state.totalPlayTime,
        diedAt: Date.now(),
        hunger: state.hunger,
        happiness: state.happiness,
        cleanliness: state.cleanliness,
        health: state.health,
        averageStatus: averageStatus.value
      }],
      baseStatsBonus: {
        hunger: Math.floor(averageStatus.value * inheritRatio),
        happiness: Math.floor(averageStatus.value * inheritRatio),
        cleanliness: Math.floor(averageStatus.value * inheritRatio),
        health: Math.floor(averageStatus.value * inheritRatio)
      }
    }
    return offspring
  }

  function resetPet(petType = 'cat', petName = '小宝贝', offspringData = null) {
    const baseCoins = offspringData?.coins || 100
    const generation = offspringData?.generation || 1
    const lineage = offspringData?.lineage || []
    const bonus = offspringData?.baseStatsBonus || {}

    Object.assign(state, { ...INITIAL_STATE })

    state.hunger = 80 + (bonus.hunger || 0)
    state.happiness = 80 + (bonus.happiness || 0)
    state.cleanliness = 80 + (bonus.cleanliness || 0)
    state.health = 100 + (bonus.health || 0)
    state.hunger = clamp(state.hunger)
    state.happiness = clamp(state.happiness)
    state.cleanliness = clamp(state.cleanliness)
    state.health = clamp(state.health)

    state.petType = petType
    state.petName = petName
    state.coins = baseCoins
    state.generation = generation
    state.lineage = lineage
    state.birthTime = Date.now()
    state.lastUpdate = Date.now()

    ai.resetAI()
    ai.startAI()

    showMessage(offspringData ? `🐣 ${petName} 继承了前代的意志！` : '🐣 新的宠物蛋出生了！')
  }

  function getState() {
    return {
      ...state,
      aiMemory: ai.getMemoryState()
    }
  }

  function loadState(savedState) {
    Object.assign(state, savedState)
    state.lastUpdate = Date.now()
    ai.resetAI()
    if (savedState.aiMemory) {
      ai.loadMemoryState(savedState.aiMemory)
    }
    if (!state.isDead && !state.isRunAway) {
      ai.startAI()
    }
  }

  const saveSystem = useSaveSystem(getState, loadState)

  return {
    state,
    message,
    stageName,
    averageStatus,
    petTypeData,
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
    setPetType,
    setPetName,
    equipDecoration,
    buyDecoration,
    setBackground,
    buyBackground,
    ownsDecoration,
    ownsBackground,
    addCoins,
    addTrophy,
    createOffspring,
    STAGES,
    PET_TYPES
  }
}
