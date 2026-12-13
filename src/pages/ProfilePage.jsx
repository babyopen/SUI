import { useState } from 'react'
import { Button, Dialog, Glass, SegmentedControl, ToolbarTitle } from 'glisse'
import { loadSettings, saveSettings, resetSettings } from '../settings'
import { showToast } from '../ui/Toast'

const THEME_ITEMS = [
  { value: 'auto', label: '跟随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
]

const ACCENT_ITEMS = [
  { value: 'blue', label: '蓝' },
  { value: 'green', label: '绿' },
  { value: 'orange', label: '橙' },
  { value: 'purple', label: '紫' },
]

const SHAPE_ITEMS = [
  { value: 'round', label: '圆角' },
  { value: 'squircle', label: '超椭圆' },
]

/**
 * 设置页（原「我的」页）。
 * 外观自定义（主题 / 强调色 / 边角形状）+ 数据管理，
 * 控件均按 Glisse Button / SegmentedControl / Dialog 规范实现。
 */
export default function ProfilePage() {
  const [settings, setSettings] = useState(loadSettings)
  const [confirmClear, setConfirmClear] = useState(false)
  const [clearing, setClearing] = useState(false)

  const update = (patch) => setSettings(saveSettings(patch))

  const handleReset = () => {
    setSettings(resetSettings())
    showToast('已恢复默认设置')
  }

  const handleClear = () => {
    setClearing(true)
    // 模拟异步清理，演示 Button 的 loading 态（期间不再接受点击）
    setTimeout(() => {
      localStorage.clear()
      location.reload()
    }, 400)
  }

  return (
    <div className="settings-page">
      <Glass className="card settings-card" variant="regular" style={{ borderRadius: 'var(--radius)' }}>
        <div className="settings-head">
          <ToolbarTitle title="外观" />
        </div>
        <div className="settings-body">
          <div className="settings-row">
            <span className="settings-label">主题模式</span>
            <SegmentedControl
              aria-label="主题模式"
              items={THEME_ITEMS}
              value={settings.theme}
              onValueChange={(v) => update({ theme: v })}
            />
          </div>
          <div className="settings-row">
            <span className="settings-label">强调色</span>
            <SegmentedControl
              aria-label="强调色"
              items={ACCENT_ITEMS}
              value={settings.accent}
              onValueChange={(v) => update({ accent: v })}
            />
          </div>
          <div className="settings-row">
            <span className="settings-label">边角形状</span>
            <SegmentedControl
              aria-label="边角形状"
              items={SHAPE_ITEMS}
              value={settings.shape}
              onValueChange={(v) => update({ shape: v })}
            />
          </div>
        </div>
      </Glass>

      <Glass className="card settings-card" variant="regular" style={{ borderRadius: 'var(--radius)' }}>
        <div className="settings-head">
          <ToolbarTitle title="数据" />
        </div>
        <div className="settings-body">
          <div className="settings-row">
            <span className="settings-label">
              恢复默认外观设置
              <span className="settings-sub">不影响筛选与方案数据</span>
            </span>
            <Button
              tint="var(--lg-fill)"
              icon={<i className="fa-solid fa-arrow-rotate-left" aria-hidden="true" />}
              onClick={handleReset}
            >
              重置设置
            </Button>
          </div>
          <div className="settings-row">
            <span className="settings-label">
              清空全部本地数据
              <span className="settings-sub">筛选、排除与已保存方案将不可恢复</span>
            </span>
            <Button
              destructive
              icon={<i className="fa-solid fa-trash-can" aria-hidden="true" />}
              onClick={() => setConfirmClear(true)}
            >
              清空数据
            </Button>
          </div>
        </div>
      </Glass>

      <Glass className="card settings-card" variant="regular" style={{ borderRadius: 'var(--radius)' }}>
        <div className="settings-head">
          <ToolbarTitle title="关于" />
        </div>
        <div className="settings-body">
          <div className="settings-row">
            <span className="settings-label">
              界面架构
              <span className="settings-sub">React + Glisse（Apple Liquid Glass）1.0.2</span>
            </span>
            <span className="settings-value">v2.7.1</span>
          </div>
        </div>
      </Glass>

      <Dialog
        open={confirmClear}
        onOpenChange={(o) => {
          if (!o) setConfirmClear(false)
        }}
        title="确认清空数据"
        description="将删除所有筛选方案、排除号码与设置，此操作不可恢复。"
        actions={
          <>
            <Button onClick={() => setConfirmClear(false)}>取消</Button>
            <Button destructive loading={clearing} onClick={handleClear}>
              清空
            </Button>
          </>
        }
      />
    </div>
  )
}
