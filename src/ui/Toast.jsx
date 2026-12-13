import { useEffect, useRef, useState } from 'react'
import { Glass } from 'glisse'

/**
 * 轻量全局 Toast，等价旧项目 Toast.show 的居中短提示。
 * 用法：showToast('已保存')；在应用根部挂载一次 <ToastHost />。
 */
let pushToast = null

export function showToast(message, duration = 1800) {
  if (typeof pushToast === 'function') pushToast(String(message), duration)
}

export default function ToastHost() {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  useEffect(() => {
    pushToast = (message, duration) => {
      if (timer.current) clearTimeout(timer.current)
      setToast({ message, key: Date.now() })
      timer.current = setTimeout(() => setToast(null), duration)
    }
    return () => {
      pushToast = null
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  if (!toast) return null
  return (
    <Glass
      key={toast.key}
      className="toast show"
      variant="regular"
      role="status"
      aria-live="polite"
      style={{ borderRadius: 999, padding: '10px 20px' }}
    >
      {toast.message}
    </Glass>
  )
}
