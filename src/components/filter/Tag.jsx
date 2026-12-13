import { useRef } from 'react'
import { useFilterStore } from '../../store/useFilterStore'
import { MARK_SLOTS } from '../../data/config'

// 稳定空引用，避免 selector 在分组缺失时每次返回新数组导致重复渲染
const EMPTY_LIST = []
const EMPTY_MAP = {}
const LONG_PRESS_DURATION = 600
const MOVE_CANCEL_TOLERANCE = 10

/**
 * 单个筛选标签（等价旧项目 .tag）。
 * - 短按：切换选中
 * - 长按 600ms：切换该标签锁定（等价旧 event.js 长按 → toggleTagLock），并抑制随后 click
 * - 标记徽章：只显示一个数字（次数 N），颜色取 MARK_SLOTS[N-1]，与 renderTagStatus 一致
 */
export default function Tag({ group, value, label }) {
  const selected = useFilterStore((s) => s.selected[group] || EMPTY_LIST)
  const locked = useFilterStore((s) => s.locked[group] || EMPTY_LIST)
  const marked = useFilterStore((s) => s.marked[group] || EMPTY_MAP)
  const toggleTag = useFilterStore((s) => s.toggleTag)
  const toggleTagLock = useFilterStore((s) => s.toggleTagLock)

  const press = useRef({ timer: null, triggered: false, x: 0, y: 0 })

  const isActive = selected.includes(value)
  const isLocked = locked.includes(value)
  const marks = marked[String(value)] || []
  const count = marks.length

  const clearTimer = () => {
    if (press.current.timer) {
      clearTimeout(press.current.timer)
      press.current.timer = null
    }
  }

  const startPress = (x, y) => {
    press.current.triggered = false
    press.current.x = x
    press.current.y = y
    clearTimer()
    press.current.timer = setTimeout(() => {
      press.current.triggered = true
      press.current.timer = null
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try { navigator.vibrate([10, 30, 10]) } catch { /* 忽略不支持的设备 */ }
      }
      toggleTagLock(group, value)
    }, LONG_PRESS_DURATION)
  }

  const movePress = (x, y) => {
    if (!press.current.timer) return
    if (Math.abs(x - press.current.x) > MOVE_CANCEL_TOLERANCE
      || Math.abs(y - press.current.y) > MOVE_CANCEL_TOLERANCE) {
      clearTimer()
    }
  }

  const endPress = () => {
    clearTimer()
    // 长按已触发：阻止本次 click 的选中行为，并保留短暂保护窗
    if (press.current.triggered) {
      press.current.skipClickUntil = Date.now() + 500
      press.current.triggered = false
    }
  }

  const onClick = () => {
    if (press.current.skipClickUntil && Date.now() < press.current.skipClickUntil) {
      press.current.skipClickUntil = 0
      return
    }
    toggleTag(group, value)
  }

  const className = `tag${isActive ? ' active' : ''}${isLocked ? ' locked' : ''}`

  return (
    <button
      type="button"
      className={className}
      data-group={group}
      data-value={String(value)}
      aria-checked={isActive}
      onClick={onClick}
      onMouseDown={(e) => startPress(e.clientX, e.clientY)}
      onMouseMove={(e) => movePress(e.clientX, e.clientY)}
      onMouseUp={endPress}
      onMouseLeave={clearTimer}
      onTouchStart={(e) => {
        const t = e.touches[0]
        if (t) startPress(t.clientX, t.clientY)
      }}
      onTouchMove={(e) => {
        const t = e.touches[0]
        if (t) movePress(t.clientX, t.clientY)
      }}
      onTouchEnd={endPress}
      onTouchCancel={clearTimer}
      onContextMenu={(e) => e.preventDefault()}
    >
      {label != null ? label : String(value)}
      {count > 0 && (
        <span
          className="mark-badge"
          style={{ backgroundColor: MARK_SLOTS[count - 1]?.color }}
        >
          {count}
        </span>
      )}
    </button>
  )
}
