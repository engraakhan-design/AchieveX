import Link from 'next/link';
import { AdminShell } from '../../../components/admin-shell';

const dashboards = [
  ['Executive strategy review', 'Leadership', '12 widgets', 'Updated 12 min ago'],
  ['Portfolio delivery health', 'PMO', '9 widgets', 'Updated 1 hour ago'],
  ['Workforce capacity overview', 'People Operations', '8 widgets', 'Updated 3 hours ago'],
];

export default function DashboardsPage() {
  return (
    <AdminShell title="Analytics Dashboards" subtitle="Compose role-based dashboards using governed KPI widgets and shared layouts." action={<button className="buttonLink">Create dashboard</button>}>
      <section className="dashboardWelcome"><div><span className="moduleEyebrow">Dashboard studio</span><h2>Build focused views for every decision-maker</h2><p>Start from a governed template or compose a dashboard from approved metrics and analytics widgets.</p><div><button className="buttonLink">Create from template</button><button className="secondary">Start blank</button></div></div><div className="dashboardPreview"><span>Executive overview</span><div className="previewGrid"><i /><i /><i /><i className="wide" /></div></div></section>

      <div className="modernStats compactStats"><article className="modernStatCard"><span>Dashboards</span><strong>18</strong><small>12 active this month</small></article><article className="modernStatCard"><span>Shared views</span><strong>6</strong><small>Across leadership teams</small></article><article className="modernStatCard"><span>Available widgets</span><strong>32</strong><small>From governed metrics</small></article><article className="modernStatCard"><span>Monthly viewers</span><strong>146</strong><small>+18% from last month</small></article></div>

      <section className="moduleSection"><div className="sectionTitleRow"><div><h2>Recently viewed</h2><p>Continue working with your most relevant dashboards.</p></div><Link href="/analytics/executive">View executive dashboards</Link></div><div className="dashboardCardGrid">{dashboards.map(([name, owner, widgets, updated], index) => <article className="dashboardCard" key={name}><div className={`dashboardThumbnail thumb${index+1}`}><span>▦</span><div><i /><i /><i /></div></div><div className="dashboardCardBody"><div><h3>{name}</h3><p>{owner}</p></div><button>•••</button></div><footer><span>{widgets}</span><span>{updated}</span></footer></article>)}</div></section>

      <section className="modulePanel"><div className="sectionTitleRow"><div><h2>Dashboard templates</h2><p>Accelerate setup with curated enterprise layouts.</p></div><button className="secondary">Browse all templates</button></div><div className="templateRows"><div><span className="templateIcon">◎</span><div><strong>Strategy execution</strong><small>Objectives, progress, alignment, risks, and check-in health</small></div><button>Use template</button></div><div><span className="templateIcon">▣</span><div><strong>Portfolio performance</strong><small>Delivery confidence, milestones, capacity, cost, and dependencies</small></div><button>Use template</button></div><div><span className="templateIcon">◉</span><div><strong>Workforce intelligence</strong><small>Capacity, utilization, allocation, skills, and organizational health</small></div><button>Use template</button></div></div></section>
    </AdminShell>
  );
}
