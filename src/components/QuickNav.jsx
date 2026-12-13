import { Button } from 'glisse'

const MODULES = [
  { target: 'mod-saved', label: '方案' },
  { target: 'mod-zodiac', label: '生肖' },
  { target: 'mod-color', label: '波色' },
  { target: 'mod-type', label: '属性' },
  { target: 'mod-element', label: '五行' },
  { target: 'mod-head', label: '头数' },
  { target: 'mod-tail', label: '尾数' },
  { target: 'mod-sum', label: '尾合' },
  { target: 'mod-bs', label: '大小' },
  { target: 'mod-num', label: '号码选择' },
  { target: 'mod-exclude', label: '号码排除' },
]

/**
 * 快捷导航（等价旧 #quickNav：展开 11 个模块标签，点击滚动到对应卡片）。
 * @param {boolean} expanded
 * @param {function} onToggle
 * @param {function} onNavigate 可选：非主页时先切回主页
 */
export default function QuickNav({ expanded = false, onToggle, onNavigate, visible = true }) {
  if (!visible) return null

  const jump = (target) => {
    if (onNavigate) onNavigate('home')
    // 等页面切回主页后再定位
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.getElementById(target)
        if (!el) return
        const top = el.getBoundingClientRect().top + window.scrollY - 150
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
      })
    })
    if (onToggle) onToggle(false)
  }

  return (
    <div className={`quick-nav${expanded ? '' : ' collapsed'}`} id="quickNav">
      <div className="nav-tabs" role="tablist" style={{ display: expanded ? 'flex' : 'none' }}>
        {MODULES.map((m) => (
          <Button size="sm" key={m.target} onClick={() => jump(m.target)}>
            {m.label}
          </Button>
        ))}
      </div>
      <Button size="md" aria-expanded={expanded} onClick={() => onToggle && onToggle(!expanded)}>
        {expanded ? '收起' : '导航'}
      </Button>
    </div>
  )
}
