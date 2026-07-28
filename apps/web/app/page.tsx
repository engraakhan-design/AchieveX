'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AdminShell } from '../components/admin-shell';

type Executive = {
  cycle: { id: string; name: string };
  scorecard: {
    objectives: number;
    averageProgress: number;
    completionRate: number;
    atRisk: number;
    checkInsLast7Days: number;
    checkInCoverage: number;
  };
  risks: Array<{
    id: string;
    title: string;
    progress: number;
    status: string;
    owner: string;
    area: string;
    reason: string;
  }>;
  topObjectives: Array<{
    id: string;
    title: string;
    progress: number;
    status: string;
    owner: string;
  }>;
};

export default function Home() {
  const [data, setData] = useState<Executive | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadExecutiveCockpit = async () => {
      try {
        const token = localStorage.getItem('achievex_access_token');

        const response = await fetch('/api/v1/analytics/executive', {
          cache: 'no-store',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        const body = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            Array.isArray(body.message)
              ? body.message.join(', ')
              : body.message ?? 'Request failed',
          );
        }

        setData(body as Executive);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Request failed');
      }
    };

    void loadExecutiveCockpit();
  }, []);

  const metrics = data
    ? [
        ['Average progress', `${data.scorecard.averageProgress}%`],
        ['Active objectives', String(data.scorecard.objectives)],
        ['At risk', String(data.scorecard.atRisk)],
        ['Check-in coverage', `${data.scorecard.checkInCoverage}%`],
      ]
    : [];

  return (
    <AdminShell
      title="Executive cockpit"
      subtitle={
        data
          ? `${data.cycle.name} strategy health and execution signals`
          : 'Organization strategy health and execution signals'
      }
      action={
        <Link className="buttonLink" href="/okrs">
          Open OKRs
        </Link>
      }
    >
      {error && <div className="formError">{error}</div>}

      {!data && !error && (
        <div className="panel emptyState">Loading executive insights…</div>
      )}

      {data && (
        <>
          <div className="metrics">
            {metrics.map(([label, value]) => (
              <article key={label}>
                <p>{label}</p>
                <strong>{value}</strong>
                <span>
                  {label === 'At risk' ? 'Requires attention' : 'Current cycle'}
                </span>
              </article>
            ))}
          </div>

          <div className="grid">
            <article className="panel">
              <div className="panelHead">
                <div>
                  <h2>Strategic objectives</h2>
                  <p>Highest-progress objectives in this cycle</p>
                </div>
                <Link href="/okrs">View all</Link>
              </div>

              {data.topObjectives.map((objective) => (
                <Link
                  className="objective objectiveLink"
                  href={`/okrs/${objective.id}`}
                  key={objective.id}
                >
                  <div>
                    <strong>{objective.title}</strong>
                    <small>
                      {objective.owner} · {objective.status.replace('_', ' ')}
                    </small>
                  </div>

                  <div className="bar">
                    <i style={{ width: `${objective.progress}%` }} />
                  </div>

                  <b>{Math.round(objective.progress)}%</b>
                </Link>
              ))}
            </article>

            <article className="panel">
              <div className="panelHead">
                <div>
                  <h2>Check-in health</h2>
                  <p>Weekly participation across key results</p>
                </div>
              </div>

              <div className="donut">
                <div
                  style={{
                    background: `conic-gradient(#6d5dfc 0 ${data.scorecard.checkInCoverage}%,#eceefa ${data.scorecard.checkInCoverage}%)`,
                  }}
                >
                  <strong>{data.scorecard.checkInCoverage}%</strong>
                  <span>covered</span>
                </div>
              </div>

              <div className="legend">
                <span>{data.scorecard.checkInsLast7Days} updates</span>
                <span>{data.scorecard.completionRate}% completed</span>
              </div>
            </article>
          </div>

          <article className="panel">
            <div className="panelHead">
              <div>
                <h2>Priority risks</h2>
                <p>Objectives requiring executive attention</p>
              </div>
              <Link href="/reports">Open reports</Link>
            </div>

            {data.risks.length === 0 ? (
              <p className="muted">No material risks detected.</p>
            ) : (
              data.risks.map((risk) => (
                <Link
                  className="riskRow"
                  href={`/okrs/${risk.id}`}
                  key={risk.id}
                >
                  <div>
                    <strong>{risk.title}</strong>
                    <small>
                      {risk.area} · {risk.owner}
                    </small>
                  </div>
                  <span>{risk.reason}</span>
                  <b>{Math.round(risk.progress)}%</b>
                </Link>
              ))
            )}
          </article>
        </>
      )}
    </AdminShell>
  );
}
