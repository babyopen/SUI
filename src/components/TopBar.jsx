import { useMemo } from 'react'
import { useFilterStore } from '../store/useFilterStore'
import { getFilteredList } from '../data/filter'
import { Glass } from 'glisse'
import { VERSION } from '../data/config'

/**
 * 顶部结果展示栏（等价旧项目 render.js renderResult）。
 * 从 store 派生筛选结果，实时展示数量与号码球（波色 + 生肖）。
 */
export default function TopBar() {
  const selected = useFilterStore((s) => s.selected)
  const excluded = useFilterStore((s) => s.excluded)
  const locked = useFilterStore((s) => s.locked)
  const numList = useFilterStore((s) => s.numList)

  const result = useMemo(
    () => getFilteredList(selected, excluded, locked, numList),
    [selected, excluded, locked, numList],
  )

  return (
    <div className="top-box" role="region" aria-label="筛选结果展示">
      <Glass
        className="top-card"
        variant="regular"
        style={{
          borderRadius: 'var(--radius-lg)',
          '--lg-blur': '28px',
          '--lg-rim-shine': '0.3',
        }}
      >
        <div className="top-title">
          <span>
            符合条件：<span aria-live="polite">{result.length}</span> 个
          </span>
          <span>v{VERSION}</span>
        </div>
        <div className="top-nums" role="list">
          {result.map((item) => (
            <div className="num-item" key={item.num} role="listitem">
              <div className={`num-ball ${item.color}色`}>{item.s}</div>
              <div className="tag-zodiac">{item.zodiac}</div>
            </div>
          ))}
        </div>
      </Glass>
    </div>
  )
}
