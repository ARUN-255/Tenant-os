// InviteUsersPage.jsx: Allows authorized tenant users to invite a user with a selected role. Written by Arun.
import { useEffect, useState } from 'react';
import { apiGet, apiPost } from '../services/api';
import { useAuth } from '../context/AuthProvider';

const styles = {
  page: {
    maxWidth: '560px',
    color: '#e6edf3',
  },
  title: {
    margin: '0 0 6px 0',
    fontSize: '22px',
    fontWeight: 600,
    color: '#e6edf3',
  },
  subtitle: {
    margin: '0 0 20px 0',
    fontSize: '14px',
    color: '#8b98a9',
    lineHeight: 1.5,
  },
  card: {
    backgroundColor: '#161b26',
    border: '1px solid #263042',
    borderRadius: '10px',
    padding: '24px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginBottom: '16px',
  },
  label: {
    fontSize: '13px',
    fontWeight: 500,
    color: '#c9d1d9',
  },
  input: {
    padding: '10px 12px',
    borderRadius: '6px',
    border: '1px solid #2f3b52',
    backgroundColor: '#0e141e',
    color: '#e6edf3',
    fontSize: '14px',
    outline: 'none',
  },
  button: {
    padding: '10px 16px',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: 'var(--primary-color, #3b82f6)',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  buttonDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed',
  },
  success: {
    marginTop: '14px',
    padding: '10px 12px',
    borderRadius: '6px',
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
    border: '1px solid rgba(34, 197, 94, 0.35)',
    color: '#86efac',
    fontSize: '13px',
  },
  error: {
    marginTop: '14px',
    padding: '10px 12px',
    borderRadius: '6px',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    border: '1px solid rgba(239, 68, 68, 0.35)',
    color: '#fca5a5',
    fontSize: '13px',
  },
  deniedCard: {
    backgroundColor: '#161b26',
    border: '1px solid rgba(239, 68, 68, 0.35)',
    borderRadius: '10px',
    padding: '24px',
    maxWidth: '520px',
  },
  deniedTitle: {
    margin: '0 0 8px 0',
    fontSize: '18px',
    color: '#fca5a5',
  },
  hint: {
    fontSize: '12px',
    color: '#8b98a9',
    marginTop: '4px',
  },
};

function InlineAccessDenied({ message }) {
  // TODO: Replace with Dhubail's AccessDeniedPage once merged to main.
  return (
    <section style={styles.deniedCard} role="alert">
      <h2 style={styles.deniedTitle}>Access denied</h2>
      <p style={{ margin: 0, fontSize: '14px', color: '#c9d1d9' }}>
        {message || 'You do not have permission to invite users.'}
      </p>
    </section>
  );
}

export default function InviteUsersPage() {
  const { can } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [roleId, setRoleId] = useState('');
  const [roles, setRoles] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [rolesError, setRolesError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [accessDenied, setAccessDenied] = useState('');

  useEffect(() => {
    let active = true;

    async function loadRoles() {
      setRolesLoading(true);
      setRolesError('');
      try {
        const data = await apiGet('/roles');
        const list = Array.isArray(data) ? data : (data.roles || []);
        if (!active) return;
        setRoles(list);
        if (list.length > 0) {
          setRoleId(String(list[0]._id || list[0].id || ''));
        }
      } catch (err) {
        if (!active) return;
        if (err.status === 403) {
          setAccessDenied(err.message || 'You do not have permission to view roles.');
        } else {
          setRolesError(err.message || 'Could not load roles right now.');
        }
      } finally {
        if (active) setRolesLoading(false);
      }
    }

    if (can('users:invite')) {
      loadRoles();
    } else {
      setRolesLoading(false);
    }

    return () => {
      active = false;
    };
  }, [can]);

  if (!can('users:invite') || accessDenied) {
    return (
      <InlineAccessDenied
        message={accessDenied || 'You need the "users:invite" permission to invite users.'}
      />
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail || !roleId) {
      setErrorMessage('Please enter a name, email, and role.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiPost('/users/invite', {
        name: trimmedName,
        email: trimmedEmail,
        roleId,
      });
      const invitedEmail = result?.user?.email || trimmedEmail;
      setSuccessMessage(`Invitation created for ${invitedEmail} (status: invited).`);
      setName('');
      setEmail('');
    } catch (err) {
      if (err.status === 403) {
        setAccessDenied(err.message || 'Permission denied');
      } else {
        setErrorMessage(err.message || 'Failed to invite user.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section style={styles.page}>
      <h1 style={styles.title}>Invite user</h1>
      <p style={styles.subtitle}>
        Add a teammate to this workspace with a default or custom role.
        Invited users are created with status <strong>invited</strong> (no email is sent in Week 3).
      </p>

      <div style={styles.card}>
        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label htmlFor="invite-name" style={styles.label}>
              Full name
            </label>
            <input
              id="invite-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              style={styles.input}
              required
            />
          </div>

          <div style={styles.field}>
            <label htmlFor="invite-email" style={styles.label}>
              Email address
            </label>
            <input
              id="invite-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. priya@company.com"
              style={styles.input}
              required
            />
          </div>

          <div style={styles.field}>
            <label htmlFor="invite-role" style={styles.label}>
              Role
            </label>
            <select
              id="invite-role"
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
              style={styles.input}
              disabled={rolesLoading || roles.length === 0}
              required
            >
              {rolesLoading ? (
                <option value="">Loading roles...</option>
              ) : roles.length === 0 ? (
                <option value="">No roles available</option>
              ) : (
                roles.map((role) => {
                  const id = String(role._id || role.id || '');
                  return (
                    <option key={id} value={id}>
                      {role.name}
                    </option>
                  );
                })
              )}
            </select>
            {rolesError ? <span style={{ ...styles.hint, color: '#fca5a5' }}>{rolesError}</span> : null}
          </div>

          <button
            type="submit"
            disabled={submitting || rolesLoading || !roleId}
            style={{
              ...styles.button,
              ...(submitting || rolesLoading || !roleId ? styles.buttonDisabled : {}),
            }}
          >
            {submitting ? 'Inviting...' : 'Send invite'}
          </button>

          {successMessage ? (
            <div role="status" style={styles.success}>
              {successMessage}
            </div>
          ) : null}

          {errorMessage ? (
            <div role="alert" style={styles.error}>
              {errorMessage}
            </div>
          ) : null}
        </form>
      </div>
    </section>
  );
}
