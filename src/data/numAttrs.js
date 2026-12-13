/**
 * 号码属性数据层 —— 等价移植自旧项目 data/data-query.js + core/utils.js 的纯函数部分。
 * 纯函数、无 DOM、无全局状态依赖：生肖来源通过参数 zodiacCycle 注入（与旧
 * DataQuery._getZodiacByNum 行为一致），便于单元测试与等价对比。
 */
import {
  JIAQIN,
  COLOR_MAP,
  ELEMENT_MAP,
  ZODIAC_BASE,
  EARTHLY_BRANCHES,
  SPRING_FESTIVAL,
} from './config.js'

// 默认 fallback 生肖顺序（与旧 data-query.js _getZodiacByNum 的 fallback 完全一致）
const ZODIAC_FALLBACK = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪']
// catch 分支降级顺序（与旧 render.buildZodiacCycle catch 分支一致）
const ZODIAC_CATCH_FALLBACK = ['马', '蛇', '龙', '兔', '虎', '牛', '鼠', '猪', '狗', '鸡', '猴', '羊']

/** 号码格式化：1 → '01'，等价旧 Utils.formatNum */
export function formatNum(num) {
  const n = Number(num)
  if (!Number.isInteger(n) || n < 1 || n > 49) return '00'
  return String(n).padStart(2, '0')
}

// 号码 → 颜色名 Map（等价旧项目启动期加速路径 _buildNumToColorMap）
const numToColor = new Map()
Object.keys(COLOR_MAP).forEach((name) => {
  COLOR_MAP[name].forEach((n) => numToColor.set(n, name))
})
/** 等价旧 Utils.getColorName，默认 '红' */
export function getColorName(num) {
  return numToColor.get(Number(num)) || '红'
}

// 号码 → 五行 Map（等价旧 _buildNumToElementMap）
const numToElement = new Map()
Object.keys(ELEMENT_MAP).forEach((name) => {
  ELEMENT_MAP[name].forEach((n) => numToElement.set(n, name))
})
/** 等价旧 Utils.getWuxing，默认 '金' */
export function getWuxing(num) {
  return numToElement.get(Number(num)) || '金'
}

/**
 * 号码 → 生肖，等价旧 DataQuery._getZodiacByNum。
 * @param {number} num
 * @param {string[]|undefined} zodiacCycle 长度 12 的生肖循环；缺省走 fallback
 */
export function getZodiacByNum(num, zodiacCycle) {
  const n = Number(num)
  if (Array.isArray(zodiacCycle) && zodiacCycle.length === 12) {
    return zodiacCycle[(n - 1) % 12]
  }
  return ZODIAC_FALLBACK[(n - 1) % 12]
}

/**
 * 生成生肖循环，等价旧 render.buildZodiacCycle（纯函数，不写全局状态）。
 * @param {Date} [now] 用于测试注入
 * @returns {{ currentZodiac: string, zodiacCycle: string[] }}
 */
export function buildZodiacCycle(now = new Date()) {
  try {
    const year = now.getFullYear()
    const spring = SPRING_FESTIVAL[year]
    if (!spring) {
      return { currentZodiac: '马', zodiacCycle: [...ZODIAC_CATCH_FALLBACK] }
    }
    const thisYearSpring = new Date(spring)
    const zodiacYear = now < thisYearSpring ? year - 1 : year
    const branchIndex = ((zodiacYear - 4) % 12 + 12) % 12
    const currentBranch = EARTHLY_BRANCHES[branchIndex]
    const currentZodiac = ZODIAC_BASE[currentBranch]
    const currentIndex = EARTHLY_BRANCHES.indexOf(currentBranch)
    const cycleBranches = []
    for (let i = 0; i < 12; i++) {
      const index = (currentIndex - i + 12) % 12
      cycleBranches.push(EARTHLY_BRANCHES[index])
    }
    const zodiacCycle = cycleBranches.map((branch) => ZODIAC_BASE[branch])
    return { currentZodiac, zodiacCycle }
  } catch (e) {
    return { currentZodiac: '马', zodiacCycle: [...ZODIAC_CATCH_FALLBACK] }
  }
}

/**
 * 获取单个号码的所有属性，等价旧 DataQuery.getNumAttrs。
 * 字段：num/s/color/element/zodiac/type/head/tail/sum/sumOdd/sumSize/tailSize/big/odd/bs/colorsx
 */
export function getNumAttrs(num, zodiacCycle) {
  const n = Number(num)
  const s = formatNum(n)
  const head = Math.floor(n / 10)
  const tail = n % 10
  const sum = head + tail
  const sumOdd = sum % 2 === 1 ? '合单' : '合双'
  const sumSize = sum >= 7 ? '合大' : '合小'
  const tailSize = tail >= 5 ? '尾大' : '尾小'
  const big = n >= 25 ? '大' : '小'
  const odd = n % 2 === 1 ? '单' : '双'
  const bs = big + odd
  const color = getColorName(n)
  const element = getWuxing(n)
  const zodiac = getZodiacByNum(n, zodiacCycle)
  const type = JIAQIN.includes(zodiac) ? '家禽' : '野兽'
  return {
    num: n,
    s,
    color,
    element,
    zodiac,
    type,
    head,
    tail,
    sum,
    sumOdd,
    sumSize,
    tailSize,
    big,
    odd,
    bs,
    colorsx: color + odd,
  }
}

/** 构建 1-49 号码完整属性列表，等价旧 Render.buildNumList */
export function buildNumList(zodiacCycle) {
  const list = []
  for (let num = 1; num <= 49; num++) {
    list.push(getNumAttrs(num, zodiacCycle))
  }
  return list
}

/** 标签值类型转换（数字分组转 Number），等价旧 Utils.formatTagValue */
export function formatTagValue(value, group, numberGroups) {
  const groups = numberGroups || ['head', 'tail', 'sum', 'num']
  return groups.includes(group) ? Number(value) : value
}
