<template>
  <div 
    class="pet-container" 
    :class="{ 'pet-sick': state.isSick, 'pet-happy': isHappy, 'pet-sad': isSad }"
    :style="containerStyle"
  >
    <div class="pet-name-tag">
      <span class="name">{{ state.petName }}</span>
      <span class="gen" v-if="state.generation > 1">第{{ state.generation }}代</span>
    </div>
    <div class="behavior-tag" v-if="!state.isDead && !state.isRunAway && state.stage !== 'egg'">
      {{ aiBehaviorName }}
    </div>

    <div v-if="state.isDead" class="pet-dead">
      <div class="tombstone">
        <div class="tombstone-top">R.I.P</div>
        <div class="tombstone-body"></div>
      </div>
      <p class="dead-text">{{ state.petName }} 已离开...</p>
      <button class="legacy-btn" v-if="canHaveOffspring" @click="$emit('createOffspring')">
        🌱 孕育后代
      </button>
    </div>

    <div v-else-if="state.isRunAway" class="pet-runaway">
      <div class="footprints">👣</div>
      <p class="runaway-text">宠物离家出走了...</p>
    </div>

    <div v-else class="pet-sprite" :class="['stage-' + state.stage, 'ai-' + aiBehavior]">
      <div v-if="state.stage === 'egg'" class="egg">
        <div class="egg-body" :style="eggStyle"></div>
        <div class="egg-shine"></div>
        <div v-if="state.age > 15" class="egg-crack crack1"></div>
        <div v-if="state.age > 20" class="egg-crack crack2"></div>
        <div v-if="state.age > 25" class="egg-crack crack3"></div>
      </div>

      <div v-else class="pet-body" :style="petBodyStyle">
        <div class="pet-decorations">
          <div v-for="dec in visibleDecorations" :key="dec.id" class="pet-decoration" :style="dec.style">
            {{ dec.icon }}
          </div>
        </div>

        <div class="ears">
          <div class="ear ear-left" :style="earStyle"></div>
          <div class="ear ear-right" :style="earStyle"></div>
        </div>
        <div class="head" :style="headStyle">
          <div class="eyes">
            <div class="eye eye-left">
              <div class="pupil"></div>
            </div>
            <div class="eye eye-right">
              <div class="pupil"></div>
            </div>
          </div>
          <div v-if="state.isSick" class="sick-mouth">🤒</div>
          <div v-else-if="isHappy" class="happy-mouth"></div>
          <div v-else-if="isSad" class="sad-mouth"></div>
          <div v-else class="normal-mouth"></div>
          <div v-if="state.stage !== 'baby'" class="cheek cheek-left"></div>
          <div v-if="state.stage !== 'baby'" class="cheek cheek-right"></div>
        </div>
        <div class="body" :style="bodyStyle">
          <div class="belly" :style="bellyStyle"></div>
        </div>
        <div class="limbs">
          <div class="arm arm-left" :style="limbStyle"></div>
          <div class="arm arm-right" :style="limbStyle"></div>
          <div class="leg leg-left" :style="limbStyle"></div>
          <div class="leg leg-right" :style="limbStyle"></div>
        </div>
        <div v-if="state.stage === 'old'" class="walking-stick"></div>
      </div>
    </div>

    <div v-if="message" class="pet-message">{{ message }}</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { PET_TYPE_DATA } from '../data/petTypes'

const props = defineProps({
  state: Object,
  message: String,
  aiBehavior: String,
  aiBehaviorName: String,
  equippedDecorations: Object,
  background: Object
})

defineEmits(['createOffspring'])

const petTypeData = computed(() => PET_TYPE_DATA[props.state.petType] || PET_TYPE_DATA.cat)
const colors = computed(() => petTypeData.value.colors)

const canHaveOffspring = computed(() => {
  return props.state.stage === 'old' && props.state.isDead
})

const containerStyle = computed(() => ({
  background: props.background?.gradient || 'linear-gradient(180deg, #e8f4fd 0%, #d0e8f7 100%)',
  borderColor: props.background?.borderColor || '#5a8fc7'
}))

const eggStyle = computed(() => ({
  background: `linear-gradient(135deg, ${colors.value.secondary} 0%, ${colors.value.primary} 50%, ${colors.value.accent} 100%)`,
  borderColor: colors.value.accent
}))

const petBodyStyle = computed(() => ({}))

const earStyle = computed(() => ({
  background: `linear-gradient(135deg, ${colors.value.primary} 0%, ${colors.value.accent} 100%)`,
  borderColor: colors.value.accent
}))

