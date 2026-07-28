'use client';

import Link from 'next/link';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { api, clearSession } from '../lib/api';

type CurrentUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  roles: string[];
  organization: {
    id: string;
    name: string;
    slug: string;
    timezone: string;
    currency: string;
  };
};

const links = [
  ['/', 'Executive cockpit'],
  ['/workplace', 'Digital workplace'],
  ['/okrs', 'OKRs'],
  ['/alignment', 'Alignment'],
  ['/reports', 'Reports'],
  ['/ai', 'Enterprise AI Copilot'],
  ['/documents', 'Enterprise documents'],
  ['/workspaces', 'Team workspaces'],
  ['/communities', 'Communities'],
  ['/execution', 'Projects & initiatives'],
  ['/execution/analytics', 'Portfolio analytics'],
  ['/resources', 'Resource management'],
  ['/resources/capacity', 'Capacity planning'],
  ['/resources/schedule', 'Enterprise scheduling'],
  ['/resources/assistant', 'AI Resource Planner'],
  ['/resources/analytics', 'Workforce analytics'],
  ['/analytics', 'Enterprise analytics'],
  ['/analytics/metrics', 'Metrics catalog'],
  ['/analytics/dashboards', 'Analytics dashboards'],
  ['/analytics/executive', 'Executive dashboards'],
  ['/analytics/predictive', 'Predictive analytics'],
  ['/analytics/decisions', 'Decision intelligence'],
  ['/analytics/insights', 'Enterprise insights'],
  ['/workflows', 'Workflows'],
  ['/workflows/approvals', 'Approvals'],
  ['/workflows/delegations', 'Approval delegations'],
  ['/workflows/rules', 'Business rules'],
  ['/workflows/sla', 'SLA management'],
  ['/workflows/automations', 'Automation studio'],
  ['/settings/notification-routing', 'Notification routing'],
  ['/settings/digital-workplace', 'Workplace communications'],
  ['/cycles', 'Cycles'],
  ['/people', 'People'],
  ['/departments', 'Departments'],
  ['/teams', 'Teams'],
  ['/notifications', 'Notifications'],
  ['/settings/notifications', 'Notification settings'],
  ['/settings/integrations', 'Integrations'],
  ['/settings/integrations/business-connectors', 'Business connectors'],
  ['/settings/integrations/enterprise-connectors', 'HRIS & collaboration'],
  ['/settings/developer-platform', 'Developer platform'],
  ['/settings/webhooks', 'Webhooks & event delivery'],
  ['/settings/governance', 'Governance & compliance'],
  ['/settings/risk-assurance', 'Risk & control assurance'],
  ['/settings/identity-governance', 'Identity governance'],
  ['/settings/ai-platform', 'AI platform'],
  ['/settings/knowledge-platform', 'Knowledge platform'],
  ['/settings/identity', 'Identity & provisioning'],
  ['/settings/enterprise', 'Enterprise administration'],
  ['/settings/roles', 'Roles & permissions'],
];

function initials(user: CurrentUser | null) {
  if (!user) return 'AA';
  return `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || 'AA';
}

export function AdminShell({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = localStorage.getItem('achievex_access_token');

    if (!token) {
      window.location.href = '/login';
      return;
    }

    const cachedUser = localStorage.getItem('achievex_user');

    if (cachedUser) {
      try {
        setUser(JSON.parse(cachedUser) as CurrentUser);
      } catch {
        localStorage.removeItem('achievex_user');
      }
    }

    api<CurrentUser>('/auth/me')
      .then((currentUser) => {
        setUser(currentUser);
        localStorage.setItem('achievex_user', JSON.stringify(currentUser));
      })
      .catch(() => {
        // api() redirects to login when refresh also fails.
      });
  }, []);

  useEffect(() => {
    function closeMenu(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

  async function signOut() {
    setSigningOut(true);
    const refreshToken = localStorage.getItem('achievex_refresh_token');

    try {
      await api('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
        skipAuthRefresh: true,
      });
    } catch {
      // Local session must still be cleared if the server request fails.
    } finally {
      clearSession();
      window.location.href = '/login';
    }
  }

  const fullName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : 'Workspace Admin';

  const mainRole = user?.roles?.[0] ?? 'Organization Admin';

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span>A</span>
          AchieveX
        </div>

        <nav>
          {links.map(([href, label]) => (
            <Link href={href} key={href}>
              {label}
            </Link>
          ))}
        </nav>

        <div ref={profileRef} style={{ position: 'relative' }}>
          {menuOpen && (
            <div
              style={{
                position: 'absolute',
                left: 12,
                right: 12,
                bottom: 'calc(100% + 8px)',
                background: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: 12,
                boxShadow: '0 16px 40px rgba(15, 23, 42, 0.18)',
                padding: 8,
                zIndex: 100,
              }}
            >
              <Link
                href="/profile"
                onClick={() => setMenuOpen(false)}
                style={{
                  display: 'block',
                  padding: '10px 12px',
                  borderRadius: 8,
                  color: '#0f172a',
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                My profile
              </Link>

              <button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                style={{
                  width: '100%',
                  border: 0,
                  background: 'transparent',
                  padding: '10px 12px',
                  borderRadius: 8,
                  textAlign: 'left',
                  cursor: 'pointer',
                  color: '#b42318',
                  fontWeight: 700,
                }}
              >
                {signingOut ? 'Signing out…' : 'Sign out'}
              </button>
            </div>
          )}

          <button
            type="button"
            className="profile"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            style={{
              width: '100%',
              border: 0,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            {initials(user)}
            <div>
              <strong>{fullName}</strong>
              <small>{mainRole}</small>
            </div>
            <span style={{ marginLeft: 'auto' }}>⌄</span>
          </button>
        </div>
      </aside>

      <section className="content">
        <header>
          <div>
            <p className="eyebrow">Administration</p>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          {action}
        </header>

        {children}
      </section>
    </main>
  );
}
