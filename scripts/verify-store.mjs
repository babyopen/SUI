// Store 行为自检（临时）：验证 Zustand store actions 与旧 StateManager 行为等价
// 运行：node scripts/verify-store.mjs
globalThis.localStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  key: () => null,
  clear: () => {},
  length: 0,
}
globalThis.window = globalThis

const { useFilterStore } = await import('../src/store/useFilterStore.js')
const { getFilteredList } = await import('../src/data/filter.js')

let pass = true
const check = (name, cond) => {
  console.log(`${cond ? '[OK]' : '[FAIL]'} ${name}`)
  if (!cond) pass = false
}

const st = () => useFilterStore.getState()

// 初始
check('初始 selected 全空', Object.values(st().selected).every((v) => v.length === 0))
check('初始 numList 49 项', st().numList.length === 49)

// toggleTag
st().toggleTag('zodiac', '马')
check('toggleTag 选中马', JSON.stringify(st().selected.zodiac) === JSON.stringify(['马']))
st().toggleTag('zodiac', '马')
check('toggleTag 取消马', st().selected.zodiac.length === 0)

// 锁定后不可选中
st().toggleTag('color', '红')
st().lockGroup('color')
check('lockGroup 后 color 锁定红', JSON.stringify(st().locked.color) === JSON.stringify(['红']))
check('lockGroup 后 selected 清空', st().selected.color.length === 0)
st().toggleTag('color', '红')
check('锁定值不可再选中', st().selected.color.length === 0)
check('锁定红后结果排除红波', getFilteredList(st().selected, st().excluded, st().locked, st().numList).every((i) => i.color !== '红'))

// 解锁
st().lockGroup('color')
check('再次 lockGroup 解锁', !st().locked.color)

// 标记
st().toggleTag('element', '金')
st().toggleTag('element', '木')
st().markGroup('element')
check('markGroup 后选中清空', st().selected.element.length === 0)
check('markGroup 标记金/木', st().marked.element['金']?.length === 1 && st().marked.element['木']?.length === 1)
check('markGroup count=1', st().markCount.element === 1)

// 全选
st().selectAll()
check('selectAll 生肖全选', st().selected.zodiac.length === 12)
check('selectAll 波色全选', st().selected.color.length === 3)
check('selectAll 结果=49(无排除锁定)', getFilteredList(st().selected, st().excluded, st().locked, st().numList).length === 49)

// 排除
st().clearAll()
st().toggleExcluded(5)
check('toggleExcluded 排除5', st().excluded.includes(5))
check('排除5后结果不含5', !getFilteredList(st().selected, st().excluded, st().locked, st().numList).some((i) => i.num === 5))

// 一键清除
st().clearAll()
check('clearAll 后 selected 全空', Object.values(st().selected).every((v) => v.length === 0))
check('clearAll 后 excluded 清空', st().excluded.length === 0)
check('clearAll 后结果=49', getFilteredList(st().selected, st().excluded, st().locked, st().numList).length === 49)

// 数值分组类型保持（head 是数字）
st().clearAll()
st().toggleTag('head', 1)
check('head 选中值为数字 1', st().selected.head[0] === 1 && typeof st().selected.head[0] === 'number')

console.log(pass ? '\n✅ Store 行为自检全部通过' : '\n❌ Store 行为自检存在失败')
process.exit(pass ? 0 : 1)
