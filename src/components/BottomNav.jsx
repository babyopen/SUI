import { TabBar } from 'glisse'

/**
 * 底部主导航（4 项：主页 / 广播 / 资料 / 设置）。
 * 使用 Glisse <TabBar> 实现 iOS 26 液态玻璃标签栏：
 * 选中态在项之间弹性滑动，按住/拖动时抬升为透镜并折射背景。
 * value 受控，由父组件 App 管理当前页面。
 */
const NAV_ITEMS = [
  { value: 'home', label: '主页', icon: <i className="fa-solid fa-house" aria-hidden="true" /> },
  { value: 'broadcast', label: '广播', icon: <i className="fa-solid fa-broadcast-tower" aria-hidden="true" /> },
  { value: 'resource', label: '资料', icon: <i className="fa-solid fa-book" aria-hidden="true" /> },
  { value: 'profile', label: '设置', icon: <i className="fa-solid fa-gear" aria-hidden="true" /> },
]

export default function BottomNav({ value, onChange }) {
  return (
    <div className="bottom-nav">
      <TabBar
        aria-label="主导航"
        items={NAV_ITEMS}
        value={value}
        onValueChange={onChange}
      />
    </div>
  )
}
