import { useEffect, useRef, useState } from 'react'
import { Button, Modal } from 'glisse'
import { useFilterStore } from '../../store/useFilterStore'
import { showToast } from '../../ui/Toast'

// 等价旧 Utils.SPLIT_TOKEN_REGEX
const SPLIT_TOKEN_REGEX = /[,，\s\n.。\/／\\\-、；;'""''\[\]【】]+/
const NUMBER_GROUPS = ['head', 'tail', 'sum', 'num']
const isValidLotteryNum = (n) => typeof n === 'number' && !Number.isNaN(n) && n >= 1 && n <= 49

/**
 * 批量选择弹窗（等价旧 views/modals/view-batch-modal.js）。
 *
 * @param {boolean} open
 * @param {string[]} groups 目标分组（exclude 为特殊排除模式）
 * @param {Object<string, Array<string|number>>} allValuesByGroup 各分组标签全集
 * @param {function} onClose
 */
export default function BatchModal({ open, groups = [], allValuesByGroup = {}, onClose }) {
  const [raw, setRaw] = useState('')
  const inputRef = useRef(null)
  const batchSelect = useFilterStore((s) => s.batchSelect)
  const addExcludedBatch = useFilterStore((s) => s.addExcludedBatch)

  const isExclude = groups.length === 1 && groups[0] === 'exclude'
  const firstGroupNum = NUMBER_GROUPS.includes(groups[0])

  useEffect(() => {
    if (open) {
      setRaw('')
      const t = setTimeout(() => inputRef.current?.focus(), 80)
      return () => clearTimeout(t)
    }
    return undefined
  }, [open])

  if (!open) return null

  const close = () => onClose && onClose()

  const confirm = () => {
    const text = raw.trim()
    if (!text) {
      showToast('请输入要选择的名称')
      return
    }

    // ===== 号码排除：提取 1-49，追加到 excluded =====
    if (isExclude) {
      const nums = text.split(SPLIT_TOKEN_REGEX).map(Number).filter(isValidLotteryNum)
      const rawNums = (text.match(/\d+/g) || []).map(Number).filter(isValidLotteryNum)
      rawNums.forEach((n) => {
        if (!nums.includes(n)) nums.push(n)
      })
      if (nums.length === 0) {
        showToast('请输入有效的号码(1-49)')
        return
      }
      const res = addExcludedBatch(nums)
      if (!res.ok) {
        close()
        showToast('已锁定排除号码')
        return
      }
      close()
      showToast(`已排除 ${res.added} 个号码`)
      return
    }

    // ===== 普通标签组 =====
    let names = text.split(SPLIT_TOKEN_REGEX).filter(Boolean)
    if (names.length === 0) {
      showToast('未识别到有效名称')
      return
    }
    if (firstGroupNum) {
      const extra = (text.match(/\d+/g) || [])
        .map((n) => String(Number(n)))
        .filter((n) => {
          const num = Number(n)
          return num >= 1 && num <= 49
        })
      extra.forEach((n) => {
        if (!names.includes(n)) names.push(n)
      })
    }

    const totalMatched = batchSelect(groups, names, allValuesByGroup)

    // 未识别提示（复刻旧逻辑：模糊匹配；非数字组忽略纯数字 token）
    const allTagValues = []
    groups.forEach((g) => {
      ;(allValuesByGroup[g] || []).forEach((v) => allTagValues.push(String(v)))
    })
    const unmatched = []
    names.forEach((name) => {
      const nameStr = String(name).trim()
      const matched = allTagValues.some(
        (tagVal) =>
          tagVal.includes(nameStr)
          || nameStr.includes(tagVal)
          || (firstGroupNum && Number(nameStr) === Number(tagVal)),
      )
      if (!matched && nameStr) unmatched.push(nameStr)
    })
    if (!firstGroupNum) {
      for (let i = unmatched.length - 1; i >= 0; i -= 1) {
        if (/^\d+$/.test(unmatched[i])) unmatched.splice(i, 1)
      }
    }

    close()
    if (unmatched.length > 0) {
      showToast(`已选择 ${totalMatched} 个，无法识别：${unmatched.join(', ')}`)
    } else {
      showToast(`已选择 ${names.length} 个名称`)
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={(o) => {
        if (!o) close()
      }}
      title={`批量选择${isExclude ? '排除号码' : ''}`}
      footer={
        <>
          <Modal.Close>取消</Modal.Close>
          <Button variant="filled" onClick={confirm}>
            确认
          </Button>
        </>
      }
    >
      {/* Glisse 无 Textarea 组件：保留原生 textarea，样式改用 --lg-* 变量 */}
      <textarea
        ref={inputRef}
        className="modal-textarea"
        aria-label={isExclude ? '输入要排除的号码' : '输入要选择的名称'}
        value={raw}
        placeholder={isExclude ? '输入号码，如：05,12 23' : '输入名称，支持逗号、空格、换行分隔'}
        onChange={(e) => setRaw(e.target.value)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') confirm()
        }}
      />
    </Modal>
  )
}
