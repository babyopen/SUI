import GlassCard from '../components/GlassCard'

/** 资料页（复刻旧项目 randomPage）。算法预测 / Giong / 终极算法 / 回测追踪后续迁移。 */
export default function ResourcePage() {
  return (
    <GlassCard title="资料（迁移中）">
      <div className="placeholder-tip">
        <i className="fa-solid fa-book icon" aria-hidden="true" />
        滑动窗口预测 · Giong 频率评级
        <br />
        终极算法 · 回测追踪
        <span className="placeholder-tag">骨架阶段 · 功能待迁移</span>
      </div>
    </GlassCard>
  )
}