const headStyle = computed(() => ({
  background: `linear-gradient(135deg, ${colors.value.secondary} 0%, ${colors.value.primary} 100%)`,
  borderColor: colors.value.accent
}))

const bodyStyle = computed(() => ({
  background: `linear-gradient(135deg, ${colors.value.secondary} 0%, ${colors.value.primary} 100%)`,
  borderColor: colors.value.accent
}))

const bellyStyle = computed(() => ({
  background: `linear-gradient(180deg, ${lightenColor(colors.value.secondary, 10)} 0%, ${colors.value.secondary} 100%)`
}))

const limbStyle = computed(() => ({
  background: `linear-gradient(135deg, ${colors.value.secondary} 0%, ${colors.value.primary} 100%)`,
  borderColor: colors.value.accent
}))

const visibleDecorations = computed(() => {
  const result = []
  if (props.equippedDecorations) {
    Object.values(props.equippedDecorations).forEach(dec => {
      if (dec && dec.icon) {
        result.push(dec)
      }
    })
  }
  return result
})

const isHappy = computed(() => {
  return (
    !props.state.isSick &&
    !props.state.isDead &&
    !props.state.isRunAway &&
    props.state.happiness > 70 &&
    props.state.stage !== 'egg'
  )
})

const isSad = computed(() => {
  return (
    !props.state.isSick &&
    !props.state.isDead &&
    !props.state.isRunAway &&
    props.state.happiness < 30 &&
    props.state.stage !== 'egg'
  )
})

function lightenColor(color, percent) {
  const num = parseInt(color.replace('#', ''), 16)
  const amt = Math.round(2.55 * percent)
  const R = (num >> 16) + amt
  const G = (num >> 8 & 0x00FF) + amt
  const B = (num & 0x0000FF) + amt
  return '#' + (
    0x1000000 +
    (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
    (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
    (B < 255 ? (B < 1 ? 0 : B) : 255)
  ).toString(16).slice(1)
}
</script>

<style scoped>
.pet-container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 260px;
  height: 300px;
  border-radius: 16px;
  border: 4px solid #5a8fc7;
  box-shadow: inset 0 4px 12px rgba(90, 143, 199, 0.3), 0 6px 20px rgba(0, 0, 0, 0.15);
  padding: 20px;
  overflow: hidden;
}

.pet-name-tag {
  position: absolute;
  top: 8px;
  left: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.9);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: bold;
  z-index: 5;
}

.pet-name-tag .name {
  color: #333;
}

.pet-name-tag .gen {
  background: #9c27b0;
  color: white;
  padding: 2px 6px;
  border-radius: 8px;
  font-size: 10px;
}

.behavior-tag {
  position: absolute;
  top: 8px;
  right: 12px;
  background: rgba(255, 255, 255, 0.85);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 11px;
  color: #666;
  z-index: 5;
}

.pet-sprite {
  position: relative;
  width: 160px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: idle 2s ease-in-out infinite;
}

.pet-sick .pet-sprite {
  animation: sick 0.5s ease-in-out infinite;
}

.pet-happy .pet-sprite,
.ai-dancing {
  animation: happy 0.8s ease-in-out infinite;
}

.pet-sad .pet-sprite {
  animation: sad 3s ease-in-out infinite;
}

.ai-sleeping {
  animation: sleeping 4s ease-in-out infinite;
}

.ai-playing {
  animation: playing 1s ease-in-out infinite;
}

.ai-exploring {
  animation: exploring 2s ease-in-out infinite;
}

@keyframes idle {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

@keyframes sick {
  0%, 100% { transform: translateX(0) rotate(0); }
  25% { transform: translateX(-3px) rotate(-2deg); }
  75% { transform: translateX(3px) rotate(2deg); }
}

@keyframes happy {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-12px) scale(1.05); }
}

@keyframes sad {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(4px); }
}

@keyframes sleeping {
  0%, 100% { transform: translateY(0) rotate(0); }
  50% { transform: translateY(2px) rotate(-2deg); }
}

@keyframes playing {
  0%, 100% { transform: rotate(-5deg); }
  50% { transform: rotate(5deg); }
}

@keyframes exploring {
  0%, 100% { transform: translateX(-8px); }
  50% { transform: translateX(8px); }
}

.egg {
  position: relative;
  width: 90px;
  height: 110px;
  animation: wiggle 1.5s ease-in-out infinite;
}

@keyframes wiggle {
  0%, 100% { transform: rotate(-3deg); }
  50% { transform: rotate(3deg); }
}

.egg-body {
  width: 100%;
  height: 100%;
  border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
  box-shadow: inset -8px -8px 16px rgba(200, 150, 80, 0.3), 0 6px 12px rgba(0, 0, 0, 0.15);
  border: 3px solid #d4a574;
}

