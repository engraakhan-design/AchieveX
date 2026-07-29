'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AdminShell } from '../../../components/admin-shell';
import { api } from '../../../lib/api';

type Provider = {
  id: string;
  name: string;
  type: string;
  status: 'DRAFT' | 'ACTIVE' | 'DISABLED' | 'DEPRECATED';
  endpoint?: string | null;
  credentialRef?: string | null;
  models?: Model[];
};

type Model = {
  id: string;
  providerId: string;
  name: string;
  externalId: string;
  capabilities: string[];
  contextWindow?: number | null;
  maxOutputTokens?: number | null;
  inputCostPerMillion?: number | null;
  outputCostPerMillion?: number | null;
  status: 'DRAFT' | 'ACTIVE' | 'DISABLED' | 'DEPRECATED';
  provider?: Provider;
};

type Dashboard = {
  activeProviders: number;
  activeModels: number;
  publishedPrompts: number;
  totalExecutions: number;
  totalTokens: number;
  estimatedCost: number;
  currency: string;
};

type ProviderForm = {
  id?: string;
  name: string;
  type: string;
  status: Provider['status'];
  endpoint: string;
  credentialRef: string;
};

type ModelForm = {
  id?: string;
  providerId: string;
  name: string;
  externalId: string;
  status: Model['status'];
  capabilities: string;
  contextWindow: string;
  maxOutputTokens: string;
  inputCostPerMillion: string;
  outputCostPerMillion: string;
};

const blankProvider: ProviderForm = {
  name: '',
  type: 'OPENAI_COMPATIBLE',
  status: 'ACTIVE',
  endpoint: 'https://api.openai.com/v1',
  credentialRef: 'OPENAI_API_KEY',
};

const blankModel: ModelForm = {
  providerId: '',
  name: '',
  externalId: '',
  status: 'ACTIVE',
  capabilities: 'CHAT,TEXT_GENERATION',
  contextWindow: '128000',
  maxOutputTokens: '4096',
  inputCostPerMillion: '0',
  outputCostPerMillion: '0',
};

