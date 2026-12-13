/**
 * 筛选纯函数 —— 等价移植自旧项目 data/filter.js getFilteredList。
 * 纯函数：接收 selected/excluded/locked/numList，返回过滤后的号码数组。
 * 逻辑逐行等价：排除号码 → 排除锁定标签对应号码 → 各选中维度取交集。
 */

/**
 * @param {Object|null} selected - 各分组选中值 { zodiac:[...], color:[...], ... }
 * @param {Array<number>|null} excluded - 排除的号码
 * @param {Object|null} locked - 锁定的标签条件
 * @param {Array} numList - 号码属性列表
 * @returns {Array} 筛选后的号码项列表
 */
export function getFilteredList(selected, excluded, locked, numList) {
  if (!Array.isArray(numList)) return []
  const sel = selected && typeof selected === 'object' ? selected : {}
  const exc = Array.isArray(excluded) ? excluded : []
  const lck = locked && typeof locked === 'object' ? locked : {}

  return numList.filter((item) => {
    // 排除号码
    if (exc.includes(item.num)) return false
    // 锁定标签对应的号码也排除
    for (const group in lck) {
      if (lck[group].length && lck[group].includes(item[group])) return false
    }
    // 遍历所有筛选条件，取交集
    for (const group in sel) {
      if (sel[group].length && !sel[group].includes(item[group])) return false
    }
    return true
  })
}
