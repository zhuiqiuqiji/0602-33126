export const DECORATION_TYPES = {
  HAT: 'hat',
  GLASSES: 'glasses',
  OUTFIT: 'outfit'
}

export const BACKGROUNDS = {
  default: {
    id: 'default',
    name: '温馨小屋',
    price: 0,
    gradient: 'linear-gradient(180deg, #e8f4fd 0%, #d0e8f7 100%)',
    borderColor: '#5a8fc7'
  },
  forest: {
    id: 'forest',
    name: '神秘森林',
    price: 100,
    gradient: 'linear-gradient(180deg, #c8e6c9 0%, #a5d6a7 100%)',
    borderColor: '#388e3c'
  },
  space: {
    id: 'space',
    name: '浩瀚太空',
    price: 300,
    gradient: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    borderColor: '#533483'
  },
  beach: {
    id: 'beach',
    name: '阳光海滩',
    price: 150,
    gradient: 'linear-gradient(180deg, #87ceeb 0%, #ffd89b 50%, #ffeaa7 100%)',
    borderColor: '#3498db'
  },
  castle: {
    id: 'castle',
    name: '魔法城堡',
    price: 500,
    gradient: 'linear-gradient(180deg, #f8b500 0%, #ff6b6b 50%, #a855f7 100%)',
    borderColor: '#7c3aed'
  },
  cherry: {
    id: 'cherry',
    name: '樱花树下',
    price: 200,
    gradient: 'linear-gradient(180deg, #ffe4ec 0%, #ffb6c1 50%, #d4a5a5 100%)',
    borderColor: '#c2185b'
  }
}

export const DECORATIONS = {
  hat: [
    { id: 'none', name: '无', price: 0, icon: '' },
    { id: 'bow', name: '蝴蝶结', price: 50, icon: '🎀', style: { top: '-15px', left: '50%', transform: 'translateX(-50%)' } },
    { id: 'crown', name: '皇冠', price: 200, icon: '👑', style: { top: '-20px', left: '50%', transform: 'translateX(-50%) scale(1.2)' } },
    { id: 'cap', name: '棒球帽', price: 80, icon: '🧢', style: { top: '-18px', left: '50%', transform: 'translateX(-50%)' } },
    { id: 'party', name: '派对帽', price: 60, icon: '🎉', style: { top: '-25px', left: '50%', transform: 'translateX(-50%) rotate(-10deg)' } },
    { id: 'witch', name: '巫师帽', price: 150, icon: '🧙', style: { top: '-30px', left: '50%', transform: 'translateX(-50%)' } },
    { id: 'flower', name: '花环', price: 100, icon: '🌸', style: { top: '-15px', left: '50%', transform: 'translateX(-50%)' } }
  ],
  glasses: [
    { id: 'none', name: '无', price: 0, icon: '' },
    { id: 'sunglasses', name: '墨镜', price: 80, icon: '🕶️', style: { top: '28px', left: '50%', transform: 'translateX(-50%)' } },
    { id: 'round', name: '圆框眼镜', price: 60, icon: '👓', style: { top: '30px', left: '50%', transform: 'translateX(-50%)' } },
    { id: 'star', name: '星星眼镜', price: 120, icon: '⭐', style: { top: '28px', left: '50%', transform: 'translateX(-50%)' } },
    { id: 'heart', name: '爱心眼镜', price: 100, icon: '💕', style: { top: '28px', left: '50%', transform: 'translateX(-50%)' } }
  ],
  outfit: [
    { id: 'none', name: '无', price: 0, icon: '' },
    { id: 'sweater', name: '毛衣', price: 100, icon: '🧥', style: { top: '90px', left: '50%', transform: 'translateX(-50%)' } },
    { id: 'cape', name: '披风', price: 150, icon: '🦸', style: { top: '85px', left: '50%', transform: 'translateX(-50%)' } },
    { id: 'tuxedo', name: '礼服', price: 250, icon: '🤵', style: { top: '90px', left: '50%', transform: 'translateX(-50%)' } },
    { id: 'armor', name: '机甲', price: 400, icon: '🤖', style: { top: '88px', left: '50%', transform: 'translateX(-50%)' } },
    { id: 'kimono', name: '和服', price: 200, icon: '👘', style: { top: '90px', left: '50%', transform: 'translateX(-50%)' } }
  ]
}
