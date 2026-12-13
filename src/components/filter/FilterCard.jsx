import { useState } from 'react'
import { Glass, Toolbar, ToolbarTitle, Button } from 'glisse'
import { useFilterStore } from '../../store/useFilterStore'
import Tag from './Tag'

/**
 * 筛选卡片（等价旧 index.html 的 .card#mod-xxx）。
 * 卡片表面用 Glisse <Glass>，头部操作栏用 <Toolbar>（按钮组聚在一块玻璃上），
 * 清除为 destructive 按钮。布局 / 数据 / 文案与旧版一致。
 *
 * @param {string} id 模块锚点 id（mod-zodiac 等，供快捷导航滚动）
 * @param {string} title 卡片标题
 * @param {string[]} groups 操作按钮作用的分组（多分组如 color,colorsx）
 * @param {Array<{group:string,value:string|number,label?:string}>} tags 标签描述
 * @param {boolean} numGrid 是否使用号码网格样式（号码选择）
 * @param {boolean} showBatch 是否显示批量选择按钮（旧项目仅部分卡片有）
 * @param {boolean} collapsible 是否可折叠（号码排除）
 * @param {boolean} defaultCollapsed 初始是否折叠（旧项目号码排除默认折叠）
 * @param {React.ReactNode} headerExtra 标题行额外内容（如方案区文字按钮）
 * @param {React.ReactNode} children 卡片底部额外内容（排除卡的计数/锁定行）
 * @param {function} onBatch 点击批量选择（由 HomePage 打开弹窗）
 */
export default function FilterCard({
  id,
  title,
  groups,
  tags = [],
  numGrid = false,
  showBatch = false,
  collapsible = false,
  defaultCollapsed = false,
  headerExtra,
  children,
  onBatch,
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const locked = useFilterStore((s) => s.locked)
  const selectGroup = useFilterStore((s) => s.selectGroup)
  const invertGroup = useFilterStore((s) => s.invertGroup)
  const clearGroup = useFilterStore((s) => s.clearGroup)
  const lockGroup = useFilterStore((s) => s.lockGroup)
  const markGroup = useFilterStore((s) => s.markGroup)

  const anyLocked = groups.some((g) => (locked[g] || []).length > 0)

  const eachGroup = (fn) => groups.forEach((g) => fn(g))
  // 全选/反选需要该分组的标签全集（顺序与卡片一致）
  const valuesOf = (g) => tags.filter((t) => t.group === g).map((t) => t.value)

  // Toolbar 按钮组（一块玻璃上的图标按钮）
  const actionGroup = [
    {
      label: '锁定',
      icon: <i className="fa-solid fa-lock" aria-hidden="true" />,
      pressed: anyLocked,
      onSelect: () => eachGroup(lockGroup),
    },
    {
      label: '标记',
      icon: <i className="fa-solid fa-bookmark" aria-hidden="true" />,
      onSelect: () => eachGroup(markGroup),
    },
    {
      label: '全选',
      icon: <i className="fa-solid fa-circle-check" aria-hidden="true" />,
      onSelect: () => eachGroup((g) => selectGroup(g, valuesOf(g))),
    },
    {
      label: '反选',
      icon: <i className="fa-solid fa-arrow-rotate-left" aria-hidden="true" />,
      onSelect: () => eachGroup((g) => invertGroup(g, valuesOf(g))),
    },
    ...(showBatch
      ? [
          {
            label: '批量选择',
            icon: <i className="fa-solid fa-list-check" aria-hidden="true" />,
            onSelect: () => onBatch && onBatch(groups),
          },
        ]
      : []),
  ]

  return (
    <Glass
      className="card"
      variant="regular"
      id={id}
      data-module={id}
      style={{ borderRadius: 'var(--radius)' }}
    >
      <Toolbar
        aria-label={`${title}操作`}
        items={[
          <ToolbarTitle key="title" title={title} />,
          ...(headerExtra ? [headerExtra] : []),
          'spacer',
          actionGroup,
          <Button
            key="clear"
            size="sm"
            destructive
            icon={<i className="fa-solid fa-xmark" aria-hidden="true" />}
            aria-label="清除"
            onClick={() => eachGroup(clearGroup)}
          />,
          ...(collapsible
            ? [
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
              ]
            : []),
        ]}
      />
      {!collapsed && (
        <div className="card-body">
          {children}
          <div
            className={`tags${numGrid ? ' num-tags' : ''}`}
            role="group"
            aria-label={`${title}选项`}
          >
            {tags.map((t) => (
              <Tag
                key={`${t.group}-${String(t.value)}`}
                group={t.group}
                value={t.value}
                label={t.label}
              />
            ))}
          </div>
        </div>
      )}
    </Glass>
  )
}