.egg-shine {
  position: absolute;
  top: 18px;
  left: 18px;
  width: 20px;
  height: 30px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 50%;
  transform: rotate(-20deg);
}

.egg-crack {
  position: absolute;
  background: #8b6f47;
  border-radius: 1px;
}

.crack1 {
  top: 30px;
  left: 45%;
  width: 3px;
  height: 20px;
  transform: rotate(15deg);
}

.crack2 {
  top: 45px;
  left: 30%;
  width: 25px;
  height: 3px;
  transform: rotate(-10deg);
}

.crack3 {
  top: 55px;
  right: 25%;
  width: 18px;
  height: 3px;
  transform: rotate(20deg);
}

.pet-body {
  position: relative;
  width: 140px;
  height: 190px;
}

.pet-decorations {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 20;
}

.pet-decoration {
  position: absolute;
  font-size: 28px;
  filter: drop-shadow(1px 1px 2px rgba(0, 0, 0, 0.2));
  animation: decoration-bounce 2s ease-in-out infinite;
}

@keyframes decoration-bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}

.ears {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100px;
  height: 35px;
  display: flex;
  justify-content: space-between;
}

.ear {
  width: 30px;
  height: 35px;
  border-radius: 50% 50% 30% 30%;
  border: 2px solid #cc6633;
}

.ear-left {
  transform: rotate(-20deg);
}

.ear-right {
  transform: rotate(20deg);
}

.head {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 100px;
  height: 90px;
  border-radius: 50%;
  border: 3px solid #cc6633;
}

.stage-baby .head {
  width: 85px;
  height: 75px;
  top: 25px;
}

.stage-adult .head {
  width: 100px;
  height: 90px;
}

.stage-old .head {
  width: 95px;
  height: 85px;
  background: linear-gradient(135deg, #d4d4d4 0%, #a8a8a8 100%) !important;
  border-color: #666 !important;
}

.eyes {
  position: absolute;
  top: 30px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 20px;
}

.stage-baby .eyes {
  top: 25px;
  gap: 15px;
}

.eye {
  width: 16px;
  height: 18px;
  background: white;
  border-radius: 50%;
  border: 2px solid #333;
  position: relative;
  overflow: hidden;
}

.stage-baby .eye {
  width: 14px;
  height: 16px;
}

.pupil {
  position: absolute;
  bottom: 3px;
  left: 50%;
  transform: translateX(-50%);
  width: 8px;
  height: 8px;
  background: #333;
  border-radius: 50%;
}

.stage-baby .pupil {
  width: 6px;
  height: 6px;
}

.pet-happy .eye,
.ai-dancing .eye {
  height: 4px;
  border-radius: 50% 50% 0 0;
  border-bottom: none;
  background: transparent;
}

.pet-happy .pupil,
.ai-dancing .pupil {
  display: none;
}

.ai-sleeping .eye {
  height: 2px;
  background: #333;
  border-radius: 2px;
}

.ai-sleeping .pupil {
  display: none;
}

.pet-sad .eye::after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 4px;
  height: 10px;
  background: #5ab0ff;
  border-radius: 0 0 50% 50%;
  animation: tear 1s ease-in-out infinite;
}

@keyframes tear {
  0%, 100% { opacity: 0; transform: translateX(-50%) translateY(0); }
  50% { opacity: 1; transform: translateX(-50%) translateY(5px); }
}

.cheek {
  position: absolute;
  top: 50px;
  width: 14px;
  height: 10px;
  background: rgba(255, 120, 120, 0.5);
  border-radius: 50%;
}

.stage-baby .cheek {
  display: none;
}

.cheek-left {
  left: 8px;
}

.cheek-right {
  right: 8px;
}

.normal-mouth {
  position: absolute;
  bottom: 22px;
  left: 50%;
  transform: translateX(-50%);
  width: 14px;
  height: 7px;
  border: 2px solid #663300;
  border-top: none;
  border-radius: 0 0 50% 50%;
}

.stage-baby .normal-mouth {
  bottom: 18px;
  width: 10px;
  height: 5px;
}

.happy-mouth {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 14px;
  border: 3px solid #663300;
  border-top: none;
  border-radius: 0 0 50% 50%;
  background: #ff6b9d;
}

.sad-mouth {
  position: absolute;
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%);
  width: 16px;
  height: 8px;
  border: 2px solid #663300;
  border-bottom: none;
  border-radius: 50% 50% 0 0;
}

.sick-mouth {
  position: absolute;
  bottom: 15px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 24px;
  animation: sick-bounce 0.3s ease-in-out infinite;
}

