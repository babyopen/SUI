// 扩展 store 行为自检：方案 CRUD、批量选择、排除撤销/锁定守卫。
// 运行：node scripts/verify-store-extra.mjs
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
const st = () => useFilterStore.getState()
let pass = true
const check = (name, cond) => {
  console.log(`${cond ? '[OK]' : '[FAIL]'} ${name}`)
  if (!cond) pass = false
}

st().clearAll()
st().clearAllSavedFilters()

// ===== 方案 =====
st().toggleTag('zodiac', '马')
st().toggleTag('zodiac', '虎')
st().saveFilter('测试A')
check('saveFilter 新方案在最前', st().savedFilters[0].name === '测试A')
check('saveFilter 快照 selected', st().savedFilters[0].selected.zodiac.length === 2)

st().clearAll()
check('清除后无选中', st().selected.zodiac.length === 0)
st().loadFilter(0)
check('loadFilter 恢复选中', JSON.stringify(st().selected.zodiac.sort()) === JSON.stringify(['虎', '马']))

st().saveFilter('测试A')
check('同名自动去重为 测试A (2)', st().savedFilters[0].name === '测试A (2)')

st().renameFilter(0, '改名B')
check('renameFilter 生效', st().savedFilters[0].name === '改名B')

st().saveFilter('C')
st().topFilter(1)
check('topFilter 置顶', st().savedFilters[0].name === '改名B')
st().toggleLockFilter(0)
check('toggleLockFilter 锁定方案', st().savedFilters[0].lockedScheme === true)
const delLocked = st().deleteFilter(0)
check('锁定方案禁止删除', delLocked.ok === false && delLocked.reason === 'locked' && st().savedFilters.length === 3)
const clearLocked = st().clearAllSavedFilters()
check('清空时保留锁定方案', clearLocked.ok === true && st().savedFilters.length === 1 && st().savedFilters[0].lockedScheme)
st().toggleLockFilter(0)
st().deleteFilter(0)
check('解锁后可删除', !st().savedFilters.some((f) => f.name === '改名B'))

// 生肖方案
st().clearAll()
st().toggleTag('zodiac', '牛')
const zres = st().saveZodiacFilter('生肖测试')
check('saveZodiacFilter 成功', zres.ok === true && st().savedFilters[0].scope === 'zodiac')
st().clearAll()
st().toggleTag('color', '红')
st().toggleTagLock('zodiac', '马')
st().loadFilter(0)
check('生肖方案完整替换 zodiac：清除方案中不存在的锁定马',
  !(st().locked.zodiac || []).includes('马'))
check('生肖方案仅合并 zodiac，保留其他维度', st().selected.zodiac.includes('牛') && st().selected.color.includes('红'))

// 生肖方案 markCount 重建
st().clearAll()
st().toggleTag('zodiac', '鼠')
st().markGroup('zodiac')
st().saveZodiacFilter('带标记生肖')
const zodiacIdx = st().savedFilters.findIndex((f) => f.name === '带标记生肖')
useFilterStore.setState({
  marked: { zodiac: { 马: [0, 1, 2, 3, 4, 5, 6, 7] } },
  markCount: { zodiac: 8 },
})
st().loadFilter(zodiacIdx)
check('生肖方案加载后 marked 被替换且 markCount 按槽位重建为 1',
  st().markCount.zodiac === 1 && !st().marked.zodiac?.['马'] && !!st().marked.zodiac?.['鼠'])

// 普通方案缺 markCount 时从 marked 重建
st().savedFilters.push({
  name: '旧格式方案',
  selected: { zodiac: ['龙'] },
  excluded: [],
  locked: {},
  marked: { zodiac: { 龙: [0, 1, 2] } },
})
st().loadFilter(st().savedFilters.length - 1)
check('旧格式方案 markCount 重建为 3', st().markCount.zodiac === 3)

// ===== 批量：覆盖而非追加 =====
st().clearAll()
st().batchSelect(['zodiac'], ['马', '牛', '虎'], { zodiac: ['马', '蛇', '龙', '兔', '虎', '牛', '鼠', '猪', '狗', '鸡', '猴', '羊'] })
check('batchSelect 匹配 3 个', st().selected.zodiac.length === 3)
st().batchSelect(['zodiac'], ['龙'], { zodiac: ['马', '蛇', '龙', '兔', '虎', '牛', '鼠', '猪', '狗', '鸡', '猴', '羊'] })
check('batchSelect 覆盖为新结果', JSON.stringify(st().selected.zodiac) === JSON.stringify(['龙']))

// ===== 排除：历史 / 锁定 / 撤销 =====
st().clearAll()
st().toggleExcluded(5)
check('排除 5', st().excluded.includes(5) && st().excludeHistory.length === 1)
st().undoExclude()
check('撤销排除 5', !st().excluded.includes(5) && st().excludeHistory.length === 0)
st().addExcludedBatch([1, 2, 2, 3])
check('批量排除去重新增 3 个', st().excluded.length === 3)
st().setLockExclude(true)
check('锁定后 toggleExcluded 被阻止', st().toggleExcluded(9) === false && !st().excluded.includes(9))
check('锁定后 clearExcluded 被阻止', st().clearExcluded() === false && st().excluded.length === 3)
check('锁定后 invertExclude 被阻止', st().invertExclude() === false && st().excluded.length === 3)
st().setLockExclude(false)
st().undoExclude()
check('解锁后撤销最后一次批量记录', st().excluded.length === 2)
st().clearAll()
check('clearAll 不受 lockExclude 影响且清历史', st().excluded.length === 0 && st().excludeHistory.length === 0 && st().lockExclude === false)

console.log(pass ? '\n✅ 扩展 Store 行为全部通过' : '\n❌ 存在失败项')
process.exit(pass ? 0 : 1)
