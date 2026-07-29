import Link from 'next/link';
import { AdminShell } from '../../../components/admin-shell';

const metrics = [
  ['Revenue growth', 'Financial', 'Monthly', 'Healthy', 'Finance'],
  ['Objective completion', 'Strategy', 'Weekly', 'Healthy', 'Strategy Office'],
  ['Portfolio delivery confidence', 'Execution', 'Weekly', 'Attention', 'PMO'],
  ['Employee capacity utilization', 'Workforce', 'Daily', 'Healthy', 'People Operations'],
  ['Customer health score', 'Customer', 'Daily', 'Healthy', 'Customer Success'],
  ['Critical risk exposure', 'Governance', 'Daily', 'Attention', 'Risk Office'],
];

export default function MetricsPage() {
  return (
    <AdminShell title="Metrics Catalog" subtitle="Define, version, publish, calculate, and explore trusted enterprise KPIs." action={<button className="buttonLink">Create metric</button>}>
      <div className="modernStats compactStats">
        <article className="modernStatCard"><span>Published metrics</span><strong>124</strong><small>+8 this quarter</small></article>
        <article className="modernStatCard"><span>Metric owners</span><strong>37</strong><small>Across 11 functions</small></article>
        <article className="modernStatCard"><span>Calculation health</span><strong>96%</strong><small>119 metrics current</small></article>
        <article className="modernStatCard"><span>Draft definitions</span><strong>12</strong><small>Awaiting governance review</small></article>
      </div>

      <section className="modulePanel">
        <div className="catalogToolbar">
          <div className="catalogSearch"><span>⌕</span><input aria-label="Search metrics" placeholder="Search metrics, owners, or categories" /></div>
          <select aria-label="Category"><option>All categories</option><option>Strategy</option><option>Financial</option><option>Execution</option><option>Workforce</option></select>
          <select aria-label="Status"><option>All statuses</option><option>Healthy</option><option>Attention</option><option>Draft</option></select>
          <button className="secondary">Filters</button>
        </div>

        <div className="enterpriseTableWrap">
          <table className="enterpriseTable">
            <thead><tr><th>Metric</th><th>Category</th><th>Cadence</th><th>Status</th><th>Owner</th><th /></tr></thead>
            <tbody>{metrics.map(([name, category, cadence, status, owner]) => (
              <tr key={name}><td><strong>{name}</strong><small>Version 1.0 · Governed definition</small></td><td><span className="subtleBadge">{category}</span></td><td>{cadence}</td><td><span className={`statusPill ${status === 'Healthy' ? 'success' : 'warning'}`}>{status}</span></td><td>{owner}</td><td><button className="tableAction">•••</button></td></tr>
            ))}</tbody>
          </table>
        </div>
        <div className="tableFooter"><span>Showing 6 of 124 metrics</span><div><button disabled>Previous</button><button>Next</button></div></div>
      </section>

      <div className="twoColumnModules">
        <section className="modulePanel"><div className="sectionTitleRow"><div><h2>Metric governance</h2><p>Definition and ownership standards.</p></div><Link href="/settings/governance">Manage</Link></div><div className="healthRows"><div><span>Assigned owners</span><div><i style={{width:'97%'}} /></div><b>97%</b></div><div><span>Approved definitions</span><div><i style={{width:'91%'}} /></div><b>91%</b></div><div><span>Documented lineage</span><div><i style={{width:'84%'}} /></div><b>84%</b></div></div></section>
        <section className="modulePanel"><div className="sectionTitleRow"><div><h2>Quick actions</h2><p>Common catalog activities.</p></div></div><div className="quickActionGrid"><button><span>＋</span><strong>Define metric</strong><small>Create a governed KPI</small></button><button><span>⇩</span><strong>Import definitions</strong><small>Upload a structured catalog</small></button><button><span>✓</span><strong>Review drafts</strong><small>12 awaiting approval</small></button><button><span>↗</span><strong>Explore snapshots</strong><small>Inspect calculated values</small></button></div></section>
      </div>
    </AdminShell>
  );
}
