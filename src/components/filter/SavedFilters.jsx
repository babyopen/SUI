import { useState } from 'react'
import { Button } from 'glisse'
import { useFilterStore } from '../../store/useFilterStore'
import { getFilteredList } from '../../data/filter'
import { showToast } from '../../ui/Toast'
import { PromptModal, ConfirmModal } from '../../ui/Dialogs'
import { ZODIAC_ALL } from '../../data/config'

const PREVIEW_LIMIT = 2

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* 走降级 */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

/**
 * 我的筛选方案列表（等价旧 render.renderFilterList）。
 * 默认只显示前 2 条，可展开全部；每项：锁定开关 + 号码/生肖预览 + 加载/重命名/复制/置顶/删除。
 */
export default function SavedFilters() {
  const savedFilters = useFilterStore((s) => s.savedFilters)
  const numList = useFilterStore((s) => s.numList)
  const marked = useFilterStore((s) => s.marked)
  const loadFilter = useFilterStore((s) => s.loadFilter)
  const renameFilter = useFilterStore((s) => s.renameFilter)
  const deleteFilter = useFilterStore((s) => s.deleteFilter)
  const topFilter = useFilterStore((s) => s.topFilter)
  const toggleLockFilter = useFilterStore((s) => s.toggleLockFilter)

  const [showAll, setShowAll] = useState(false)
  const [renameIndex, setRenameIndex] = useState(null)
  const [deleteIndex, setDeleteIndex] = useState(null)

  const visible = showAll ? savedFilters : savedFilters.slice(0, PREVIEW_LIMIT)

  const copyNums = async (item) => {
    // 生肖方案：仅复制「已选」生肖，按 ZODIAC_ALL 顺序、空格分隔（旧 copyFilterNums）
    if (item.scope === 'zodiac') {
      const selected = (item.selected && item.selected.zodiac) || []
      if (selected.length === 0) {
        showToast('该生肖方案暂无已选生肖')
        return
      }
      const text = ZODIAC_ALL.filter((z) => selected.includes(z)).join(' ')
      const ok = await copyText(text)
      showToast(ok ? '复制成功' : '复制失败，请手动选择复制')
      return
    }

    const list = getFilteredList(item.selected || {}, item.excluded || [], item.locked || {}, numList)
    if (list.length === 0) {
      const excludedCount = (item.excluded || []).length
      if (excludedCount >= 49) showToast('该方案全部号码均已排除')
      else if (excludedCount > 0) showToast(`该方案无符合条件的号码（已排除${excludedCount}个）`)
      else showToast('该方案筛选条件下无号码')
      return
    }
    // 旧版复制两位号码（n.s），空格分隔
    const nums = list.map((n) => n.s).join(' ')
    const ok = await copyText(nums)
    showToast(ok ? '复制成功' : '复制失败，请手动选择复制')
  }

  if (!savedFilters.length) {
    return <div className="filter-empty">暂无保存的方案</div>
  }

  return (
    <>
      <div className="filter-save-list" role="list">
        {visible.map((item, index) => {
          const isZodiac = item.scope === 'zodiac'
          const previewNums = isZodiac
            ? []
            : getFilteredList(item.selected || {}, item.excluded || [], item.locked || {}, numList)
          const zSelected = (item.selected && item.selected.zodiac) || []
          const zLocked = (item.locked && item.locked.zodiac) || []
          const zMarkedMap = (item.marked && item.marked.zodiac) || {}
          const zMarkedKeys = Object.keys(zMarkedMap)

          return (
            <div className="filter-item" role="listitem" key={`${item.name}-${index}`}>
              <div className="filter-row">
                <div className="filter-item-name" title={item.name}>{item.name}</div>
                <Button
                  size="sm"
                  icon={
                    <i
                      className={`fa-solid ${item.lockedScheme ? 'fa-lock' : 'fa-unlock'}`}
                      aria-hidden="true"
                    />
                  }
                  aria-label={item.lockedScheme ? '解锁方案' : '锁定方案'}
                  aria-pressed={!!item.lockedScheme}
                  tint={item.lockedScheme ? 'var(--lg-destructive)' : undefined}
                  onClick={() => {
                    toggleLockFilter(index)
                    showToast(item.lockedScheme ? '已解锁方案' : '已锁定方案')
                  }}
                />
                <div className="filter-preview">
                  {isZodiac ? (
                    <>
                      {zSelected.map((z) => (
                        <span className="zodiac-preview-tag selected" key={`s-${z}`}>{z}</span>
                      ))}
                      {zLocked.map((z) => (
                        <span className="zodiac-preview-tag locked" key={`l-${z}`}>{z}</span>
                      ))}
                      {zMarkedKeys.map((z) => {
                        const slots = zMarkedMap[z] || []
                        return (
                          <span className="zodiac-preview-tag marked" key={`m-${z}`}>
                            {z}
                            {slots.length > 0 && (
                              <span className="zodiac-preview-badge">{slots.length}</span>
                            )}
                          </span>
                        )
                      })}
                    </>
                  ) : (
                    previewNums.map((n) => (
                      <div className="num-item" key={n.num}>
                        <div className={`num-ball ${n.color}色`}>{n.s}</div>
                        <div className="tag-zodiac">{n.zodiac}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="filter-item-btns">
                <Button
                  size="sm"
                  style={{ flex: 1 }}
                  onClick={() => {
                    const res = loadFilter(index)
                    if (res && res.ok === false && res.reason === 'empty-zodiac') {
                      showToast('该生肖方案为空，无法加载')
                      return
                    }
                    showToast(`已加载方案：${item.name}`)
                  }}
                >
                  加载
                </Button>
                <Button size="sm" style={{ flex: 1 }} onClick={() => setRenameIndex(index)}>
                  重命名
                </Button>
                <Button size="sm" style={{ flex: 1 }} onClick={() => copyNums(item)}>
                  复制
                </Button>
                <Button
                  size="sm"
                  style={{ flex: 1 }}
                  onClick={() => {
                    topFilter(index)
                    showToast('已置顶方案')
                  }}
                >
                  置顶
                </Button>
                <Button
                  size="sm"
                  style={{ flex: 1 }}
                  destructive
                  onClick={() => {
                    if (item.lockedScheme) {
                      showToast('方案已锁定，请先解锁后再删除')
                      return
                    }
                    setDeleteIndex(index)
                  }}
                >
                  删除
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      {savedFilters.length > PREVIEW_LIMIT && (
        <Button
          size="sm"
          style={{ width: '100%', marginTop: 8 }}
          aria-expanded={showAll}
          onClick={() => setShowAll((v) => !v)}
        >
          {showAll ? '收起' : `展开全部(${savedFilters.length}条)`}
        </Button>
      )}

      <PromptModal
        open={renameIndex !== null}
        title="重命名方案"
        label="请输入新名称"
        initialValue={renameIndex !== null ? savedFilters[renameIndex]?.name || '' : ''}
        onCancel={() => setRenameIndex(null)}
        onSubmit={(value) => {
          const res = renameFilter(renameIndex, value)
          if (!res.ok && res.reason === 'empty') {
            showToast('名称不能为空')
            return
          }
          if (res.ok) showToast(`已重命名为：${res.name}`)
          setRenameIndex(null)
        }}
      />

      <ConfirmModal
        open={deleteIndex !== null}
        title="确认删除"
        message={deleteIndex !== null ? `确定要删除方案"${savedFilters[deleteIndex]?.name}"吗？` : ''}
        confirmText="删除"
        danger
        onCancel={() => setDeleteIndex(null)}
        onConfirm={() => {
          const res = deleteFilter(deleteIndex)
          if (!res.ok && res.reason === 'locked') {
            showToast('方案已锁定，请先解锁后再删除')
            setDeleteIndex(null)
            return
          }
          setDeleteIndex(null)
          if (res.ok) showToast('删除成功')
        }}
      />
    </>
  )
}

