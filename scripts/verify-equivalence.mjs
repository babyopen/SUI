// 等价性验证脚本：对比「旧项目逻辑（内联参考，精确复制自旧源码）」与「新 React 数据层实现」
// 运行：node scripts/verify-equivalence.mjs
import { getNumAttrs as newGetNumAttrs, buildNumList, buildZodiacCycle } from '../src/data/numAttrs.js'
import { getFilteredList as newGetFilteredList } from '../src/data/filter.js'
import { COLOR_MAP, ELEMENT_MAP, JIAQIN } from '../src/data/config.js'

// ========== 旧参考实现（逐行复制自 data/data-query.js + core/utils.js + data/filter.js）==========
const ZODIAC_FALLBACK_OLD = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪']

function oldFormatNum(num) {
  const n = Number(num)
  if (!Number.isInteger(n) || n < 1 || n > 49) return '00'
  return String(n).padStart(2, '0')
}
function oldGetColorName(num) {
  const color = Object.keys(COLOR_MAP).find((c) => COLOR_MAP[c].includes(num))
  return color || '红'
}
function oldGetWuxing(num) {
  const element = Object.keys(ELEMENT_MAP).find((e) => ELEMENT_MAP[e].includes(num))
  return element || '金'
}
function oldGetZodiacByNum(num, zodiacCycle) {
  if (zodiacCycle && zodiacCycle.length === 12) return zodiacCycle[(num - 1) % 12]
  return ZODIAC_FALLBACK_OLD[(num - 1) % 12]
}
function oldGetNumAttrs(num, zodiacCycle) {
  num = Number(num)
  const s = oldFormatNum(num)
  const head = Math.floor(num / 10)
  const tail = num % 10
  const sum = head + tail
  const sumOdd = sum % 2 === 1 ? '合单' : '合双'
  const sumSize = sum >= 7 ? '合大' : '合小'
  const tailSize = tail >= 5 ? '尾大' : '尾小'
  const big = num >= 25 ? '大' : '小'
  const odd = num % 2 === 1 ? '单' : '双'
  const bs = big + odd
  const color = oldGetColorName(num)
  const element = oldGetWuxing(num)
  const zodiac = oldGetZodiacByNum(num, zodiacCycle)
  const type = JIAQIN.includes(zodiac) ? '家禽' : '野兽'
  return {
    num, s, color, element, zodiac, type, head, tail, sum,
    sumOdd, sumSize, tailSize, big, odd, bs, colorsx: color + odd,
  }
}
function oldGetFilteredList(selected, excluded, locked, numList) {
  const sel = selected || {}
  const exc = excluded || []
  const lck = locked || {}
  return numList.filter((item) => {
    if (exc.includes(item.num)) return false
    for (const group in lck) {
      if (lck[group].length && lck[group].includes(item[group])) return false
    }
    for (const group in sel) {
      if (sel[group].length && !sel[group].includes(item[group])) return false
    }
    return true
  })
}

// ========== 对比 ==========
let pass = true
const { zodiacCycle } = buildZodiacCycle()
const FIELD_ORDER = ['num', 's', 'color', 'element', 'zodiac', 'type', 'head', 'tail', 'sum',
  'sumOdd', 'sumSize', 'tailSize', 'big', 'odd', 'bs', 'colorsx']

console.log(`生肖循环: ${zodiacCycle.join(' ')}`)

// 1. getNumAttrs: 1-49 逐字段对比
let attrMismatch = 0
for (let num = 1; num <= 49; num++) {
  const a = oldGetNumAttrs(num, zodiacCycle)
  const b = newGetNumAttrs(num, zodiacCycle)
  for (const f of FIELD_ORDER) {
    if (a[f] !== b[f]) {
      console.error(`[MISMATCH] num=${num} field=${f}: old=${JSON.stringify(a[f])} new=${JSON.stringify(b[f])}`)
      attrMismatch++
      pass = false
    }
  }
}
console.log(attrMismatch === 0 ? '[OK] getNumAttrs: 1-49 全部字段零差异' : `[FAIL] getNumAttrs: ${attrMismatch} 处差异`)

// 2. getFilteredList: 多组输入对比
const numList = buildNumList(zodiacCycle)
const cases = [
  { name: '空选', selected: null, excluded: null, locked: null },
  { name: '单维度-生肖马', selected: { zodiac: ['马'] }, excluded: [], locked: {} },
  { name: '多维度交集+排除', selected: { color: ['红'], zodiac: ['马'] }, excluded: [1, 5], locked: {} },
  { name: '数值分组+锁定', selected: { head: [1], tail: [2] }, excluded: [], locked: { bs: ['大单'] } },
  { name: '五行+合单+波色单双+排除+锁定', selected: { element: ['金'], sumOdd: ['合单'], colorsx: ['红单'] }, excluded: [25, 26, 27], locked: { big: ['大'] } },
  { name: '属性+大小+尾大小', selected: { type: ['家禽'], bs: ['小双'], tailSize: ['尾大'] }, excluded: [], locked: {} },
  { name: '全选模拟', selected: { zodiac: ['鼠','牛','虎','兔','龙','蛇','马','羊','猴','鸡','狗','猪'], color: ['红','蓝','绿'] }, excluded: [], locked: {} },
]
for (const c of cases) {
  const a = oldGetFilteredList(c.selected, c.excluded, c.locked, numList).map((x) => x.num)
  const b = newGetFilteredList(c.selected, c.excluded, c.locked, numList).map((x) => x.num)
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    console.error(`[MISMATCH] case「${c.name}」: old=${JSON.stringify(a)} new=${JSON.stringify(b)}`)
    pass = false
  } else {
    console.log(`[OK] case「${c.name}」: ${a.length} items 完全一致`)
  }
}

if (pass) {
  console.log('\n✅ 全部通过，零差异')
  process.exit(0)
} else {
  console.log('\n❌ 存在差异')
  process.exit(1)
}
