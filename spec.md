# 电子宠物养成游戏 - 功能迭代规格

## 项目概述
在原有电子宠物游戏基础上，扩展7大核心功能模块。

---

## 功能模块 1: 宠物种类系统 (10+种)

### 宠物列表
| ID | 名称 | 类型 | 基础属性 | 特色 |
|----|------|------|---------|------|
| 0 | 橘猫 | cat | 饥饿+5%，心情+5% | 慵懒，喜欢睡觉 |
| 1 | 柴犬 | dog | 健康+5%，心情+5% | 活泼，喜欢玩耍 |
| 2 | 垂耳兔 | rabbit | 清洁+5%，饥饿+5% | 爱干净，胆小 |
| 3 | 小恐龙 | dinosaur | 健康+10%，饥饿-5% | 食量大，强壮 |
| 4 | 独角兽 | unicorn | 全属性+3% | 稀有，魔法属性 |
| 5 | 外星喵 | alien | 心情+10%，清洁-5% | 奇怪的习惯 |
| 6 | 小企鹅 | penguin | 清洁+10%，心情-5% | 爱干净，怕冷 |
| 7 | 小狐狸 | fox | 饥饿+5%，健康+5% | 聪明，狡黠 |
| 8 | 小熊猫 | panda | 心情+10%，健康-5% | 懒洋洋，可爱 |
| 9 | 小龙猫 | chinchilla | 清洁+5%，健康+5% | 毛茸茸，爱干净 |
| 10 | 小凤凰 | phoenix | 全属性+5% | 传说级，浴火重生 |

### 新增文件
- `src/data/petTypes.js` - 宠物类型定义
- `src/components/PetSelector.vue` - 宠物选择界面
- `src/components/pets/` - 每种宠物独立样式组件

---

## 功能模块 2: 宠物AI系统

### 核心特性
1. **随机行为**：宠物会自主进行随机动作（睡觉、玩耍、打扮、发呆）
2. **表情变化**：根据状态和行为显示不同表情
3. **记忆系统**：记录玩家互动偏好，对喜欢的互动有额外加成
4. **性格系统**：每种宠物有独特性格，影响行为概率

### AI状态机
- `idle` - 空闲
- `sleeping` - 睡觉
- `playing` - 自己玩耍
- `eating` - 吃东西（如果有食物）
- `cleaning` - 自己清洁
- `happy` - 开心蹦跳
- `sad` - 难过低头

### 新增文件
- `src/composables/usePetAI.js` - AI逻辑核心
- `src/data/petPersonalities.js` - 性格数据

---

## 功能模块 3: 小游戏系统

### 游戏1: 接球游戏
- 玩法：点击屏幕接球，宠物会一起玩
- 奖励：心情 +15，默契值 +1
- 时长：30秒

### 游戏2: 赛跑游戏
- 玩法：快速点击按钮让宠物加速
- 奖励：心情 +20，健康 +5
- 时长：20秒

### 新增文件
- `src/components/minigames/BallGame.vue`
- `src/components/minigames/RaceGame.vue`
- `src/components/GameHub.vue` - 游戏入口

---

## 功能模块 4: 装饰系统

### 装饰分类
1. **头饰**：帽子、蝴蝶结、皇冠等
2. **眼镜**：墨镜、近视镜、魔法眼镜
3. **服饰**：毛衣、披风、机甲
4. **背景**：森林、太空、海滩、城堡

### 货币系统
- 每次互动获得金币
- 金币可购买装饰
- 装饰穿戴显示在宠物身上

### 新增文件
- `src/data/decorations.js` - 装饰数据
- `src/components/DecorationShop.vue` - 装饰商店
- `src/components/PetDecorator.vue` - 装饰预览

---

## 功能模块 5: 社交系统

### 功能点
1. **宠物约会**：随机匹配NPC宠物约会，成功后获得奖励
2. **好友互动**：拜访好友宠物，一起玩耍
3. **宠物比赛**：属性比拼，赢得奖杯
4. **好友列表**：管理好友

### 新增文件
- `src/components/social/SocialHub.vue`
- `src/components/social/PetDate.vue`
- `src/components/social/PetContest.vue`
- `src/data/npcPets.js` - NPC宠物数据

---

## 功能模块 6: 云存储系统

### 特性
1. **自动存档**：每30秒自动保存到 localStorage
2. **多存档位**：3个存档槽位
3. **导出/导入**：存档可导出为JSON文件
4. **云同步**：模拟云存储（实际使用localStorage + 导出功能）

### 新增文件
- `src/composables/useSaveSystem.js` - 存档系统
- `src/components/SaveManager.vue` - 存档管理界面

---

## 功能模块 7: 代际传承系统

### 特性
1. **老年纪念**：老年宠物可以留下遗产
2. **后代继承**：新宠物可继承老宠物部分属性（20%）
3. **族谱系统**：记录宠物家族树
4. **纪念堂**：展示历代宠物

### 新增文件
- `src/components/legacy/LegacySystem.vue`
- `src/components/legacy/FamilyTree.vue`
- `src/components/legacy/MemorialHall.vue`

---

## 架构调整

### 核心状态管理扩展
- `state.petType` - 宠物类型
- `state.coins` - 金币
- `state.inventory` - 已购装饰
- `state.equipped` - 穿戴中的装饰
- `state.background` - 当前背景
- `state.memory` - AI记忆
- `state.personality` - 性格
- `state.coins` - 金币
- `state.affinity` - 与主人亲密度
- `state.lineage` - 族谱信息
