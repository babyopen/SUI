/**
 * 应用设置：主题模式 / 强调色 / 边角形状 / 玻璃效果。
 * 持久化于 localStorage，启动时与每次变更后应用到 <html>。
 */
const KEY = 'safil_settings_v1'

export const DEFAULTS = {
  theme: 'auto',
  accent: 'blue',
  shape: 'round',
  refraction: true,
  pressStretch: true,
}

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
  // 折射开关是官方属性，放 <html> 才能同时作用于菜单等页面外浮层
  if (s.refraction) el.removeAttribute('data-glisse-refraction')
  else el.setAttribute('data-glisse-refraction', 'off')
  // 按压弹性：normal 为默认（按压拉伸跟随指针），none 关闭该效果
  el.style.setProperty('--lg-press-stretch', s.pressStretch ? 'normal' : 'none')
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
