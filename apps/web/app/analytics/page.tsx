import Link from 'next/link';
import { AdminShell } from '../../components/admin-shell';

const summary = [
  ['124', 'Enterprise metrics', 'Across strategy, execution, and workforce'],
  ['18', 'Active dashboards', 'Shared with leadership teams'],
  ['96%', 'Data health', 'Validated in the last 24 hours'],
  ['7', 'Attention signals', 'Require owner review'],
];

const modules = [
  { href: '/analytics/metrics', icon: '▥', title: 'Metrics catalog', description: 'Define, govern, version, and publish enterprise KPIs.', meta: '124 metrics · 8 categories' },
  { href: '/analytics/dashboards', icon: '▦', title: 'Analytics dashboards', description: 'Compose role-based dashboards using governed KPI widgets.', meta: '18 dashboards · 6 shared' },
  { href: '/analytics/executive', icon: '◫', title: 'Executive dashboards', description: 'Track strategy health, business outcomes, and priority risks.', meta: 'Updated 12 minutes ago' },
  { href: '/analytics/predictive', icon: '⌁', title: 'Predictive analytics', description: 'Surface emerging risks, trends, and forecast scenarios.', meta: '4 models available' },
  { href: '/analytics/decisions', icon: '◇', title: 'Decision intelligence', description: 'Capture decisions, evidence, assumptions, and outcomes.', meta: '21 open decisions' },
  { href: '/analytics/insights', icon: '✦', title: 'Enterprise insights', description: 'Review AI-assisted insights across the operating model.', meta: '9 new insights' },
];

export default function AnalyticsPage() {
  return (
    <AdminShell
      title="Enterprise Analytics"
      subtitle="Unified metrics, KPI snapshots, aggregations, and decision-ready dashboards."
      action={<Link className="buttonLink" href="/analytics/dashboards">Open dashboards</Link>}
    >
      <section className="moduleHero analyticsHero">
        <div>
          <span className="moduleEyebrow">Analytics operating layer</span>
          <h2>Turn trusted data into focused action</h2>
          <p>Connect strategy, execution, workforce, and governance data through one auditable analytics foundation.</p>
        </div>
        <div className="heroStatus"><span className="statusDot healthy" /> Platform healthy</div>
      </section>

      <div className="modernStats">
        {summary.map(([value, label, note]) => (
          <article className="modernStatCard" key={label}>
            <span>{label}</span><strong>{value}</strong><small>{note}</small>
          </article>
        ))}
      </div>

      <section className="moduleSection">
        <div className="sectionTitleRow"><div><h2>Analytics workspace</h2><p>Explore the capabilities available to your organization.</p></div><span className="subtleBadge">Live workspace</span></div>
        <div className="featureCardGrid">
          {modules.map((module) => (
            <Link className="featureCard" href={module.href} key={module.href}>
              <span className="featureIcon">{module.icon}</span>
              <div><h3>{module.title}</h3><p>{module.description}</p><small>{module.meta}</small></div>
              <b>↗</b>
            </Link>
          ))}
        </div>
      </section>

      <div className="twoColumnModules">
        <section className="modulePanel"><div className="sectionTitleRow"><div><h2>Data operations</h2><p>Current processing and quality status.</p></div></div>
          <div className="activityList">
            <div><span className="activityIcon success">✓</span><div><strong>Daily KPI aggregation completed</strong><small>12,486 records processed · 08:15</small></div><span className="statusPill success">Completed</span></div>
            <div><span className="activityIcon">↻</span><div><strong>Workforce capacity snapshot</strong><small>Processing organization and team dimensions</small></div><span className="statusPill info">Running</span></div>
            <div><span className="activityIcon warning">!</span><div><strong>Finance connector requires review</strong><small>Last successful synchronization was 18 hours ago</small></div><span className="statusPill warning">Attention</span></div>
          </div>
        </section>
        <section className="modulePanel"><div className="sectionTitleRow"><div><h2>Governance health</h2><p>Coverage across published analytics assets.</p></div></div>
          <div className="healthRows">
            <div><span>Metric ownership</span><div><i style={{width:'94%'}} /></div><b>94%</b></div>
            <div><span>Definition completeness</span><div><i style={{width:'88%'}} /></div><b>88%</b></div>
            <div><span>Freshness compliance</span><div><i style={{width:'96%'}} /></div><b>96%</b></div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
