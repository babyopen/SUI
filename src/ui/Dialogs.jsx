import { useEffect, useRef, useState } from 'react'
import { Button, Dialog, Input, Modal } from 'glisse'

/**
 * 输入弹窗（等价旧 GIONGBETA_INPUT_MODAL）。
 * 转换为 Glisse <Modal>（玻璃面板，自带遮罩/顶层堆叠/Esc 关闭）+ <Input>。
 * props: open/title/label/initialValue/confirmText/onCancel/onSubmit(value)
 */
export function PromptModal({
  open,
  title = '请输入',
  label,
  initialValue = '',
  confirmText = '确定',
  cancelText = '取消',
  onCancel,
  onSubmit,
}) {
  const [value, setValue] = useState(initialValue)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      setValue(initialValue)
      const t = setTimeout(() => {
        inputRef.current?.focus()
        inputRef.current?.select?.()
      }, 60)
      return () => clearTimeout(t)
    }
    return undefined
  }, [open, initialValue])

  return (
    <Modal
      open={open}
      onOpenChange={(o) => {
        if (!o) onCancel()
      }}
      title={title}
      footer={
        <>
          <Modal.Close>{cancelText}</Modal.Close>
          <Button variant="filled" onClick={() => onSubmit(value)}>
            {confirmText}
          </Button>
        </>
      }
    >
      {label && <div className="modal-label">{label}</div>}
      <Input
        ref={inputRef}
        aria-label={label || title}
        value={value}
        maxLength={20}
        onValueChange={setValue}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onSubmit(value)
        }}
      />
    </Modal>
  )
}

/**
 * 确认弹窗（等价旧 GIONGBETA_CONFIRM_MODAL）。
 * 转换为 Glisse <Dialog>（一问一答的原生 <dialog> 玻璃卡片）。
 * props: open/title/message/confirmText/danger/onCancel/onConfirm
 */
export function ConfirmModal({
  open,
  title = '确认',
  message,
  confirmText = '确定',
  cancelText = '取消',
  danger = false,
  onCancel,
  onConfirm,
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) onCancel()
      }}
      title={title}
      description={message}
      actions={
        <>
          <Button onClick={onCancel}>{cancelText}</Button>
          <Button
            destructive={danger}
            variant={danger ? undefined : 'filled'}
            onClick={onConfirm}
          >
            {confirmText}
          </Button>
        </>
      }
    />
  )
}
