import type { LucideIcon } from 'lucide-react'

type MetricCardProps = {
  title: string
  value: string
  change: string
  description: string
  icon: LucideIcon
  tone: 'blue' | 'green' | 'orange' | 'purple'
  positive?: boolean
}

export default function MetricCard({
  title,
  value,
  change,
  description,
  icon: Icon,
  tone,
  positive = true,
}: MetricCardProps) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span className="metric-title">{title}</span>
        <div className={`metric-icon ${tone}`}>
          <Icon size={20} />
        </div>
      </div>

      <div className="metric-value">{value}</div>

      <div className="metric-footer">
        <span className={`metric-change ${positive ? 'positive' : 'negative'}`}>
          {change}
        </span>
        <span className="metric-description">{description}</span>
      </div>
    </article>
  )
}