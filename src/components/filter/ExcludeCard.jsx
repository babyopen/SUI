import { useState } from 'react'
import { Button, Glass, Switch, Toolbar, ToolbarTitle } from 'glisse'
import { useFilterStore } from '../../store/useFilterStore'
import { formatNum } from '../../data/numAttrs'

const ALL_NUMS = Array.from({ length: 49 }, (_, i) => i + 1)

/**
 * 号码排除卡片（等价旧 #mod-exclude）。
 * 默认折叠；头部操作栏用 Glisse Toolbar（撤销/反选/批量 + destructive 清空 + 折叠切换），
 * 锁定排除用 Switch。展开后显示计数与 49 格号码（内容性 chips 无 Glisse 对应物，保留自定义）。
 */
export default function ExcludeCard({ onBatch }) {
  const [collapsed, setCollapsed] = useState(true)
  const excluded = useFilterStore((s) => s.excluded)
  const lockExclude = useFilterStore((s) => s.lockExclude)
  const toggleExcluded = useFilterStore((s) => s.toggleExcluded)
  const invertExclude = useFilterStore((s) => s.invertExclude)
  const clearExcluded = useFilterStore((s) => s.clearExcluded)
  const undoExclude = useFilterStore((s) => s.undoExclude)
  const setLockExclude = useFilterStore((s) => s.setLockExclude)
  const [hint, setHint] = useState('')

  // 以 store action 的返回值判断是否被 lockExclude 阻止（action 内用 get() 读最新状态，
  // 避免 React 渲染闭包滞后导致守卫误判）。
  const run = (fn) => {
    const ok = fn()
    if (ok === false) {
      setHint('已锁定排除号码')
      setTimeout(() => setHint(''), 1500)
    }
  }

  return (
    <Glass
      className="card"
      variant="regular"
      id="mod-exclude"
      data-module="mod-exclude"
      style={{ borderRadius: 'var(--radius)' }}
    >
      <Toolbar
        aria-label="号码排除操作"
        items={[
          <ToolbarTitle key="title" title="号码排除" />,
          'spacer',
          [
            {
              label: '撤销上一次排除',
              icon: <i className="fa-solid fa-rotate-left" aria-hidden="true" />,
              onSelect: () => run(undoExclude),
            },
            {
              label: '反选排除',
              icon: <i className="fa-solid fa-arrow-rotate-left" aria-hidden="true" />,
              onSelect: () => run(invertExclude),
            },
            {
              label: '批量选择',
              icon: <i className="fa-solid fa-list-check" aria-hidden="true" />,
              onSelect: () => onBatch && onBatch(['exclude']),
            },
          ],
          <Button
            key="clear"
            size="sm"
            destructive
            icon={<i className="fa-solid fa-xmark" aria-hidden="true" />}
            aria-label="清空排除"
            onClick={() => run(clearExcluded)}
          />,
          <Button
            key="toggle"
            size="sm"
            icon={
              <i
                className={`fa-solid ${collapsed ? 'fa-chevron-down' : 'fa-chevron-up'}`}
                aria-hidden="true"
              />
            }
            aria-label={collapsed ? '展开' : '折叠'}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed((v) => !v)}
          />,
        ]}
      />
      {!collapsed && (
        <div className="card-body">
          <div className="exclude-header">
            <div>
              已排除：<b aria-live="polite">{excluded.length}</b> 个
              {hint && <span className="exclude-hint">{hint}</span>}
            </div>
            <label className="exclude-lock-label">
              <Switch
                aria-label="锁定/解锁排除"
                checked={lockExclude}
                onCheckedChange={setLockExclude}
              />
              锁定排除
            </label>
          </div>
          <div className="exclude-grid" role="group" aria-label="号码排除选项">
            {ALL_NUMS.map((num) => {
              const isExcluded = excluded.includes(num)
              return (
                <button
                  type="button"
                  key={num}
                  className={`exclude-tag${isExcluded ? ' excluded' : ''}`}
                  aria-checked={isExcluded}
                  onClick={() => toggleExcluded(num)}
                >
                  {formatNum(num)}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </Glass>
  )
}
