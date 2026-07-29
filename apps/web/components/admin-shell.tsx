'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { api, clearSession } from '../lib/api';

type CurrentUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  roles: string[];
  organization: { id: string; name: string; slug: string };
};

type NavItem = { href: string; label: string };
type NavGroup = { id: string; label: string; icon: string; items: NavItem[] };

const navigation: NavGroup[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '⌂', items: [
    { href: '/', label: 'Executive cockpit' },
    { href: '/reports', label: 'Reports' },
    { href: '/analytics/insights', label: 'Enterprise insights' },
  ]},
  { id: 'strategy', label: 'Strategy', icon: '◎', items: [
    { href: '/okrs', label: 'OKRs' },
    { href: '/alignment', label: 'Alignment' },
    { href: '/cycles', label: 'Cycles' },
    { href: '/analytics/metrics', label: 'Metrics catalog' },
  ]},
  { id: 'execution', label: 'Execution', icon: '▣', items: [
    { href: '/execution', label: 'Projects & initiatives' },
    { href: '/execution/analytics', label: 'Portfolio analytics' },
    { href: '/workflows', label: 'Workflows' },
    { href: '/workflows/approvals', label: 'Approvals' },
    { href: '/workflows/automations', label: 'Automation studio' },
  ]},
  { id: 'workforce', label: 'Workforce', icon: '◉', items: [
    { href: '/people', label: 'People' },
    { href: '/departments', label: 'Departments' },
    { href: '/teams', label: 'Teams' },
    { href: '/resources', label: 'Resource management' },
    { href: '/resources/capacity', label: 'Capacity planning' },
    { href: '/resources/schedule', label: 'Enterprise scheduling' },
    { href: '/resources/analytics', label: 'Workforce analytics' },
  ]},
  { id: 'collaboration', label: 'Collaboration', icon: '◇', items: [
    { href: '/workplace', label: 'Digital workplace' },
    { href: '/workspaces', label: 'Team workspaces' },
    { href: '/communities', label: 'Communities' },
    { href: '/documents', label: 'Enterprise documents' },
    { href: '/notifications', label: 'Notifications' },
  ]},
  { id: 'ai', label: 'AI', icon: '✦', items: [
    { href: '/ai', label: 'Enterprise AI Copilot' },
    { href: '/resources/assistant', label: 'AI Resource Planner' },
    { href: '/settings/ai-platform', label: 'AI platform' },
    { href: '/settings/knowledge-platform', label: 'Knowledge platform' },
  ]},
  { id: 'analytics', label: 'Analytics', icon: '▥', items: [
    { href: '/analytics', label: 'Enterprise analytics' },
    { href: '/analytics/dashboards', label: 'Analytics dashboards' },
    { href: '/analytics/executive', label: 'Executive dashboards' },
    { href: '/analytics/predictive', label: 'Predictive analytics' },
    { href: '/analytics/decisions', label: 'Decision intelligence' },
  ]},
  { id: 'administration', label: 'Administration', icon: '⚙', items: [
    { href: '/settings/enterprise', label: 'Enterprise administration' },
    { href: '/settings/roles', label: 'Roles & permissions' },
    { href: '/settings/integrations', label: 'Integrations' },
    { href: '/settings/identity', label: 'Identity & provisioning' },
    { href: '/settings/governance', label: 'Governance & compliance' },
    { href: '/settings/notifications', label: 'Notification settings' },
    { href: '/settings/developer-platform', label: 'Developer platform' },
  ]},
];

