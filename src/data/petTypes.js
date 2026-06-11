export const PET_TYPES = {
  CAT: 'cat',
  DOG: 'dog',
  RABBIT: 'rabbit',
  DINOSAUR: 'dinosaur',
  UNICORN: 'unicorn',
  ALIEN: 'alien',
  PENGUIN: 'penguin',
  FOX: 'fox',
  PANDA: 'panda',
  CHINCHILLA: 'chinchilla',
  PHOENIX: 'phoenix'
}

export const PET_TYPE_DATA = {
  cat: {
    id: 'cat',
    name: '橘猫',
    emoji: '🐱',
    description: '慵懒的小橘猫，最爱睡觉和吃小鱼干',
    rarity: 'common',
    baseStats: {
      hunger: 5,
      happiness: 5,
      cleanliness: 0,
      health: 0
    },
    personality: {
      sleepiness: 0.7,
      playfulness: 0.3,
      independence: 0.8,
      affection: 0.4
    },
    colors: {
      primary: '#f5a623',
      secondary: '#ffcc80',
      accent: '#cc6633'
    }
  },
  dog: {
    id: 'dog',
    name: '柴犬',
    emoji: '🐕',
    description: '活泼的小柴犬，永远充满热情和活力',
    rarity: 'common',
    baseStats: {
      hunger: 0,
      happiness: 5,
      cleanliness: 0,
      health: 5
    },
    personality: {
      sleepiness: 0.3,
      playfulness: 0.9,
      independence: 0.2,
      affection: 0.9
    },
    colors: {
      primary: '#d4a574',
      secondary: '#f5deb3',
      accent: '#8b6914'
    }
  },
  rabbit: {
    id: 'rabbit',
    name: '垂耳兔',
    emoji: '🐰',
    description: '软萌的垂耳兔，爱干净，胆子有点小',
    rarity: 'common',
    baseStats: {
      hunger: 5,
      happiness: 0,
      cleanliness: 5,
      health: 0
    },
    personality: {
      sleepiness: 0.5,
      playfulness: 0.5,
      independence: 0.5,
      affection: 0.7
    },
    colors: {
      primary: '#f5f5f5',
      secondary: '#ffe4e1',
      accent: '#ffb6c1'
    }
  },
  dinosaur: {
    id: 'dinosaur',
    name: '小恐龙',
    emoji: '🦖',
    description: '可爱的小恐龙，食量巨大但身体强壮',
    rarity: 'rare',
    baseStats: {
      hunger: -5,
      happiness: 0,
      cleanliness: 0,
      health: 10
    },
    personality: {
      sleepiness: 0.4,
      playfulness: 0.7,
      independence: 0.6,
      affection: 0.5
    },
    colors: {
      primary: '#66bb6a',
      secondary: '#a5d6a7',
      accent: '#388e3c'
    }
  },
  unicorn: {
    id: 'unicorn',
    name: '独角兽',
    emoji: '🦄',
    description: '神秘的独角兽，拥有魔法力量，全属性提升',
    rarity: 'epic',
    baseStats: {
      hunger: 3,
      happiness: 3,
      cleanliness: 3,
      health: 3
    },
    personality: {
      sleepiness: 0.3,
      playfulness: 0.6,
      independence: 0.7,
      affection: 0.8
    },
    colors: {
      primary: '#e91e63',
      secondary: '#f8bbd9',
      accent: '#9c27b0'
    }
  },
  alien: {
    id: 'alien',
    name: '外星喵',
    emoji: '👽',
    description: '来自外太空的神秘生物，有着奇怪的小习惯',
    rarity: 'epic',
    baseStats: {
      hunger: 0,
      happiness: 10,
      cleanliness: -5,
      health: 0
    },
    personality: {
      sleepiness: 0.2,
      playfulness: 0.8,
      independence: 0.9,
      affection: 0.3
    },
    colors: {
      primary: '#9c27b0',
      secondary: '#ce93d8',
      accent: '#4a148c'
    }
  },
  penguin: {
    id: 'penguin',
    name: '小企鹅',
    emoji: '🐧',
    description: '优雅的小企鹅，最爱干净，但是有点怕冷',
    rarity: 'rare',
    baseStats: {
      hunger: 0,
      happiness: -5,
      cleanliness: 10,
      health: 0
    },
    personality: {
      sleepiness: 0.5,
      playfulness: 0.4,
      independence: 0.5,
      affection: 0.6
    },
    colors: {
      primary: '#2c3e50',
      secondary: '#ecf0f1',
      accent: '#f39c12'
    }
  },
  fox: {
    id: 'fox',
    name: '小狐狸',
    emoji: '🦊',
    description: '聪明狡黠的小狐狸，总是带着一抹坏笑',
    rarity: 'rare',
    baseStats: {
      hunger: 5,
      happiness: 0,
      cleanliness: 0,
      health: 5
    },
    personality: {
      sleepiness: 0.3,
      playfulness: 0.8,
      independence: 0.7,
      affection: 0.5
    },
    colors: {
      primary: '#ff6b35',
      secondary: '#ffcc80',
      accent: '#cc5522'
    }
  },
  panda: {
    id: 'panda',
    name: '小熊猫',
    emoji: '🐼',
    description: '懒洋洋的小熊猫，每天只想躺着吃竹子',
    rarity: 'epic',
    baseStats: {
      hunger: 0,
      happiness: 10,
      cleanliness: 0,
      health: -5
    },
    personality: {
      sleepiness: 0.8,
      playfulness: 0.2,
      independence: 0.6,
      affection: 0.6
    },
    colors: {
      primary: '#ffffff',
      secondary: '#e0e0e0',
      accent: '#333333'
    }
  },
  chinchilla: {
    id: 'chinchilla',
    name: '小龙猫',
    emoji: '🐹',
    description: '毛茸茸的小龙猫，爱干净，乖巧又可爱',
    rarity: 'rare',
    baseStats: {
      hunger: 0,
      happiness: 0,
      cleanliness: 5,
      health: 5
    },
    personality: {
      sleepiness: 0.6,
      playfulness: 0.5,
      independence: 0.4,
      affection: 0.8
    },
    colors: {
      primary: '#b0bec5',
      secondary: '#cfd8dc',
      accent: '#78909c'
    }
  },
  phoenix: {
    id: 'phoenix',
    name: '小凤凰',
    emoji: '🔥',
    description: '传说中的小凤凰，浴火重生，全属性大幅提升',
    rarity: 'legendary',
    baseStats: {
      hunger: 5,
      happiness: 5,
      cleanliness: 5,
      health: 5
    },
    personality: {
      sleepiness: 0.2,
      playfulness: 0.7,
      independence: 0.8,
      affection: 0.6
    },
    colors: {
      primary: '#ff5722',
      secondary: '#ffcc80',
      accent: '#bf360c'
    }
  }
}

export const RARITY_COLORS = {
  common: '#9e9e9e',
  rare: '#2196f3',
  epic: '#9c27b0',
  legendary: '#ff9800'
}

export const RARITY_NAMES = {
  common: '普通',
  rare: '稀有',
  epic: '史诗',
  legendary: '传说'
}
