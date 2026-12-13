import { useRef, useState } from 'react'
import { Button, Dialog, Glass, SegmentedControl, Switch, ToolbarTitle } from 'glisse'
import { loadSettings, saveSettings, resetSettings } from '../settings'
import { showToast } from '../ui/Toast'

// 备份涵盖的全部本地存储键（zustand persist + 应用设置）
const EXPORT_KEYS = ['react_gemini_filter', 'safil_settings_v1']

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
 * 外观自定义（主题 / 强调色 / 边角形状）、玻璃效果开关 + 数据管理，
 * 控件均按 Glisse Button / SegmentedControl / Switch / Dialog 规范实现。
 */
export default function ProfilePage() {
  const [settings, setSettings] = useState(loadSettings)
  const [confirmClear, setConfirmClear] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [pendingImport, setPendingImport] = useState(null) // { data, fileName }
  const fileRef = useRef(null)

  const update = (patch) => setSettings(saveSettings(patch))

  const handleExport = () => {
    const data = {}
    let n = 0
    EXPORT_KEYS.forEach((k) => {
      const v = localStorage.getItem(k)
      if (v != null) {
        data[k] = v
        n += 1
      }
    })
    if (!n) {
      showToast('暂无可导出的数据')
      return
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `safil-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    showToast('已导出备份文件')
  }

  const handleImportFile = (file) => {
    if (!file) return
    file
      .text()
      .then((text) => {
        const parsed = JSON.parse(text)
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('bad')
        const data = {}
        EXPORT_KEYS.forEach((k) => {
          if (typeof parsed[k] === 'string') data[k] = parsed[k]
        })
        if (!Object.keys(data).length) throw new Error('empty')
        setPendingImport({ data, fileName: file.name })
      })
      .catch(() => showToast('备份文件格式不正确'))
  }

  const applyImport = () => {
    Object.entries(pendingImport.data).forEach(([k, v]) => localStorage.setItem(k, v))
    location.reload()
  }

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
          <ToolbarTitle title="玻璃效果" />
        </div>
        <div className="settings-body">
          <div className="settings-row">
            <span className="settings-label">
              折射
              <span className="settings-sub">玻璃弯曲背后的内容，关闭可提升性能</span>
            </span>
            <Switch
              aria-label="折射效果"
              checked={settings.refraction}
              onCheckedChange={(v) => update({ refraction: v })}
            />
          </div>
          <div className="settings-row">
            <span className="settings-label">
              按压弹性
              <span className="settings-sub">按压时玻璃拉伸、回弹并跟随指针</span>
            </span>
            <Switch
              aria-label="按压弹性"
              checked={settings.pressStretch}
              onCheckedChange={(v) => update({ pressStretch: v })}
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
              导出本地数据
              <span className="settings-sub">筛选、排除、方案与设置存为 JSON 备份</span>
            </span>
            <Button
              icon={<i className="fa-solid fa-download" aria-hidden="true" />}
              onClick={handleExport}
            >
              导出
            </Button>
          </div>
          <div className="settings-row">
            <span className="settings-label">
              导入备份文件
              <span className="settings-sub">将覆盖当前对应的本地数据</span>
            </span>
            <Button
              icon={<i className="fa-solid fa-upload" aria-hidden="true" />}
              onClick={() => fileRef.current?.click()}
            >
              导入
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(e) => {
                handleImportFile(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </div>
          <div className="settings-row">
            <span className="settings-label">
              恢复默认外观与玻璃设置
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

      <Dialog
        open={pendingImport != null}
        onOpenChange={(o) => {
          if (!o) setPendingImport(null)
        }}
        title="确认导入数据"
        description={`将用「${pendingImport?.fileName ?? ''}」覆盖当前对应的本地数据，导入后页面会重新加载。`}
        actions={
          <>
            <Button onClick={() => setPendingImport(null)}>取消</Button>
            <Button variant="filled" onClick={applyImport}>
              导入
            </Button>
          </>
        }
      />
    </div>
  )
}
