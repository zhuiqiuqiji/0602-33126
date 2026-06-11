<template>
  <div class="pet-container" :class="{ 'pet-sick': state.isSick, 'pet-happy': isHappy, 'pet-sad': isSad }">
    <div v-if="state.isDead" class="pet-dead">
      <div class="tombstone">
        <div class="tombstone-top">R.I.P</div>
        <div class="tombstone-body"></div>
      </div>
      <p class="dead-text">宠物已离开...</p>
    </div>
    <div v-else-if="state.isRunAway" class="pet-runaway">
      <div class="footprints">👣</div>
      <p class="runaway-text">宠物离家出走了...</p>
    </div>
    <div v-else class="pet-sprite" :class="['stage-' + state.stage]">
      <div v-if="state.stage === 'egg'" class="egg">
        <div class="egg-body"></div>
        <div class="egg-shine"></div>
        <div v-if="state.age > 15" class="egg-crack crack1"></div>
        <div v-if="state.age > 20" class="egg-crack crack2"></div>
        <div v-if="state.age > 25" class="egg-crack crack3"></div>
      </div>
      <div v-else class="pet-body">
        <div class="ears">
          <div class="ear ear-left"></div>
          <div class="ear ear-right"></div>
        </div>
        <div class="head">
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
        <div class="body">
          <div class="belly"></div>
        </div>
        <div class="limbs">
          <div class="arm arm-left"></div>
          <div class="arm arm-right"></div>
          <div class="leg leg-left"></div>
          <div class="leg leg-right"></div>
        </div>
        <div v-if="state.stage === 'old'" class="walking-stick"></div>
      </div>
    </div>
    <div v-if="message" class="pet-message">{{ message }}</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  state: Object,
  message: String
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
</script>

<style scoped>
.pet-container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 220px;
  height: 260px;
  background: linear-gradient(180deg, #e8f4fd 0%, #d0e8f7 100%);
  border-radius: 16px;
  border: 4px solid #5a8fc7;
  box-shadow: inset 0 4px 12px rgba(90, 143, 199, 0.3), 0 6px 20px rgba(0, 0, 0, 0.15);
  padding: 20px;
  overflow: hidden;
}

.pet-sprite {
  position: relative;
  width: 160px;
  height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: idle 2s ease-in-out infinite;
}

.pet-sick .pet-sprite {
  animation: sick 0.5s ease-in-out infinite;
}

.pet-happy .pet-sprite {
  animation: happy 0.8s ease-in-out infinite;
}

.pet-sad .pet-sprite {
  animation: sad 3s ease-in-out infinite;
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
  background: linear-gradient(135deg, #fff5e1 0%, #ffe0b3 50%, #ffcc80 100%);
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
  height: 170px;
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
  background: linear-gradient(135deg, #ffb347 0%, #ff8c42 100%);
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
  background: linear-gradient(135deg, #ffcc80 0%, #ffb347 100%);
  border-radius: 50%;
  border: 3px solid #cc6633;
}

.stage-baby .head {
  width: 85px;
  height: 75px;
  top: 25px;
}

.stage-youth .head {
  width: 95px;
  height: 85px;
}

.stage-adult .head {
  width: 100px;
  height: 90px;
}

.stage-old .head {
  width: 95px;
  height: 85px;
  background: linear-gradient(135deg, #d4d4d4 0%, #a8a8a8 100%);
  border-color: #666;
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

.pet-happy .eye {
  height: 4px;
  border-radius: 50% 50% 0 0;
  border-bottom: none;
  background: transparent;
}

.pet-happy .pupil {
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
  background: linear-gradient(135deg, #ffcc80 0%, #ffb347 100%);
  border-radius: 40% 40% 45% 45%;
  border: 3px solid #cc6633;
}

.stage-baby .body {
  top: 85px;
  width: 65px;
  height: 45px;
}

.stage-old .body {
  background: linear-gradient(135deg, #d4d4d4 0%, #a8a8a8 100%);
  border-color: #666;
}

.belly {
  position: absolute;
  bottom: 5px;
  left: 50%;
  transform: translateX(-50%);
  width: 50px;
  height: 35px;
  background: linear-gradient(180deg, #ffe8cc 0%, #ffd9b3 100%);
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
  background: linear-gradient(135deg, #ffcc80 0%, #ffb347 100%);
  border-radius: 50%;
  border: 2px solid #cc6633;
}

.stage-baby .arm {
  top: 90px;
  width: 14px;
  height: 24px;
}

.stage-old .arm {
  background: linear-gradient(135deg, #d4d4d4 0%, #a8a8a8 100%);
  border-color: #666;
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

.pet-happy .arm-left {
  animation: wave-left 0.4s ease-in-out infinite;
}

.pet-happy .arm-right {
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
  background: linear-gradient(135deg, #ffcc80 0%, #ffb347 100%);
  border-radius: 50%;
  border: 2px solid #cc6633;
}

.stage-baby .leg {
  width: 18px;
  height: 16px;
}

.stage-old .leg {
  background: linear-gradient(135deg, #d4d4d4 0%, #a8a8a8 100%);
  border-color: #666;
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
  margin-top: 16px;
  color: #666;
  font-size: 14px;
  text-align: center;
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
  top: 10px;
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
