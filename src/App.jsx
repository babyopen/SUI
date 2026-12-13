import { useState } from 'react'
import TopBar from './components/TopBar'
import BottomNav from './components/BottomNav'
import QuickNav from './components/QuickNav'
import HomePage from './pages/HomePage'
import BroadcastPage from './pages/BroadcastPage'
import ResourcePage from './pages/ResourcePage'
import ProfilePage from './pages/ProfilePage'
import ToastHost from './ui/Toast'

/**
 * 应用根组件。
 * 职责：组合布局骨架 + 管理当前页面 / 快捷导航展开状态。
 * 复刻旧项目行为：顶部结果栏仅在主页显示；底部 4 项导航切换页面。
 *
 * data-glisse-backdrop 标记整个应用外壳，使底部导航 / 卡片的液态玻璃
 * 能够折射其后方的页面内容（Glisse refraction 的必要前提）。
 */
const PAGES = {
  home: HomePage,
  broadcast: BroadcastPage,
  resource: ResourcePage,
  profile: ProfilePage,
}

export default function App() {
  const [tab, setTab] = useState('home')
  const [navExpanded, setNavExpanded] = useState(false)

  const isHome = tab === 'home'
  const Page = PAGES[tab] || HomePage

  return (
    <div className="app-shell" data-glisse-backdrop>
      {isHome && <TopBar />}

      <main className={`body-box ${isHome ? '' : 'no-top'}`}>
        <div className="page-panel active">
          <Page onNavigate={setTab} />
        </div>
      </main>

      <div className="bottom-nav-wrapper">
        <BottomNav value={tab} onChange={setTab} />
        <QuickNav
          expanded={navExpanded}
          onToggle={setNavExpanded}
          onNavigate={setTab}
          visible={isHome}
        />
      </div>

      <ToastHost />
    </div>
  )
}
