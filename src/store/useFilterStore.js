/**
 * 筛选状态 store —— 用 Zustand 等价移植旧项目 core/state.js 的筛选状态与 actions。
 * 状态变更驱动 React 重渲染（替代旧 StateManager + 事件总线 + Render.renderAll）。
 * 持久化：selected/excluded/lockExclude/marked/locked/markCount/savedFilters
 *         → localStorage（key 前缀 react_gemini_，与旧项目隔离）。
 * numList / zodiacCycle 不持久化，每次启动按当前日期重建（保证生肖跨年更新）。
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { buildZodiacCycle, buildNumList } from '../data/numAttrs.js'
import {
  ZODIAC_ALL, COLOR_VALUES, COLORSX_VALUES, TYPE_VALUES, ELEMENT_VALUES,
  HEAD_VALUES, TAIL_VALUES, SUM_VALUES, SUM_ODD_VALUES, SUM_SIZE_VALUES,
  TAIL_SIZE_VALUES, BS_VALUES, MARK_SLOTS,
} from '../data/config.js'

// 各分组的全部可选值（用于全选/反选，等价旧项目从 DOM 读取的标签全集）
const ALL_GROUP_VALUES = {
  zodiac: [...ZODIAC_ALL],
  color: [...COLOR_VALUES],
  colorsx: [...COLORSX_VALUES],
  type: [...TYPE_VALUES],
  element: [...ELEMENT_VALUES],
  head: [...HEAD_VALUES],
  tail: [...TAIL_VALUES],
  sum: [...SUM_VALUES],
  sumOdd: [...SUM_ODD_VALUES],
  sumSize: [...SUM_SIZE_VALUES],
  tailSize: [...TAIL_SIZE_VALUES],
  bs: [...BS_VALUES],
  num: Array.from({ length: 49 }, (_, i) => i + 1),
}

const createInitialSelected = () => ({
  zodiac: [], color: [], colorsx: [], type: [], element: [],
  head: [], tail: [], sum: [], sumOdd: [], sumSize: [], tailSize: [], bs: [], hot: [], num: [],
})

// 方案名去重，等价旧 Utils.ensureUniqueName
function ensureUniqueName(baseName, existingList, excludeIndex = -1) {
  const names = new Set(
    (existingList || []).filter((_, i) => i !== excludeIndex).map((s) => s.name),
  )
  if (!names.has(baseName)) return baseName
  let i = 2
  let candidate = `${baseName} (${i})`
  while (names.has(candidate)) {
    i += 1
    candidate = `${baseName} (${i})`
    if (i > 999) break
  }
  return candidate
}

// 默认方案名 "方案N" / "生肖方案N"，N = 现存最大编号 + 1，等价旧 Utils.nextDefaultName
export function nextDefaultName(existingList, prefix = '方案') {
  const re = new RegExp(`^${prefix}(\\d+)$`)
  let max = 0
  ;(existingList || []).forEach((s) => {
    const m = re.exec(s.name)
    if (m) {
      const n = parseInt(m[1], 10)
      if (n > max) max = n
    }
  })
  return `${prefix}${max + 1}`
}

const clone = (v) => JSON.parse(JSON.stringify(v))

// 启动期构建生肖循环与号码列表（等价旧 render.buildZodiacCycle + buildNumList）
const { zodiacCycle, currentZodiac } = buildZodiacCycle()
const initialNumList = buildNumList(zodiacCycle)

export const useFilterStore = create(
  persist(
    (set, get) => ({
      // ===== 状态 =====
      selected: createInitialSelected(),
      excluded: [],
      lockExclude: false,
      marked: {},
      locked: {},
      markCount: {},
      savedFilters: [],
      numList: initialNumList,
      currentZodiac,
      zodiacCycle,

      // ===== 标签选中 =====
      // 等价旧 StateManager.updateSelected：锁定值不可选中
      toggleTag: (group, value) => {
        const { selected, locked } = get()
        const lockedList = locked[group] || []
        if (lockedList.includes(value)) return
        const list = selected[group] || []
        const idx = list.indexOf(value)
        const newList = idx > -1 ? list.filter((v) => v !== value) : [...list, value]
        set({ selected: { ...selected, [group]: newList } })
      },

      // 等价旧 resetGroup / clearGroup：仅清空选中，保留标记
      clearGroup: (group) =>
        set((s) => ({ selected: { ...s.selected, [group]: [] } })),

      // 等价旧 selectGroup：全选非锁定项（allValues 由组件传入；缺省用内置全集）
      selectGroup: (group, allValues) => {
        const lockedSet = new Set(get().locked[group] || [])
        const src = allValues && allValues.length ? allValues : ALL_GROUP_VALUES[group] || []
        const values = src.filter((v) => !lockedSet.has(v))
        set((s) => ({ selected: { ...s.selected, [group]: values } }))
      },

      // 等价旧 invertGroup：反选非锁定项
      invertGroup: (group, allValues) => {
        const { selected, locked } = get()
        const lockedSet = new Set(locked[group] || [])
        const current = selected[group] || []
        const src = allValues && allValues.length ? allValues : ALL_GROUP_VALUES[group] || []
        const values = src.filter((v) => !lockedSet.has(v) && !current.includes(v))
        set((s) => ({ selected: { ...s.selected, [group]: values } }))
      },

      // ===== 标记 =====
      // 等价旧 markGroup：9 槽位固定颜色/位置，重复标记累加，达上限不再增加，同时清空选中
      markGroup: (group) => {
        const { selected, marked, markCount } = get()
        const sel = selected[group] || []
        if (!sel.length) return
        const count = markCount[group] || 0
        if (count >= MARK_SLOTS.length) return
        const slotIndex = count
        const newMarked = { ...marked }
        if (!newMarked[group]) newMarked[group] = {}
        sel.forEach((v) => {
          const key = String(v)
          if (!newMarked[group][key]) newMarked[group][key] = []
          newMarked[group][key].push(slotIndex)
        })
        set({
          selected: { ...selected, [group]: [] },
          marked: newMarked,
          markCount: { ...markCount, [group]: count + 1 },
        })
      },

      // 等价旧 clearGroupMarks：清除分组标记（支持逗号分隔多分组），保留选中
      clearGroupMarks: (group) =>
        set((s) => {
          const groups = String(group).split(',')
          const newMarked = { ...s.marked }
          const newMarkCount = { ...s.markCount }
          groups.forEach((g) => {
            delete newMarked[g]
            delete newMarkCount[g]
          })
          return { marked: newMarked, markCount: newMarkCount }
        }),

      // ===== 锁定 =====
      // 等价旧 lockGroup：选中→锁定(不参与筛选)；无选中但有锁定→解锁该分组
      lockGroup: (group) => {
        const { selected, locked } = get()
        const sel = selected[group] || []
        const curLocked = locked[group] || []
        if (sel.length > 0) {
          set({
            selected: { ...selected, [group]: [] },
            locked: { ...locked, [group]: [...curLocked, ...sel] },
          })
        } else if (curLocked.length > 0) {
          const newLocked = { ...locked }
          delete newLocked[group]
          set({ locked: newLocked })
        }
      },

      // 等价旧 toggleTagLock：切换单个标签锁定；若该值在选中里则同时移除
      toggleTagLock: (group, value) => {
        const { locked, selected } = get()
        const curLocked = [...(locked[group] || [])]
        const idx = curLocked.indexOf(value)
        if (idx > -1) {
          curLocked.splice(idx, 1)
          const newLocked = { ...locked }
          if (curLocked.length === 0) delete newLocked[group]
          else newLocked[group] = curLocked
          set({ locked: newLocked })
        } else {
          const newLocked = { ...locked, [group]: [...curLocked, value] }
          const selList = [...(selected[group] || [])]
          const sIdx = selList.indexOf(value)
          if (sIdx > -1) {
            selList.splice(sIdx, 1)
            set({ selected: { ...selected, [group]: selList }, locked: newLocked })
          } else {
            set({ locked: newLocked })
          }
        }
      },

      // ===== 号码排除（等价旧 business-exclude.js，含撤销历史） =====
      excludeHistory: [],

      toggleExcluded: (num) => {
        const s = get()
        if (s.lockExclude) return false
        const list = [...s.excluded]
        const history = [...s.excludeHistory]
        const idx = list.indexOf(num)
        if (idx > -1) {
          history.push([num, 'out'])
          list.splice(idx, 1)
        } else {
          history.push([num, 'in'])
          list.push(num)
        }
        set({ excluded: list, excludeHistory: history })
        return true
      },

      // 反选排除（lockExclude 时阻止），并逐号码记录历史
      invertExclude: () => {
        const s = get()
        if (s.lockExclude) return false
        const allNums = Array.from({ length: 49 }, (_, i) => i + 1)
        const history = [...s.excludeHistory]
        const next = []
        allNums.forEach((num) => {
          if (s.excluded.includes(num)) history.push([num, 'out'])
          else {
            next.push(num)
            history.push([num, 'in'])
          }
        })
        set({ excluded: next, excludeHistory: history })
        return true
      },

      // 撤销上一次排除操作（lockExclude 时阻止）
      undoExclude: () => {
        const s = get()
        if (s.lockExclude || !s.excludeHistory.length) return false
        const history = [...s.excludeHistory]
        const [num, act] = history.pop()
        const list = [...s.excluded]
        const idx = list.indexOf(num)
        if (act === 'in') {
          if (idx > -1) list.splice(idx, 1)
        } else if (idx === -1) {
          list.push(num)
        }
        set({ excluded: list, excludeHistory: history })
        return true
      },

      // 清空排除（lockExclude 时阻止），同时清空历史
      clearExcluded: () => {
        const s = get()
        if (s.lockExclude) return false
        set({ excluded: [], excludeHistory: [] })
        return true
      },

      // 批量追加排除（lockExclude 时阻止），返回实际新增数量
      addExcludedBatch: (nums) => {
        const s = get()
        if (s.lockExclude) return { ok: false, added: 0 }
        const list = [...s.excluded]
        const history = [...s.excludeHistory]
        let added = 0
        ;(nums || []).forEach((num) => {
          if (!list.includes(num)) {
            list.push(num)
            history.push([num, 'in'])
            added += 1
          }
        })
        set({ excluded: list, excludeHistory: history })
        return { ok: true, added }
      },

      setLockExclude: (v) => set({ lockExclude: !!v }),

      // ===== 批量选择（等价旧 view-batch-modal.confirmBatchSelect） =====
      // 对每个目标分组用匹配结果【覆盖】selected；锁定值不参与。
      // allValuesByGroup: { [group]: Array<value> }，由组件按当前卡片标签全集提供。
      batchSelect: (groups, tokens, allValuesByGroup) => {
        const { locked } = get()
        let totalMatched = 0
        groups.forEach((group) => {
          const allValues = (allValuesByGroup && allValuesByGroup[group])
            || ALL_GROUP_VALUES[group]
            || []
          const lockedSet = new Set(locked[group] || [])
          const isNumGroup = ['head', 'tail', 'sum', 'num'].includes(group)
          const matched = allValues.filter((v) => {
            if (lockedSet.has(v)) return false
            if (isNumGroup) {
              const numVal = Number(v)
              return tokens.some((n) => {
                const target = Number(n)
                return !Number.isNaN(target) && target === numVal
              })
            }
            return tokens.some((n) => String(v).includes(n) || n.includes(String(v)))
          })
          totalMatched += matched.length
          set((s) => ({ selected: { ...s.selected, [group]: matched } }))
        })
        return totalMatched
      },

      // ===== 方案管理（等价旧 business-filter.js + storage.saveFilter） =====
      // 新方案插到列表最前（Storage.saveFilter: [item, ...old]）。
      // 普通方案保存 name/selected/excluded/locked/lockedScheme（与旧项目一致，不含 marked）。
      saveFilter: (rawName) => {
        const s = get()
        if (s.savedFilters.length >= 30) return { ok: false, reason: 'limit' }
        const defaultName = nextDefaultName(s.savedFilters)
        const base = String(rawName == null ? '' : rawName).trim() || defaultName
        const name = ensureUniqueName(base.slice(0, 20), s.savedFilters)
        const item = {
          name,
          selected: clone(s.selected),
          excluded: clone(s.excluded),
          locked: clone(s.locked),
          // AC-5 要求加载方案恢复标记；旧普通方案未持久化 marked，
          // 这里额外保存 marked/markCount（标记不参与筛选，属兼容超集）。
          marked: clone(s.marked),
          markCount: clone(s.markCount),
          lockedScheme: false,
        }
        set({ savedFilters: [item, ...s.savedFilters] })
        return { ok: true, name }
      },

      // 保存生肖方案：仅 zodiac 维度的 selected/locked/marked，scope='zodiac'
      saveZodiacFilter: (rawName) => {
        const s = get()
        if (s.savedFilters.length >= 30) return { ok: false, reason: 'limit' }
        const selZ = s.selected.zodiac || []
        const lockZ = s.locked.zodiac || []
        const markZ = (s.marked && s.marked.zodiac) || {}
        if (selZ.length === 0 && lockZ.length === 0 && Object.keys(markZ).length === 0) {
          return { ok: false, reason: 'empty' }
        }
        const defaultName = nextDefaultName(s.savedFilters, '生肖方案')
        const base = String(rawName == null ? '' : rawName).trim() || defaultName
        const name = ensureUniqueName(base.slice(0, 20), s.savedFilters)
        const item = {
          name,
          selected: { zodiac: clone(selZ) },
          excluded: [],
          locked: lockZ.length > 0 ? { zodiac: clone(lockZ) } : {},
          marked: Object.keys(markZ).length > 0 ? { zodiac: clone(markZ) } : {},
          scope: 'zodiac',
          lockedScheme: false,
        }
        set({ savedFilters: [item, ...s.savedFilters] })
        return { ok: true, name, count: selZ.length + lockZ.length + Object.keys(markZ).length }
      },

      // 加载方案：生肖方案仅【完整替换】zodiac 维度（缺失项删除，避免残留），
      // 并从 marked 重建 markCount；普通方案完整覆盖。
      loadFilter: (index) => {
        const s = get()
        const item = s.savedFilters[index]
        if (!item) return false
        if (item.scope === 'zodiac') {
          const zSelected = (item.selected && item.selected.zodiac) || []
          const zLocked = (item.locked && item.locked.zodiac) || []
          const zMarkedMap = (item.marked && item.marked.zodiac) || {}
          // 与旧 business-main.js 一致：空生肖方案拒绝加载，避免误清空
          if (zSelected.length === 0 && zLocked.length === 0 && Object.keys(zMarkedMap).length === 0) {
            return { ok: false, reason: 'empty-zodiac' }
          }

          const selected = { ...s.selected, zodiac: clone(zSelected) }
          const locked = { ...s.locked }
          if (zLocked.length > 0) locked.zodiac = clone(zLocked)
          else delete locked.zodiac

          const marked = { ...s.marked }
          const markCount = { ...s.markCount }
          if (Object.keys(zMarkedMap).length > 0) {
            marked.zodiac = clone(zMarkedMap)
            let maxSlot = -1
            Object.keys(zMarkedMap).forEach((k) => {
              ;(zMarkedMap[k] || []).forEach((slot) => {
                if (slot > maxSlot) maxSlot = slot
              })
            })
            markCount.zodiac = maxSlot + 1
          } else {
            delete marked.zodiac
            delete markCount.zodiac
          }
          set({ selected, locked, marked, markCount })
        } else {
          const restoredMarked = clone(item.marked || {})
          const restoredCount = clone(item.markCount || {})
          // 旧方案可能没有 markCount：从每个分组的 marked 最大槽位 + 1 重建
          Object.keys(restoredMarked).forEach((g) => {
            if (typeof restoredCount[g] !== 'number') {
              let maxSlot = -1
              Object.keys(restoredMarked[g] || {}).forEach((k) => {
                ;(restoredMarked[g][k] || []).forEach((slot) => {
                  if (slot > maxSlot) maxSlot = slot
                })
              })
              restoredCount[g] = maxSlot + 1
            }
          })
          set({
            selected: { ...createInitialSelected(), ...clone(item.selected || {}) },
            excluded: clone(item.excluded || []),
            locked: clone(item.locked || {}),
            marked: restoredMarked,
            markCount: restoredCount,
          })
        }
        return { ok: true }
      },

      // 复制方案前判断是否允许删除：锁定方案受保护（旧 business-main.deleteFilter）
      canDeleteFilter: (index) => {
        const item = get().savedFilters[index]
        return !!item && !item.lockedScheme
      },

      renameFilter: (index, newName) => {
        const s = get()
        const item = s.savedFilters[index]
        if (!item) return { ok: false, reason: 'missing' }
        const trimmed = String(newName == null ? '' : newName).trim()
        if (!trimmed) return { ok: false, reason: 'empty' }
        const name = ensureUniqueName(trimmed.slice(0, 20), s.savedFilters, index)
        const list = [...s.savedFilters]
        list[index] = { ...item, name }
        set({ savedFilters: list })
        return { ok: true, name }
      },

      deleteFilter: (index) => {
        const s = get()
        const item = s.savedFilters[index]
        if (!item) return { ok: false, reason: 'missing' }
        // 旧 business-main.js：方案锁定时禁止删除
        if (item.lockedScheme) return { ok: false, reason: 'locked' }
        set({ savedFilters: s.savedFilters.filter((_, i) => i !== index) })
        return { ok: true }
      },

      topFilter: (index) => {
        const s = get()
        if (index <= 0 || index >= s.savedFilters.length) return false
        const list = [...s.savedFilters]
        const [item] = list.splice(index, 1)
        list.unshift(item)
        set({ savedFilters: list })
        return true
      },

      toggleLockFilter: (index) =>
        set((s) => {
          const item = s.savedFilters[index]
          if (!item) return {}
          const list = [...s.savedFilters]
          list[index] = { ...item, lockedScheme: !item.lockedScheme }
          return { savedFilters: list }
        }),

      // 清空未锁定方案，锁定方案保留（与旧 clearAllSavedFilters 一致）
      clearAllSavedFilters: () => {
        const s = get()
        const lockedItems = s.savedFilters.filter((i) => i.lockedScheme)
        const unlockedCount = s.savedFilters.length - lockedItems.length
        if (unlockedCount === 0) {
          return { ok: false, reason: lockedItems.length ? 'all-locked' : 'empty', lockedCount: lockedItems.length }
        }
        set({ savedFilters: lockedItems })
        return { ok: true, removed: unlockedCount, lockedCount: lockedItems.length }
      },

      // ===== 全局操作 =====
      // 等价旧 selectAllFilters：全选所有分组的非锁定项
      selectAll: () =>
        set((s) => {
          const newSelected = { ...s.selected }
          Object.keys(newSelected).forEach((group) => {
            const all = ALL_GROUP_VALUES[group]
            if (!all) return
            const lockedSet = new Set(s.locked[group] || [])
            newSelected[group] = all.filter((v) => !lockedSet.has(v))
          })
          return { selected: newSelected }
        }),

      // 等价旧 clearAllFilters：清空选中/排除/锁定/标记，重置 lockExclude
      // 注意：旧项目全局清除不受 lockExclude 保护（lockExclude 仅保护排除模块内操作）
      clearAll: () =>
        set({
          selected: createInitialSelected(),
          excluded: [],
          excludeHistory: [],
          lockExclude: false,
          marked: {},
          locked: {},
          markCount: {},
        }),
    }),
    {
      name: 'react_gemini_filter',
      // 只持久化用户筛选状态；numList/zodiacCycle 每次重建
      partialize: (state) => ({
        selected: state.selected,
        excluded: state.excluded,
        lockExclude: state.lockExclude,
        marked: state.marked,
        locked: state.locked,
        markCount: state.markCount,
        savedFilters: state.savedFilters,
      }),
      // 合并缓存时补齐新增分组，避免旧版本缓存缺 key
      merge: (persistedState, currentState) => {
        const p = persistedState || {}
        return {
          ...currentState,
          ...p,
          selected: { ...createInitialSelected(), ...(p.selected || {}) },
        }
      },
    },
  ),
)

// FR-13 跨标签页同步：其他标签页写入同名 localStorage 后重新 hydrate
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'react_gemini_filter') {
      useFilterStore.persist.rehydrate()
    }
  })
}
