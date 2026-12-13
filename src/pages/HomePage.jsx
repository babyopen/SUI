import { useMemo, useState } from 'react'
import { Button, Glass, Toolbar, ToolbarTitle } from 'glisse'
import { useFilterStore, nextDefaultName } from '../store/useFilterStore'
import {
  COLOR_VALUES, COLORSX_VALUES, TYPE_VALUES, ELEMENT_VALUES,
  HEAD_VALUES, TAIL_VALUES, SUM_VALUES, BS_VALUES, SUM_ODD_VALUES,
  SUM_SIZE_VALUES, TAIL_SIZE_VALUES,
} from '../data/config'
import { formatNum } from '../data/numAttrs'
import FilterCard from '../components/filter/FilterCard'
import ExcludeCard from '../components/filter/ExcludeCard'
import BatchModal from '../components/filter/BatchModal'
import SavedFilters from '../components/filter/SavedFilters'
import OverlapModal from '../components/filter/OverlapModal'
import { PromptModal, ConfirmModal } from '../ui/Dialogs'
import { showToast } from '../ui/Toast'

const splitGroups = (g) => String(g).split(',')

/**
 * 主页筛选（等价旧 index.html #filterPage）。
 * 顺序：顶部操作栏 → 我的方案 → 生肖 → 波色 → 属性 → 五行 → 头数 → 尾数
 *       → 尾合 → 大小 → 号码选择 → 号码排除。
 */