export default function AIPlatformPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [models, setModels] = useState<Model[]>([]);
  const [dashboard, setDashboard] = useState<Dashboard>({ activeProviders: 0, activeModels: 0, publishedPrompts: 0, totalExecutions: 0, totalTokens: 0, estimatedCost: 0, currency: 'USD' });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [providerForm, setProviderForm] = useState<ProviderForm>(blankProvider);
  const [modelForm, setModelForm] = useState<ModelForm>(blankModel);
  const [modal, setModal] = useState<'provider' | 'model' | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [testingId, setTestingId] = useState<string | null>(null);

  const activeProviders = useMemo(() => providers.filter((item) => item.status === 'ACTIVE'), [providers]);
  const activeModels = useMemo(() => models.filter((item) => item.status === 'ACTIVE'), [models]);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [providerRows, modelRows, summary] = await Promise.all([
        api<Provider[]>('/ai-platform/providers'),
        api<Model[]>('/ai-platform/models'),
        api<Dashboard>('/ai-platform/dashboard'),
      ]);
      setProviders(providerRows);
      setModels(modelRows);
      setDashboard(summary);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load AI administration.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  function openNewProvider() {
    setProviderForm(blankProvider);
    setError('');
    setModal('provider');
  }

  function openEditProvider(provider: Provider) {
    setProviderForm({
      id: provider.id,
      name: provider.name,
      type: provider.type,
      status: provider.status,
      endpoint: provider.endpoint ?? '',
      credentialRef: provider.credentialRef ?? '',
    });
    setError('');
    setModal('provider');
  }

  function openNewModel(providerId = providers[0]?.id ?? '') {
    setModelForm({ ...blankModel, providerId });
    setError('');
    setModal('model');
  }

  function openEditModel(model: Model) {
    setModelForm({
      id: model.id,
      providerId: model.providerId,
      name: model.name,
      externalId: model.externalId,
      status: model.status,
      capabilities: model.capabilities.join(','),
      contextWindow: model.contextWindow?.toString() ?? '',
      maxOutputTokens: model.maxOutputTokens?.toString() ?? '',
      inputCostPerMillion: model.inputCostPerMillion?.toString() ?? '0',
      outputCostPerMillion: model.outputCostPerMillion?.toString() ?? '0',
    });
    setError('');
    setModal('model');
  }

  async function saveProvider(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    try {
      const payload = {
        name: providerForm.name.trim(), type: providerForm.type, status: providerForm.status,
        endpoint: providerForm.endpoint.trim() || undefined,
        credentialRef: providerForm.credentialRef.trim() || undefined,
        configuration: { endpoint: providerForm.endpoint.trim() || undefined, credentialRef: providerForm.credentialRef.trim() || undefined },
      };
      if (providerForm.id) await api(`/ai-platform/providers/${providerForm.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      else await api('/ai-platform/providers', { method: 'POST', body: JSON.stringify(payload) });
      setModal(null); setNotice(providerForm.id ? 'Provider updated successfully.' : 'Provider added successfully.');
      await load();
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to save provider.'); }
    finally { setBusy(false); }
  }

  async function saveModel(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    try {
      const payload = {
        providerId: modelForm.providerId, name: modelForm.name.trim(), externalId: modelForm.externalId.trim(), status: modelForm.status,
        capabilities: modelForm.capabilities.split(',').map((value) => value.trim()).filter(Boolean),
        contextWindow: modelForm.contextWindow ? Number(modelForm.contextWindow) : undefined,
        maxOutputTokens: modelForm.maxOutputTokens ? Number(modelForm.maxOutputTokens) : undefined,
        inputCostPerMillion: modelForm.inputCostPerMillion ? Number(modelForm.inputCostPerMillion) : undefined,
        outputCostPerMillion: modelForm.outputCostPerMillion ? Number(modelForm.outputCostPerMillion) : undefined,
      };
      if (modelForm.id) await api(`/ai-platform/models/${modelForm.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      else await api('/ai-platform/models', { method: 'POST', body: JSON.stringify(payload) });
      setModal(null); setNotice(modelForm.id ? 'Model updated successfully.' : 'Model activated successfully.');
      await load();
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to save model.'); }
    finally { setBusy(false); }
  }

  async function changeProviderStatus(provider: Provider) {
    const status = provider.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    try { await api(`/ai-platform/providers/${provider.id}`, { method: 'PATCH', body: JSON.stringify({ status }) }); setNotice(`Provider ${status.toLowerCase()}.`); await load(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to change provider status.'); }
  }

  async function changeModelStatus(model: Model) {
    const status = model.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    try { await api(`/ai-platform/models/${model.id}`, { method: 'PATCH', body: JSON.stringify({ status }) }); setNotice(`Model ${status.toLowerCase()}.`); await load(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to change model status.'); }
  }

  async function removeProvider(provider: Provider) {
    if (!window.confirm(`Delete provider “${provider.name}”? This is allowed only when it has no execution history.`)) return;
    try { await api(`/ai-platform/providers/${provider.id}`, { method: 'DELETE' }); setNotice('Provider deleted.'); await load(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to delete provider.'); }
  }

  async function removeModel(model: Model) {
    if (!window.confirm(`Delete model “${model.name}”?`)) return;
    try { await api(`/ai-platform/models/${model.id}`, { method: 'DELETE' }); setNotice('Model deleted.'); await load(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to delete model.'); }
  }

  async function testProvider(provider: Provider) {
    setTestingId(provider.id); setError('');
    try {
      const result = await api<{ healthy: boolean; detail: string; credentialConfigured: boolean; credentialRef?: string; latencyMs: number }>(`/ai-platform/providers/${provider.id}/test`, { method: 'POST' });
      setNotice(`${result.healthy ? 'Configuration accepted' : 'Configuration failed'} · ${result.detail} · ${result.credentialConfigured ? 'credential found' : `credential ${result.credentialRef ?? ''} is missing`} · ${result.latencyMs} ms`);
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Connection test failed.'); }
    finally { setTestingId(null); }
  }

  return (
    <AdminShell title="Enterprise AI Platform" subtitle="Manage providers, models, credentials, lifecycle status, usage, and governed execution." action={<button className="buttonLink" onClick={openNewProvider}>Add provider</button>}>
      <section className="moduleHero aiPlatformHero"><div><span className="moduleEyebrow">Governed AI foundation</span><h2>One functional control plane for enterprise AI</h2><p>Add and edit providers, register models, map secure environment variables, and control activation without changing source code.</p></div><div className="heroStatus"><span className={`statusDot ${activeModels.length ? 'healthy' : 'warning'}`} />{activeModels.length ? 'Copilot ready' : 'Model configuration required'}</div></section>

      {notice && <div className="successBanner">{notice}<button onClick={() => setNotice('')}>×</button></div>}
      {error && <div className="formError">{error}</div>}

      <div className="modernStats compactStats"><article className="modernStatCard"><span>Active providers</span><strong>{dashboard.activeProviders}</strong><small>{providers.length} registered</small></article><article className="modernStatCard"><span>Active models</span><strong>{dashboard.activeModels}</strong><small>{models.length} registered</small></article><article className="modernStatCard"><span>Total executions</span><strong>{dashboard.totalExecutions.toLocaleString()}</strong><small>{dashboard.totalTokens.toLocaleString()} tokens</small></article><article className="modernStatCard"><span>Estimated cost</span><strong>{dashboard.currency} {Number(dashboard.estimatedCost).toFixed(2)}</strong><small>Gateway-recorded usage</small></article></div>

      <section className="modulePanel"><div className="sectionTitleRow"><div><h2>Provider registry</h2><p>Tenant-scoped provider connections. Secret values remain in Hostinger environment variables.</p></div><button className="secondary" onClick={openNewProvider}>Add provider</button></div>
        {loading ? <div className="emptyState">Loading providers…</div> : providers.length === 0 ? <div className="emptyState"><strong>No provider configured</strong><p>Add a provider, map its credential variable, then register a model.</p><button onClick={openNewProvider}>Add first provider</button></div> : <div className="providerAdminList">{providers.map((provider) => <article key={provider.id}><div className="providerLogo">{provider.name.slice(0, 1).toUpperCase()}</div><div className="providerIdentity"><h3>{provider.name}</h3><p>{provider.type.replaceAll('_', ' ')} · {provider.endpoint || 'Default endpoint'}</p><small>Credential: {provider.credentialRef || 'Not mapped'}</small></div><span className={`statusPill ${provider.status === 'ACTIVE' ? 'success' : 'warning'}`}>{provider.status}</span><span className="modelCount">{models.filter((model) => model.providerId === provider.id).length} models</span><div className="adminRowActions"><button onClick={() => void testProvider(provider)} disabled={testingId === provider.id}>{testingId === provider.id ? 'Testing…' : 'Test'}</button><button onClick={() => openNewModel(provider.id)}>Add model</button><button onClick={() => openEditProvider(provider)}>Edit</button><button onClick={() => void changeProviderStatus(provider)}>{provider.status === 'ACTIVE' ? 'Disable' : 'Enable'}</button><button className="dangerText" onClick={() => void removeProvider(provider)}>Delete</button></div></article>)}</div>}
      </section>

      <section className="modulePanel"><div className="sectionTitleRow"><div><h2>Model registry</h2><p>Models available to the execution gateway and Enterprise AI Copilot.</p></div><button className="secondary" onClick={() => openNewModel()} disabled={!providers.length}>Add model</button></div>
        {!models.length ? <div className="emptyState"><strong>No models registered</strong><p>Create at least one active model to remove the Copilot configuration warning.</p></div> : <div className="modelAdminTable"><div className="modelAdminHead"><span>Model</span><span>Provider</span><span>Capabilities</span><span>Context</span><span>Status</span><span>Actions</span></div>{models.map((model) => <div className="modelAdminRow" key={model.id}><div><strong>{model.name}</strong><small>{model.externalId}</small></div><span>{model.provider?.name ?? providers.find((provider) => provider.id === model.providerId)?.name ?? '—'}</span><span>{model.capabilities.join(', ') || '—'}</span><span>{model.contextWindow?.toLocaleString() ?? '—'}</span><span className={`statusPill ${model.status === 'ACTIVE' ? 'success' : 'warning'}`}>{model.status}</span><div className="adminRowActions"><button onClick={() => openEditModel(model)}>Edit</button><button onClick={() => void changeModelStatus(model)}>{model.status === 'ACTIVE' ? 'Disable' : 'Enable'}</button><button className="dangerText" onClick={() => void removeModel(model)}>Delete</button></div></div>)}</div>}
      </section>

      <div className="twoColumnModules"><section className="modulePanel"><div className="sectionTitleRow"><div><h2>Configuration readiness</h2><p>Requirements for live Copilot routing.</p></div></div><ul className="governanceList"><li><span>{activeProviders.length ? '✓' : '!'}</span> At least one active provider</li><li><span>{activeModels.length ? '✓' : '!'}</span> At least one active model</li><li><span>✓</span> Tenant isolation and audit enabled</li><li><span>✓</span> Environment-variable credential mapping</li></ul></section><section className="modulePanel"><div className="sectionTitleRow"><div><h2>Next action</h2><p>Validate the configuration through Copilot.</p></div></div><p className="panelCopy">After a provider credential is available in Hostinger and an active model is registered, start a new Copilot conversation.</p><Link className="buttonLink" href="/ai">Open Enterprise AI Copilot</Link></section></div>

      {modal && <div className="aiAdminModalBackdrop" onMouseDown={() => !busy && setModal(null)}><section className="aiAdminModal" onMouseDown={(event) => event.stopPropagation()}><header><div><span className="moduleEyebrow">AI administration</span><h2>{modal === 'provider' ? `${providerForm.id ? 'Edit' : 'Add'} provider` : `${modelForm.id ? 'Edit' : 'Add'} model`}</h2></div><button onClick={() => setModal(null)} disabled={busy}>×</button></header>
        {modal === 'provider' ? <form className="enterpriseForm" onSubmit={saveProvider}><label>Provider name<input required value={providerForm.name} onChange={(event) => setProviderForm({ ...providerForm, name: event.target.value })} placeholder="OpenAI production" /></label><div className="formGridTwo"><label>Provider type<select value={providerForm.type} onChange={(event) => setProviderForm({ ...providerForm, type: event.target.value })}><option value="OPENAI_COMPATIBLE">OpenAI compatible</option><option value="OPENAI">OpenAI</option><option value="AZURE_OPENAI">Azure OpenAI</option><option value="ANTHROPIC">Anthropic</option><option value="GOOGLE_GEMINI">Google Gemini</option><option value="OLLAMA">Ollama</option></select></label><label>Status<select value={providerForm.status} onChange={(event) => setProviderForm({ ...providerForm, status: event.target.value as Provider['status'] })}><option value="ACTIVE">Active</option><option value="DRAFT">Draft</option><option value="DISABLED">Disabled</option><option value="DEPRECATED">Deprecated</option></select></label></div><label>API endpoint<input value={providerForm.endpoint} onChange={(event) => setProviderForm({ ...providerForm, endpoint: event.target.value })} placeholder="https://api.openai.com/v1" /></label><label>Credential environment-variable name<input value={providerForm.credentialRef} onChange={(event) => setProviderForm({ ...providerForm, credentialRef: event.target.value })} placeholder="OPENAI_API_KEY" /><small>Enter only the variable name. Store the secret value in Hostinger.</small></label><footer><button type="button" className="secondary" onClick={() => setModal(null)}>Cancel</button><button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save provider'}</button></footer></form> : <form className="enterpriseForm" onSubmit={saveModel}><label>Provider<select required value={modelForm.providerId} onChange={(event) => setModelForm({ ...modelForm, providerId: event.target.value })}><option value="">Select provider</option>{providers.map((provider) => <option key={provider.id} value={provider.id}>{provider.name}</option>)}</select></label><div className="formGridTwo"><label>Display name<input required value={modelForm.name} onChange={(event) => setModelForm({ ...modelForm, name: event.target.value })} placeholder="GPT 4.1 Mini" /></label><label>External model ID<input required value={modelForm.externalId} onChange={(event) => setModelForm({ ...modelForm, externalId: event.target.value })} placeholder="gpt-4.1-mini" /></label></div><label>Capabilities<input value={modelForm.capabilities} onChange={(event) => setModelForm({ ...modelForm, capabilities: event.target.value })} placeholder="CHAT,TEXT_GENERATION" /><small>Comma-separated values.</small></label><div className="formGridTwo"><label>Context window<input type="number" min="1" value={modelForm.contextWindow} onChange={(event) => setModelForm({ ...modelForm, contextWindow: event.target.value })} /></label><label>Maximum output tokens<input type="number" min="1" value={modelForm.maxOutputTokens} onChange={(event) => setModelForm({ ...modelForm, maxOutputTokens: event.target.value })} /></label></div><div className="formGridTwo"><label>Input cost / 1M tokens<input type="number" min="0" step="0.0001" value={modelForm.inputCostPerMillion} onChange={(event) => setModelForm({ ...modelForm, inputCostPerMillion: event.target.value })} /></label><label>Output cost / 1M tokens<input type="number" min="0" step="0.0001" value={modelForm.outputCostPerMillion} onChange={(event) => setModelForm({ ...modelForm, outputCostPerMillion: event.target.value })} /></label></div><label>Status<select value={modelForm.status} onChange={(event) => setModelForm({ ...modelForm, status: event.target.value as Model['status'] })}><option value="ACTIVE">Active</option><option value="DRAFT">Draft</option><option value="DISABLED">Disabled</option><option value="DEPRECATED">Deprecated</option></select></label><footer><button type="button" className="secondary" onClick={() => setModal(null)}>Cancel</button><button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save model'}</button></footer></form>}
      </section></div>}
    </AdminShell>
  );
}