function initials(user: CurrentUser | null) {
  if (!user) return 'AA';
  return `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || 'AA';
}

function isActivePath(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ title, subtitle, action, children }: {
  title: string;
  subtitle: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  const activeGroup = useMemo(() => navigation.find((group) =>
    group.items.some((item) => isActivePath(pathname, item.href)))?.id ?? 'dashboard', [pathname]);
  const [openGroups, setOpenGroups] = useState<string[]>([activeGroup]);

  useEffect(() => {
    setOpenGroups((current) => current.includes(activeGroup) ? current : [...current, activeGroup]);
  }, [activeGroup]);

  useEffect(() => {
    setCollapsed(localStorage.getItem('achievex_sidebar_collapsed') === 'true');
    const cached = localStorage.getItem('achievex_user');
    if (cached) {
      try { setUser(JSON.parse(cached) as CurrentUser); } catch { localStorage.removeItem('achievex_user'); }
    }
    const loadProfile = async () => {
      try {
        let currentUser: CurrentUser;
        try { currentUser = await api<CurrentUser>('/auth/profile'); }
        catch { currentUser = await api<CurrentUser>('/auth/me'); }
        setUser(currentUser);
        localStorage.setItem('achievex_user', JSON.stringify(currentUser));
      } catch { /* api handles invalid sessions */ }
    };
    void loadProfile();
  }, []);

  useEffect(() => {
    const closeMenu = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

  const toggleGroup = (id: string) => setOpenGroups((current) =>
    current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  const toggleSidebar = () => setCollapsed((current) => {
    const next = !current;
    localStorage.setItem('achievex_sidebar_collapsed', String(next));
    return next;
  });

  async function signOut() {
    setSigningOut(true);
    const refreshToken = localStorage.getItem('achievex_refresh_token');
    try {
      await api('/auth/logout', { method: 'POST', body: JSON.stringify({ refreshToken }), skipAuthRefresh: true });
    } catch { /* clear locally anyway */ }
    finally { clearSession(); window.location.href = '/login'; }
  }

  const fullName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Workspace Admin';
  const role = user?.roles?.[0] ?? 'Organization Admin';
  const workspace = user?.organization?.name ?? 'AchieveX Workspace';

  return (
    <main className={`appShell ${collapsed ? 'isCollapsed' : ''}`}>
      {mobileOpen && <button className="mobileOverlay" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}

      <aside className={`enterpriseSidebar ${mobileOpen ? 'isOpen' : ''}`}>
        <div className="sidebarBrandRow">
          <Link href="/" className="sidebarBrand"><span className="brandMark">A</span>{!collapsed && <span className="brandWord">AchieveX</span>}</Link>
          <button type="button" className="sidebarCollapse" onClick={toggleSidebar}>{collapsed ? '›' : '‹'}</button>
        </div>

        {!collapsed && <div className="workspaceCard"><span className="workspaceAvatar">{workspace[0]?.toUpperCase()}</span><div><strong>{workspace}</strong><small>{user?.organization?.slug ?? 'workspace'}</small></div></div>}

        <nav className="enterpriseNav">
          {navigation.map((group) => {
            const open = openGroups.includes(group.id);
            const groupActive = group.id === activeGroup;
            return <section className={`navGroup ${groupActive ? 'isActive' : ''}`} key={group.id}>
              <button type="button" className="navGroupButton" onClick={() => toggleGroup(group.id)} title={collapsed ? group.label : undefined}>
                <span className="navIcon">{group.icon}</span>
                {!collapsed && <><span>{group.label}</span><span className="navChevron">{open ? '⌃' : '⌄'}</span></>}
              </button>
              {!collapsed && open && <div className="navGroupItems">
                {group.items.map((item) => <Link href={item.href} key={item.href} className={isActivePath(pathname, item.href) ? 'active' : ''} onClick={() => setMobileOpen(false)}>{item.label}</Link>)}
              </div>}
            </section>;
          })}
        </nav>

        <div className="sidebarAccount" ref={accountRef}>
          {accountOpen && <div className="accountMenu">
            <div className="accountMenuHeader"><strong>{fullName}</strong><small>{user?.email ?? ''}</small></div>
            <Link href="/profile" onClick={() => setAccountOpen(false)}>My profile</Link>
            <Link href="/settings/notifications" onClick={() => setAccountOpen(false)}>Preferences</Link>
            <button type="button" className="dangerAction" onClick={signOut} disabled={signingOut}>{signingOut ? 'Signing out…' : 'Sign out'}</button>
          </div>}
          <button type="button" className="accountButton" onClick={() => setAccountOpen((open) => !open)}>
            <span className="accountAvatar">{initials(user)}</span>
            {!collapsed && <><span className="accountIdentity"><strong>{fullName}</strong><small>{role}</small></span><span className="accountChevron">⌃</span></>}
          </button>
        </div>
      </aside>

      <section className="appWorkspace">
        <header className="enterpriseHeader">
          <div className="headerLeft">
            <button type="button" className="mobileMenuButton" onClick={() => setMobileOpen(true)}>☰</button>
            <div className="pageHeading"><p className="eyebrow">Administration</p><h1>{title}</h1><p>{subtitle}</p></div>
          </div>
          <div className="headerActions"><Link href="/ai" className="headerIconButton">✦</Link><Link href="/notifications" className="headerIconButton">♢</Link>{action}</div>
        </header>
        <div className="pageContent">{children}</div>
      </section>
    </main>
  );
}
