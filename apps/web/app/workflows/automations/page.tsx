import Link from 'next/link';
import { AdminShell } from '../../../components/admin-shell';

const automations = [
  ['At-risk objective escalation', 'Objective status changes to at risk', 'Notify owner and leadership', 'Active', '42 runs'],
  ['Weekly check-in reminder', 'Every Thursday at 09:00', 'Send reminder to key-result owners', 'Active', '318 runs'],
  ['Project approval routing', 'New project submitted', 'Start governed approval workflow', 'Draft', '0 runs'],
];

export default function AutomationStudioPage() {
  return (
    <AdminShell title="Automation Studio" subtitle="Design governed event-driven automations with auditable triggers, conditions, and actions." action={<button className="buttonLink">Create automation</button>}>
      <div className="modernStats compactStats"><article className="modernStatCard"><span>Active automations</span><strong>14</strong><small>Across 6 business domains</small></article><article className="modernStatCard"><span>Runs this month</span><strong>1,284</strong><small>98.7% completed successfully</small></article><article className="modernStatCard"><span>Time saved</span><strong>186h</strong><small>Estimated monthly impact</small></article><article className="modernStatCard"><span>Requires attention</span><strong>2</strong><small>Failed or paused workflows</small></article></div>

      <section className="automationBuilder modulePanel"><div className="sectionTitleRow"><div><h2>Build an automation</h2><p>Create a governed flow using three controlled steps.</p></div><span className="subtleBadge">No arbitrary code execution</span></div><div className="automationFlow"><article><span>1</span><div><small>TRIGGER</small><h3>Choose an event</h3><p>Select the business event that starts this automation.</p></div><button>Configure</button></article><b>→</b><article><span>2</span><div><small>CONDITIONS</small><h3>Define rules</h3><p>Apply filters and policy-aware matching conditions.</p></div><button>Configure</button></article><b>→</b><article><span>3</span><div><small>ACTIONS</small><h3>Select outcomes</h3><p>Notify users, create work, or invoke approved services.</p></div><button>Configure</button></article></div></section>

      <section className="modulePanel"><div className="sectionTitleRow"><div><h2>Automations</h2><p>Monitor, edit, test, and govern your organization’s automation library.</p></div><div className="inlineActions"><button className="secondary">Execution history</button><button className="secondary">Filter</button></div></div><div className="automationList">{automations.map(([name, trigger, action, status, runs]) => <article key={name}><span className={`automationState ${status === 'Active' ? 'active' : ''}`}>⚡</span><div className="automationIdentity"><strong>{name}</strong><small>{trigger}</small></div><div><small>Action</small><strong>{action}</strong></div><span className={`statusPill ${status === 'Active' ? 'success' : 'neutral'}`}>{status}</span><span>{runs}</span><button className="tableAction">•••</button></article>)}</div></section>

      <div className="twoColumnModules"><section className="modulePanel"><div className="sectionTitleRow"><div><h2>Execution health</h2><p>Performance over the last 30 days.</p></div></div><div className="healthRows"><div><span>Successful runs</span><div><i style={{width:'98.7%'}} /></div><b>98.7%</b></div><div><span>Average processing time</span><div><i style={{width:'76%'}} /></div><b>1.8s</b></div><div><span>Policy compliance</span><div><i style={{width:'100%'}} /></div><b>100%</b></div></div></section><section className="modulePanel"><div className="sectionTitleRow"><div><h2>Execution governance</h2><p>Controls applied to every published automation.</p></div><Link href="/settings/governance">View governance</Link></div><ul className="governanceList"><li><span>✓</span> Published versions are immutable</li><li><span>✓</span> Dry runs preview matched conditions</li><li><span>✓</span> Every execution is fully auditable</li><li><span>✓</span> Actions use approved service contracts</li></ul></section></div>
    </AdminShell>
  );
}