@keyframes sick-bounce {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(-2px); }
}

.body {
  position: absolute;
  top: 95px;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 55px;
  border-radius: 40% 40% 45% 45%;
  border: 3px solid #cc6633;
}

.stage-baby .body {
  top: 85px;
  width: 65px;
  height: 45px;
}

.stage-old .body {
  background: linear-gradient(135deg, #d4d4d4 0%, #a8a8a8 100%) !important;
  border-color: #666 !important;
}

.belly {
  position: absolute;
  bottom: 5px;
  left: 50%;
  transform: translateX(-50%);
  width: 50px;
  height: 35px;
  border-radius: 50%;
}

.stage-baby .belly {
  width: 40px;
  height: 28px;
}

.limbs {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.arm {
  position: absolute;
  top: 100px;
  width: 18px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid #cc6633;
}

.stage-baby .arm {
  top: 90px;
  width: 14px;
  height: 24px;
}

.stage-old .arm {
  background: linear-gradient(135deg, #d4d4d4 0%, #a8a8a8 100%) !important;
  border-color: #666 !important;
}

.arm-left {
  left: 12px;
  transform: rotate(15deg);
}

.stage-baby .arm-left {
  left: 22px;
}

.arm-right {
  right: 12px;
  transform: rotate(-15deg);
}

.stage-baby .arm-right {
  right: 22px;
}

.pet-happy .arm-left,
.ai-dancing .arm-left {
  animation: wave-left 0.4s ease-in-out infinite;
}

.pet-happy .arm-right,
.ai-dancing .arm-right {
  animation: wave-right 0.4s ease-in-out infinite;
}

@keyframes wave-left {
  0%, 100% { transform: rotate(15deg); }
  50% { transform: rotate(-20deg) translateY(-10px); }
}

@keyframes wave-right {
  0%, 100% { transform: rotate(-15deg); }
  50% { transform: rotate(20deg) translateY(-10px); }
}

.leg {
  position: absolute;
  bottom: 5px;
  width: 22px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid #cc6633;
}

.stage-baby .leg {
  width: 18px;
  height: 16px;
}

.stage-old .leg {
  background: linear-gradient(135deg, #d4d4d4 0%, #a8a8a8 100%) !important;
  border-color: #666 !important;
}

.leg-left {
  left: 38px;
}

.stage-baby .leg-left {
  left: 45px;
}

.leg-right {
  right: 38px;
}

.stage-baby .leg-right {
  right: 45px;
}

.walking-stick {
  position: absolute;
  bottom: 0;
  right: 15px;
  width: 6px;
  height: 70px;
  background: linear-gradient(180deg, #8b6914 0%, #6b4f0f 100%);
  border-radius: 3px;
  transform: rotate(10deg);
}

.walking-stick::before {
  content: '';
  position: absolute;
  top: -8px;
  left: -6px;
  width: 18px;
  height: 18px;
  background: #8b6914;
  border-radius: 50%;
}

.pet-dead, .pet-runaway {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  gap: 12px;
}

.tombstone {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.tombstone-top {
  width: 70px;
  height: 35px;
  background: linear-gradient(135deg, #999 0%, #777 100%);
  border-radius: 35px 35px 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 14px;
  border: 3px solid #555;
  border-bottom: none;
}

.tombstone-body {
  width: 80px;
  height: 60px;
  background: linear-gradient(135deg, #888 0%, #666 100%);
  border: 3px solid #555;
  border-radius: 0 0 5px 5px;
}

.dead-text, .runaway-text {
  color: #666;
  font-size: 14px;
  text-align: center;
}

.legacy-btn {
  padding: 8px 16px;
  background: linear-gradient(135deg, #66bb6a 0%, #43a047 100%);
  border: 2px solid #388e3c;
  border-radius: 10px;
  color: white;
  font-size: 13px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
}

.legacy-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(67, 160, 71, 0.4);
}

.footprints {
  font-size: 48px;
  animation: walk 1s ease-in-out infinite;
}

@keyframes walk {
  0%, 100% { transform: translateX(-20px) rotate(-5deg); opacity: 0.7; }
  50% { transform: translateX(20px) rotate(5deg); opacity: 1; }
}

.pet-message {
  position: absolute;
  top: 40px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 255, 255, 0.95);
  padding: 8px 16px;
  border-radius: 20px;
  border: 2px solid #5a8fc7;
  font-size: 13px;
  color: #333;
  white-space: nowrap;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15);
  animation: message-pop 0.3s ease-out;
  z-index: 10;
}

@keyframes message-pop {
  0% { opacity: 0; transform: translateX(-50%) translateY(-10px) scale(0.8); }
  100% { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
}
</style>
