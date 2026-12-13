import { useMemo } from 'react'
import { Button, Modal } from 'glisse'
import { useOverlapData } from '../../store/useOverlapData'

/**
 * 重叠号码弹窗（等价旧 view-overlap-modal.js）。
 * 按「在多少个方案中出现」分组，次数降序；仅展示 count > 1 的号码。
 */
export default function OverlapModal({ open, onClose }) {
  const { overlapNums, totalSchemes } = useOverlapData()

  const groups = useMemo(() => {
    const map = {}
    overlapNums.forEach((n) => {
      if (!map[n.count]) map[n.count] = []
      map[n.count].push(n)
    })
    return Object.keys(map)
      .map(Number)
      .sort((a, b) => b - a)
      .map((count) => ({ count, nums: map[count] }))
  }, [overlapNums])

  if (!open) return null

  const copyGroup = async (nums) => {
    const text = nums.map((n) => n.s).join(' ')
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      /* 剪贴板不可用时静默 */
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={(o) => {
        if (!o) onClose()
      }}
      title={
        <>
          重叠号码 <span className="modal-sub">（共{overlapNums.length}个）</span>
        </>
      }
      footer={
        <Button variant="filled" onClick={onClose}>
          关闭
        </Button>
      }
    >
      <div className="overlap-meta">基于{totalSchemes}个方案计算</div>
      <div className="overlap-content">
        {groups.map(({ count, nums }) => (
          <div className="overlap-group" key={count}>
            <div className="overlap-group-head">
              <span className="overlap-count">{count}次 ({nums.length}个号码)</span>
              <Button size="sm" onClick={() => copyGroup(nums)}>
                复制
              </Button>
            </div>
            <div className="overlap-nums">
              {nums.map((n) => (
                <div className="num-item" key={n.num}>
                  <div className={`num-ball ${n.color}色`}>{n.s}</div>
                  <div className="tag-zodiac">{n.zodiac}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  )
}
