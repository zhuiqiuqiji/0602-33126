export const NPC_PETS = [
  {
    id: 'npc1',
    name: '小白',
    petType: 'dog',
    ownerName: '小明',
    stats: { hunger: 75, happiness: 85, cleanliness: 70, health: 90 },
    affinity: 78,
    personality: '活泼开朗'
  },
  {
    id: 'npc2',
    name: '咪咪',
    petType: 'cat',
    ownerName: '小红',
    stats: { hunger: 65, happiness: 90, cleanliness: 85, health: 70 },
    affinity: 85,
    personality: '高冷傲娇'
  },
  {
    id: 'npc3',
    name: '球球',
    petType: 'panda',
    ownerName: '小华',
    stats: { hunger: 80, happiness: 95, cleanliness: 60, health: 65 },
    affinity: 92,
    personality: '慵懒可爱'
  },
  {
    id: 'npc4',
    name: '闪电',
    petType: 'dinosaur',
    ownerName: '小强',
    stats: { hunger: 50, happiness: 75, cleanliness: 55, health: 95 },
    affinity: 70,
    personality: '精力充沛'
  },
  {
    id: 'npc5',
    name: '梦梦',
    petType: 'unicorn',
    ownerName: '小美',
    stats: { hunger: 85, happiness: 95, cleanliness: 90, health: 85 },
    affinity: 98,
    personality: '温柔优雅'
  },
  {
    id: 'npc6',
    name: '毛毛',
    petType: 'chinchilla',
    ownerName: '小丽',
    stats: { hunger: 70, happiness: 80, cleanliness: 90, health: 75 },
    affinity: 82,
    personality: '乖巧粘人'
  }
]

export const FRIEND_LIST = NPC_PETS.map(npc => ({
  ...npc,
  friendship: Math.floor(Math.random() * 50) + 30,
  lastVisit: null
}))

export const CONTEST_TYPES = {
  BEAUTY: 'beauty',
  SPEED: 'speed',
  CUTENESS: 'cuteness',
  INTELLIGENCE: 'intelligence'
}

export const CONTEST_DATA = {
  beauty: {
    name: '选美大赛',
    description: '比比谁的宠物最漂亮！',
    icon: '👑',
    mainStat: 'cleanliness',
    bonusStats: ['happiness', 'health']
  },
  speed: {
    name: '速度竞赛',
    description: '看看谁的宠物跑得最快！',
    icon: '🏃',
    mainStat: 'health',
    bonusStats: ['happiness', 'hunger']
  },
  cuteness: {
    name: '萌宠大赛',
    description: '选出最可爱的小宠物！',
    icon: '💕',
    mainStat: 'happiness',
    bonusStats: ['health', 'cleanliness']
  },
  intelligence: {
    name: '智慧竞赛',
    description: '考验宠物的聪明程度！',
    icon: '🧠',
    mainStat: 'health',
    bonusStats: ['happiness', 'hunger']
  }
}
