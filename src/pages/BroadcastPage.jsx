import GlassCard from '../components/GlassCard'

/** 广播 / 分析页（复刻旧项目 analysisPage）。历史记录、全维度分析、生肖关联后续迁移。 */
export default function BroadcastPage() {
  return (
    <GlassCard title="广播 / 分析（迁移中）">
      <div className="placeholder-tip">
        <i className="fa-solid fa-chart-line icon" aria-hidden="true" />
        历史开奖记录 · 特码全维度统计
        <br />
        生肖关联 · 遗漏 / 连出分析
        <span className="placeholder-tag">骨架阶段 · 功能待迁移</span>
      </div>
    </GlassCard>
  )
}
