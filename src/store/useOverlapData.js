import { useMemo } from 'react'
import { useFilterStore } from './useFilterStore'
import { getFilteredList } from '../data/filter'

/**
 * 重叠号码派生数据（等价旧 Business.calcOverlapNumbers）。
 * 每个方案独立计算筛选结果，按号码累计出现次数；仅 count > 1 视为重叠。
 */
export function useOverlapData() {
  const savedFilters = useFilterStore((s) => s.savedFilters)
  const numList = useFilterStore((s) => s.numList)

  return useMemo(() => {
    if (!savedFilters.length) return { overlapNums: [], totalSchemes: 0 }
    const map = {}
    savedFilters.forEach((scheme) => {
      const list = getFilteredList(
        scheme.selected || {},
        scheme.excluded || [],
        scheme.locked || {},
        numList,
      )
      list.forEach((item) => {
        if (!map[item.num]) {
          map[item.num] = { ...item, count: 0, schemes: [] }
        }
        map[item.num].count += 1
        map[item.num].schemes.push(scheme.name)
      })
    })
    const overlapNums = Object.values(map)
      .filter((i) => i.count > 1)
      .sort((a, b) => b.count - a.count)
    return { overlapNums, totalSchemes: savedFilters.length }
  }, [savedFilters, numList])
}
