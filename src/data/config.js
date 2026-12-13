/**
 * 配置常量层 —— 等价移植自旧项目 core/config.js
 * 数据值保持字节级一致（不作"优化"改写），确保迁移后行为等价。
 * 纯常量、无函数、无 DOM 依赖，可被数据层 / store / 组件安全引用。
 */

// ========== 版本 ==========
export const VERSION = '2.7.1'
export const DATA_VERSION = 1

// ========== 生肖基础 ==========
export const ZODIAC_ALL = Object.freeze([
  '鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪',
])

export const ZODIAC_EMOJI = Object.freeze({
  鼠: '🐭', 牛: '🐂', 虎: '🐯', 兔: '🐰',
  龙: '🐉', 蛇: '🐍', 马: '🐴', 羊: '🐑',
  猴: '🐵', 鸡: '🐔', 狗: '🐶', 猪: '🐷',
})

// 地支 → 生肖（与旧 config.js 一致）
export const ZODIAC_BASE = Object.freeze({
  子: '鼠', 丑: '牛', 寅: '虎', 卯: '兔', 辰: '龙', 巳: '蛇',
  午: '马', 未: '羊', 申: '猴', 酉: '鸡', 戌: '狗', 亥: '猪',
})
export const EARTHLY_BRANCHES = Object.freeze(['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'])
export const SPRING_FESTIVAL = Object.freeze({
  2025: '2025-01-29', 2026: '2026-02-17', 2027: '2027-02-06',
  2028: '2028-01-26', 2029: '2029-02-13', 2030: '2030-02-03',
})
// 数值型分组（formatTagValue 用 Number 转换）—— 与旧 CONFIG.NUMBER_GROUPS 一致
export const NUMBER_GROUPS = Object.freeze(['head', 'tail', 'sum', 'num'])

// 号码 → 生肖映射源数据（1-49，每年春节后需更新）—— 与旧 config.js 完全一致
export const NUM_TO_ZODIAC = Object.freeze({
  1: '马', 2: '蛇', 3: '龙', 4: '兔', 5: '虎', 6: '牛', 7: '鼠', 8: '猪', 9: '狗', 10: '鸡', 11: '猴', 12: '羊',
  13: '马', 14: '蛇', 15: '龙', 16: '兔', 17: '虎', 18: '牛', 19: '鼠', 20: '猪', 21: '狗', 22: '鸡', 23: '猴', 24: '羊',
  25: '马', 26: '蛇', 27: '龙', 28: '兔', 29: '虎', 30: '牛', 31: '鼠', 32: '猪', 33: '狗', 34: '鸡', 35: '猴', 36: '羊',
  37: '马', 38: '蛇', 39: '龙', 40: '兔', 41: '虎', 42: '牛', 43: '鼠', 44: '猪', 45: '狗', 46: '鸡', 47: '猴', 48: '羊', 49: '马',
})

// 生肖 → 号码（从 NUM_TO_ZODIAC 反向构建，逻辑与旧 config.js 一致）
function buildZodiacToNum() {
  const map = {}
  ZODIAC_ALL.forEach((z) => { map[z] = [] })
  for (let i = 1; i <= 49; i++) {
    const z = NUM_TO_ZODIAC[i]
    if (z && map[z]) map[z].push(i)
  }
  Object.keys(map).forEach((z) => { map[z] = Object.freeze(map[z]) })
  return Object.freeze(map)
}
export const ZODIAC_TO_NUM = buildZodiacToNum()

// ========== 分类 ==========
export const JIAQIN = Object.freeze(['马', '牛', '羊', '鸡', '狗', '猪'])
export const YESHOU = Object.freeze(['鼠', '虎', '兔', '龙', '蛇', '猴'])

// ========== 号码属性映射 ==========
export const COLOR_MAP = Object.freeze({
  红: [1, 2, 7, 8, 12, 13, 18, 19, 23, 24, 29, 30, 34, 35, 40, 45, 46],
  蓝: [3, 4, 9, 10, 14, 15, 20, 25, 26, 31, 36, 37, 41, 42, 47, 48],
  绿: [5, 6, 11, 16, 17, 21, 22, 27, 28, 32, 33, 38, 39, 43, 44, 49],
})

export const COLOR_NAME_TO_EN = Object.freeze({ 红: 'red', 蓝: 'blue', 绿: 'green' })

export const ELEMENT_MAP = Object.freeze({
  金: [4, 5, 12, 13, 26, 27, 34, 35, 42, 43],
  木: [8, 9, 16, 17, 24, 25, 38, 39, 46, 47],
  水: [1, 14, 15, 22, 23, 30, 31, 44, 45],
  火: [2, 3, 10, 11, 18, 19, 32, 33, 40, 41, 48, 49],
  土: [6, 7, 20, 21, 28, 29, 36, 37],
})

export const BIG_RANGE = Object.freeze([25, 49])
export const SMALL_RANGE = Object.freeze([1, 24])

// 头映射（0-4 头）、尾映射（0-9 尾）—— 运行时构建，与旧逻辑一致
export const HEAD_MAP = Object.freeze(
  Array.from({ length: 49 }, (_, i) => i + 1).reduce((m, n) => {
    m[n] = Math.floor(n / 10)
    return m
  }, {}),
)
export const TAIL_MAP = Object.freeze(
  Array.from({ length: 49 }, (_, i) => i + 1).reduce((m, n) => {
    m[n] = n % 10
    return m
  }, {}),
)

// ========== 各筛选维度的标签值全集（供全选/反选使用） ==========
export const HEAD_VALUES = Object.freeze([0, 1, 2, 3, 4])
export const TAIL_VALUES = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
export const SUM_VALUES = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13])
export const BS_VALUES = Object.freeze(['大单', '小单', '大双', '小双'])
export const SUM_ODD_VALUES = Object.freeze(['合单', '合双'])
export const SUM_SIZE_VALUES = Object.freeze(['合大', '合小'])
export const TAIL_SIZE_VALUES = Object.freeze(['尾大', '尾小'])
export const COLOR_VALUES = Object.freeze(['红', '蓝', '绿'])
export const COLORSX_VALUES = Object.freeze(['红单', '红双', '蓝单', '蓝双', '绿单', '绿双'])
export const TYPE_VALUES = Object.freeze(['家禽', '野兽'])
export const ELEMENT_VALUES = Object.freeze(['金', '木', '水', '火', '土'])

// ========== 标记槽位（9 槽，固定颜色 + 位置）—— 等价移植自 core/state.js MARK_SLOTS ==========
export const MARK_SLOTS = Object.freeze([
  { color: '#FF3B30', left: '5px', top: '3px' },
  { color: '#FF9500', left: '5px', top: '50%', marginTop: '-2px' },
  { color: '#34C759', left: '5px', bottom: '3px' },
  { color: '#AF52DE', right: '5px', top: '3px' },
  { color: '#5AC8FA', right: '5px', top: '50%', marginTop: '-2px' },
  { color: '#7B2D8E', right: '5px', bottom: '3px' },
  { color: '#FF2D55', left: '50%', top: '3px', marginLeft: '-3px' },
  { color: '#FFCC00', left: '50%', top: '50%', marginLeft: '-3px', marginTop: '-3px' },
  { color: '#007AFF', left: '50%', bottom: '3px', marginLeft: '-3px' },
])

// ========== 其他常量 ==========
export const CLICK_DEBOUNCE_DELAY = 50
export const TOP_OFFSET = 240
export const PREVIEW_MAX_COUNT = 8
export const MAX_SAVE_COUNT = 30