export default function HomePage() {
  const zodiacCycle = useFilterStore((s) => s.zodiacCycle)
  const numList = useFilterStore((s) => s.numList)
  const savedCount = useFilterStore((s) => s.savedFilters.length)
  const savedFilters = useFilterStore((s) => s.savedFilters)
  const selectAll = useFilterStore((s) => s.selectAll)
  const clearAll = useFilterStore((s) => s.clearAll)
  const saveFilter = useFilterStore((s) => s.saveFilter)
  const saveZodiacFilter = useFilterStore((s) => s.saveZodiacFilter)
  const clearAllSavedFilters = useFilterStore((s) => s.clearAllSavedFilters)

  const [batchGroups, setBatchGroups] = useState(null) // null=关闭；数组=目标分组
  const [prompt, setPrompt] = useState(null) // { mode: 'filter' | 'zodiac' }
  const [confirmClear, setConfirmClear] = useState(false)
  const [overlapOpen, setOverlapOpen] = useState(false)

  // 各分组标签全集（供全选/反选/批量匹配），顺序与旧 DOM 一致
  const allValuesByGroup = useMemo(() => ({
    zodiac: zodiacCycle,
    color: COLOR_VALUES,
    colorsx: COLORSX_VALUES,
    type: TYPE_VALUES,
    element: ELEMENT_VALUES,
    head: HEAD_VALUES,
    tail: TAIL_VALUES,
    sum: SUM_VALUES,
    bs: BS_VALUES,
    sumOdd: SUM_ODD_VALUES,
    sumSize: SUM_SIZE_VALUES,
    tailSize: TAIL_SIZE_VALUES,
    num: numList.map((n) => n.num),
  }), [zodiacCycle, numList])

  const tagsFor = (group, values, format) =>
    values.map((v) => ({
      group,
      value: v,
      label: format ? format(v) : undefined,
    }))

  const openBatch = (groups) => setBatchGroups(groups)
  const limitReached = savedCount >= 30

  const submitSave = (mode, name) => {
    const res = mode === 'zodiac' ? saveZodiacFilter(name) : saveFilter(name)
    if (!res.ok) {
      if (res.reason === 'limit') showToast('最多只能保存30个方案')
      else if (res.reason === 'empty') showToast('请先选择、标记或锁定生肖')
      return
    }
    showToast(mode === 'zodiac' ? `已保存生肖方案（${res.count}肖）` : `保存成功：${res.name}`)
    setPrompt(null)
  }

  return (
    <>
      {/* 顶部操作栏：一组按钮聚在一块玻璃上（Glisse Toolbar） */}
      <Toolbar
        aria-label="全局操作"
        style={{ marginBottom: 12 }}
        items={[
          [
            {
              label: '一键全选',
              onSelect: () => {
                selectAll()
                showToast('已全选所有筛选条件')
              },
            },
            {
              label: '一键清除',
              onSelect: () => {
                clearAll()
                showToast('已清除所有筛选与排除条件')
              },
            },
            {
              label: '保存方案',
              onSelect: () => {
                if (limitReached) {
                  showToast('最多只能保存30个方案')
                  return
                }
                setPrompt({ mode: 'filter' })
              },
            },
          ],
        ]}
      />

      {/* 我的筛选方案 */}
      <Glass
        className="card"
        variant="regular"
        id="mod-saved"
        data-module="mod-saved"
        style={{ borderRadius: 'var(--radius)' }}
      >
        <Toolbar
          aria-label="方案操作"
          items={[
            <ToolbarTitle key="title" title="我的筛选方案" />,
            'spacer',
            [
              {
                label: '保存生肖',
                onSelect: () => {
                  if (limitReached) {
                    showToast('最多只能保存30个方案')
                    return
                  }
                  setPrompt({ mode: 'zodiac' })
                },
              },
              { label: '重叠', onSelect: () => setOverlapOpen(true) },
            ],
            <Button
              key="clear"
              size="sm"
              destructive
              onClick={() => {
                if (!savedCount) {
                  showToast('暂无保存的方案')
                  return
                }
                const lockedCount = savedFilters.filter((f) => f.lockedScheme).length
                if (lockedCount === savedCount) {
                  showToast('所有方案都已锁定，无法清空')
                  return
                }
                setConfirmClear(true)
              }}
            >
              清空全部
            </Button>,
          ]}
        />
        <div className="card-body">
          <SavedFilters />
        </div>
      </Glass>

      <FilterCard
        id="mod-zodiac"
        title="生肖"
        groups={['zodiac']}
        showBatch
        tags={tagsFor('zodiac', zodiacCycle)}
        onBatch={openBatch}
      />

      <FilterCard
        id="mod-color"
        title="波色"
        groups={['color', 'colorsx']}
        tags={[
          ...tagsFor('colorsx', COLORSX_VALUES),
          ...tagsFor('color', COLOR_VALUES),
        ]}
        onBatch={openBatch}
      />

      <FilterCard
        id="mod-type"
        title="属性"
        groups={['type']}
        tags={tagsFor('type', TYPE_VALUES)}
      />

      <FilterCard
        id="mod-element"
        title="五行"
        groups={['element']}
        showBatch
        tags={tagsFor('element', ELEMENT_VALUES)}
        onBatch={openBatch}
      />

      <FilterCard
        id="mod-head"
        title="头数"
        groups={['head']}
        tags={tagsFor('head', HEAD_VALUES, (v) => `${v}头`)}
      />

      <FilterCard
        id="mod-tail"
        title="尾数"
        groups={['tail']}
        showBatch
        tags={tagsFor('tail', TAIL_VALUES, (v) => `尾${v}`)}
        onBatch={openBatch}
      />

      <FilterCard
        id="mod-sum"
        title="尾合"
        groups={['sum']}
        showBatch
        tags={tagsFor('sum', SUM_VALUES, (v) => `${String(v).padStart(2, '0')}合`)}
        onBatch={openBatch}
      />

      <FilterCard
        id="mod-bs"
        title="大小"
        groups={['bs', 'sumOdd', 'sumSize', 'tailSize']}
        tags={[
          ...tagsFor('bs', BS_VALUES),
          ...tagsFor('sumOdd', SUM_ODD_VALUES),
          ...tagsFor('sumSize', SUM_SIZE_VALUES),
          ...tagsFor('tailSize', TAIL_SIZE_VALUES),
        ]}
      />

      <FilterCard
        id="mod-num"
        title="号码选择"
        groups={['num']}
        showBatch
        numGrid
        tags={tagsFor('num', numList.map((n) => n.num), (v) => formatNum(v))}
        onBatch={openBatch}
      />

      <ExcludeCard onBatch={openBatch} />

      <div className="disclaimer">仅供娱乐，非投注建议</div>

      {/* 批量选择弹窗 */}
      <BatchModal
        open={batchGroups !== null}
        groups={batchGroups || []}
        allValuesByGroup={allValuesByGroup}
        onClose={() => setBatchGroups(null)}
      />

      {/* 保存方案 / 保存生肖 命名弹窗 */}
      <PromptModal
        open={prompt !== null}
        title={prompt?.mode === 'zodiac' ? '请输入生肖方案名称' : '请输入方案名称'}
        label="请输入方案名称"
        initialValue={
          prompt?.mode === 'zodiac'
            ? nextDefaultName(savedFilters, '生肖方案')
            : nextDefaultName(savedFilters)
        }
        onCancel={() => setPrompt(null)}
        onSubmit={(name) => submitSave(prompt?.mode, name)}
      />

      <ConfirmModal
        open={confirmClear}
        title="确认清空"
        message={(() => {
          const lockedCount = savedFilters.filter((f) => f.lockedScheme).length
          return lockedCount > 0
            ? `确定清空未锁定的方案？将保留${lockedCount}个锁定方案`
            : '确定清空所有保存的方案吗？此操作不可恢复！'
        })()}
        confirmText="清空"
        danger
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          const res = clearAllSavedFilters()
          setConfirmClear(false)
          if (res.ok) {
            showToast(res.lockedCount > 0 ? `已清空（${res.lockedCount}个锁定方案保留）` : '已清空所有方案')
          } else if (res.reason === 'all-locked') {
            showToast('所有方案都已锁定，无法清空')
          }
        }}
      />

      <OverlapModal open={overlapOpen} onClose={() => setOverlapOpen(false)} />
    </>
  )
}
