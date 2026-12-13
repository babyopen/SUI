import { Glass } from 'glisse'

/**
 * 通用玻璃卡片容器。
 * 玻璃质感由 Glisse <Glass> 提供；布局 / 内边距由 global.css 的 .card-* 类负责。
 * 业务模块迁移时可直接复用此组件承载内容。
 */
export default function GlassCard({ children, className = '', style, title }) {
  return (
    <section className={`card-section ${className}`}>
      {title != null && <h2 className="card-section-title">{title}</h2>}
      <Glass
        variant="regular"
        style={{
          borderRadius: 'var(--radius-lg)',
          '--lg-blur': '20px',
          '--lg-rim-shine': '0.3',
          ...style,
        }}
      >
        <div className="card-body">{children}</div>
      </Glass>
    </section>
  )
}
