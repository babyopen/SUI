/**
 * 应用设置：主题模式 / 强调色 / 边角形状。
 * 持久化于 localStorage，启动时与每次变更后应用到 <html>。
 */
const KEY = 'safil_settings_v1'

export const DEFAULTS = { theme: 'auto', accent: 'blue', shape: 'round' }

export function loadSettings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return { ...DEFAULTS }
  }
}

export function applySettings(s) {
  const el = document.documentElement
  if (s.theme === 'auto') el.removeAttribute('data-theme')
  else el.setAttribute('data-theme', s.theme)
  el.setAttribute('data-accent', s.accent)
  // Glisse theming API：squircle 为 iOS 26 连续曲率圆角（Chrome/Edge 139+、Safari 26+ 生效）
  el.style.setProperty('--lg-corner-shape', s.shape === 'squircle' ? 'squircle' : 'round')
}

export function saveSettings(patch) {
  const next = { ...loadSettings(), ...patch }
  localStorage.setItem(KEY, JSON.stringify(next))
  applySettings(next)
  return next
}

export function resetSettings() {
  localStorage.removeItem(KEY)
  applySettings(DEFAULTS)
  return { ...DEFAULTS }
}
