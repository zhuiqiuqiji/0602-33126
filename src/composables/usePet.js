import { reactive, computed, ref } from 'vue'

export const STAGES = {
  EGG: 'egg',
  BABY: 'baby',
  YOUTH: 'youth',
  ADULT: 'adult',
  OLD: 'old'
}

export const STAGE_NAMES = {
  egg: '蛋',
  baby: '幼年',
  youth: '少年',
  adult: '成年',
  old: '老年'
}

export const STAGE_AGE = {
  egg: 0,
  baby: 30,
  youth: 120,
  adult: 300,
  old: 600
}

export function usePet() {
  const state = reactive({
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
    birthTime: Date.now()
  })

  const message = ref('')
  const messageTimer = ref(null)

  const stageName = computed(() => STAGE_NAMES[state.stage])

  const averageStatus = computed(() => {
    return (state.hunger + state.happiness + state.cleanliness + state.health) / 4
  })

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
    } else if (state.age >= STAGE_AGE.youth) {
      state.stage = STAGES.YOUTH
    } else if (state.age >= STAGE_AGE.baby) {
      state.stage = STAGES.BABY
    } else {
      state.stage = STAGES.EGG
    }
  }

  function feed() {
    if (state.isRunAway || state.isDead) return
    state.hunger = clamp(state.hunger + 25)
    state.happiness = clamp(state.happiness + 5)
    showMessage('🍖 喂食成功！宠物很开心~')
  }

  function play() {
    if (state.isRunAway || state.isDead) return
    if (state.stage === STAGES.EGG) {
      showMessage('🥚 蛋还不能玩耍哦~')
      return
    }
    state.happiness = clamp(state.happiness + 25)
    state.hunger = clamp(state.hunger - 10)
    state.cleanliness = clamp(state.cleanliness - 5)
    showMessage('🎮 玩耍中！宠物很开心~')
  }

  function bath() {
    if (state.isRunAway || state.isDead) return
    if (state.stage === STAGES.EGG) {
      showMessage('🥚 蛋不需要洗澡~')
      return
    }
    state.cleanliness = clamp(state.cleanliness + 30)
    state.happiness = clamp(state.happiness + 5)
    showMessage('🛁 洗澡完成！干干净净~')
  }

  function heal() {
    if (state.isRunAway || state.isDead) return
    if (state.stage === STAGES.EGG) {
      showMessage('🥚 蛋不会生病~')
      return
    }
    state.health = clamp(state.health + 30)
    state.isSick = false
    showMessage('💊 看病完成！恢复健康~')
  }

  function tick() {
    if (state.isRunAway || state.isDead) return

    state.age += 1

    if (state.stage !== STAGES.EGG) {
      state.hunger = clamp(state.hunger - 1)
      state.happiness = clamp(state.happiness - 0.8)
      state.cleanliness = clamp(state.cleanliness - 0.6)
    }

    if (state.hunger < 20 || state.cleanliness < 20) {
      state.health = clamp(state.health - 0.5)
    }

    if (state.happiness < 20) {
      state.health = clamp(state.health - 0.3)
    }

    if (state.health < 30 && !state.isSick && state.stage !== STAGES.EGG) {
      state.isSick = true
      showMessage('😷 宠物生病了！快带它去看病~')
    }

    if (state.isSick) {
      state.health = clamp(state.health - 0.8)
      state.happiness = clamp(state.happiness - 0.5)
    }

    if (state.health <= 0) {
      state.isDead = true
      showMessage('💔 宠物因为照顾不当离开了...')
      return
    }

    if (averageStatus.value < 15 && state.stage !== STAGES.EGG && !state.isRunAway) {
      state.isRunAway = true
      showMessage('🏃 宠物离家出走了...')
      return
    }

    updateStage()
  }

  function resetPet() {
    state.hunger = 80
    state.happiness = 80
    state.cleanliness = 80
    state.health = 100
    state.age = 0
    state.stage = STAGES.EGG
    state.isSick = false
    state.isRunAway = false
    state.isDead = false
    state.birthTime = Date.now()
    state.lastUpdate = Date.now()
    showMessage('🐣 新的宠物蛋出生了！')
  }

  return {
    state,
    message,
    stageName,
    averageStatus,
    feed,
    play,
    bath,
    heal,
    tick,
    resetPet
  }
}
