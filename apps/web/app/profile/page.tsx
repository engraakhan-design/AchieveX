'use client';

import { useEffect, useState } from 'react';
import { AdminShell } from '../../components/admin-shell';
import { api } from '../../lib/api';

type CurrentUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  roles: string[];
  permissions: string[];
  organization: {
    id: string;
    name: string;
    slug: string;
    timezone: string;
    currency: string;
  };
};

export default function ProfilePage() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<CurrentUser>('/auth/me')
      .then(setUser)
      .catch((error) => {
        setError(error instanceof Error ? error.message : 'Unable to load profile');
      });
  }, []);

  const fullName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : '';

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase()
    : 'AA';

  return (
    <AdminShell
      title="My profile"
      subtitle="View your account and workspace information"
    >
      {error && <div className="formError">{error}</div>}

      {!user && !error && (
        <div className="panel emptyState">Loading profile…</div>
      )}

      {user && (
        <div
          className="panel"
          style={{
            maxWidth: 900,
            display: 'grid',
            gap: 24,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              paddingBottom: 20,
              borderBottom: '1px solid #e5e7eb',
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 20,
                display: 'grid',
                placeItems: 'center',
                background: '#6d5dfc',
                color: '#ffffff',
                fontSize: 24,
                fontWeight: 800,
              }}
            >
              {initials}
            </div>

            <div>
              <h2 style={{ margin: 0 }}>{fullName}</h2>
              <p style={{ margin: '6px 0 0' }}>{user.email}</p>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16,
            }}
          >
            <ProfileField label="First name" value={user.firstName} />
            <ProfileField label="Last name" value={user.lastName} />
            <ProfileField label="Email" value={user.email} />
            <ProfileField label="Status" value={user.status} />
            <ProfileField
              label="Role"
              value={user.roles.join(', ') || 'No role assigned'}
            />
            <ProfileField
              label="Organization"
              value={user.organization.name}
            />
            <ProfileField
              label="Workspace slug"
              value={user.organization.slug}
            />
            <ProfileField
              label="Timezone"
              value={user.organization.timezone}
            />
            <ProfileField
              label="Currency"
              value={user.organization.currency}
            />
          </div>
        </div>
      )}
    </AdminShell>
  );
}

function ProfileField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div
      style={{
        border: '1px solid #e5e7eb',
        borderRadius: 12,
        padding: 16,
      }}
    >
      <small
        style={{
          display: 'block',
          color: '#64748b',
          marginBottom: 6,
        }}
      >
        {label}
      </small>
      <strong>{value || '—'}</strong>
    </div>
  );
}
