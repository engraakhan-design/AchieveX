import Link from 'next/link';
import { AdminShell } from '../../../components/admin-shell';

const providers = [
  ['Azure OpenAI', 'Enterprise production', 'Connected', '4 models'],
  ['OpenAI', 'Innovation workspace', 'Connected', '3 models'],
  ['Anthropic', 'Evaluation environment', 'Review', '2 models'],
];

const capabilities = [
  ['Provider registry', 'Configure tenant-scoped providers, endpoints, credentials, and lifecycle status.', '3 providers'],
  ['Model registry', 'Manage capabilities, context limits, routing metadata, and model pricing.', '9 models'],
  ['Prompt library', 'Version, approve, publish, and roll back reusable enterprise prompts.', '28 prompts'],
  ['Execution gateway', 'Route governed requests through policy, safety, audit, and accounting.', 'Healthy'],
  ['Usage & cost', 'Analyze tokens and estimated spend by tenant, model, provider, and module.', '$1,842 MTD'],
  ['AI audit', 'Trace correlation IDs, outcomes, latency, and optional redacted content.', '12,486 events'],
];

export default function AIPlatformPage() {
  return (
    <AdminShell title="Enterprise AI Platform" subtitle="Operate a provider-agnostic, tenant-aware, and auditable AI foundation for every AchieveX domain." action={<button className="buttonLink">Add provider</button>}>
      <section className="moduleHero aiPlatformHero"><div><span className="moduleEyebrow">Governed AI foundation</span><h2>One control plane for every enterprise AI capability</h2><p>Manage providers, models, prompts, routing, cost, safety, and audit from a centralized tenant-aware platform.</p></div><div className="heroStatus"><span className="statusDot healthy" /> Gateway operational</div></section>

      <div className="modernStats compactStats"><article className="modernStatCard"><span>Connected providers</span><strong>3</strong><small>2 production · 1 evaluation</small></article><article className="modernStatCard"><span>Active models</span><strong>9</strong><small>Text, reasoning, and embeddings</small></article><article className="modernStatCard"><span>Requests this month</span><strong>12.5K</strong><small>99.4% successful</small></article><article className="modernStatCard"><span>Estimated cost</span><strong>$1,842</strong><small>72% of monthly budget</small></article></div>

      <section className="modulePanel"><div className="sectionTitleRow"><div><h2>Provider registry</h2><p>Tenant-scoped connections and model availability.</p></div><button className="secondary">Manage credentials</button></div><div className="providerGrid">{providers.map(([name, environment, status, models]) => <article key={name}><div className="providerLogo">{name.slice(0,1)}</div><div><h3>{name}</h3><p>{environment}</p></div><span className={`statusPill ${status === 'Connected' ? 'success' : 'warning'}`}>{status}</span><small>{models}</small><button className="tableAction">•••</button></article>)}</div></section>

      <section className="moduleSection"><div className="sectionTitleRow"><div><h2>Platform capabilities</h2><p>Configure and govern the complete AI operating layer.</p></div></div><div className="featureCardGrid">{capabilities.map(([title, description, meta], index) => <article className="featureCard staticCard" key={title}><span className="featureIcon">{['◉','◇','▤','⇄','▥','✓'][index]}</span><div><h3>{title}</h3><p>{description}</p><small>{meta}</small></div><b>↗</b></article>)}</div></section>

      <div className="twoColumnModules"><section className="modulePanel"><div className="sectionTitleRow"><div><h2>Usage by domain</h2><p>Request distribution this month.</p></div><Link href="/ai">Open Copilot</Link></div><div className="healthRows"><div><span>OKRs & strategy</span><div><i style={{width:'88%'}} /></div><b>5.2K</b></div><div><span>Projects & execution</span><div><i style={{width:'65%'}} /></div><b>3.8K</b></div><div><span>Analytics</span><div><i style={{width:'42%'}} /></div><b>2.4K</b></div><div><span>Workforce</span><div><i style={{width:'20%'}} /></div><b>1.1K</b></div></div></section><section className="modulePanel"><div className="sectionTitleRow"><div><h2>Governance posture</h2><p>Controls enforced through the execution gateway.</p></div><span className="statusPill success">Compliant</span></div><ul className="governanceList"><li><span>✓</span> Tenant isolation enabled</li><li><span>✓</span> Prompt and response audit enabled</li><li><span>✓</span> Sensitive data policy active</li><li><span>✓</span> Provider failover configured</li></ul></section></div>
    </AdminShell>
  );
}
