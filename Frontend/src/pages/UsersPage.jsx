// UsersPage.jsx: Lists tenant users with role badges and inline role assignment for users with roles:manage. Written by Arun.
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { apiGet, apiPut } from '../services/api';
import { useAuth } from '../context/AuthProvider';
import AccessDeniedPage from './AccessDeniedPage';

const Page = styled.section`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  color: #e6edf3;
`;

const Subtitle = styled.p`
  margin: 4px 0 0;
  font-size: 13px;
  color: #8b98a9;
`;

const Card = styled.div`
  background-color: #1a2332;
  border: 1px solid #2b3648;
  border-radius: 6px;
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  text-align: left;
`;

const Th = styled.th`
  padding: 12px 16px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #ffffff;
  background-color: var(--primary-color);
  border-bottom: 1px solid #2b3648;
  white-space: nowrap;
`;

const Td = styled.td`
  padding: 12px 16px;
  color: #e6edf3;
  border-bottom: 1px solid #2b3648;
  vertical-align: middle;

  tr:last-child & {
    border-bottom: none;
  }
`;

const EmailText = styled.span`
  color: #8b98a9;
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 13px;
`;

const StatusBadge = styled.span`
  display: inline-block;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  text-transform: capitalize;
  background-color: ${(p) =>
    p.$status === 'active'
      ? 'rgba(34, 197, 94, 0.15)'
      : 'rgba(234, 179, 8, 0.15)'};
  color: ${(p) => (p.$status === 'active' ? '#86efac' : '#fde047')};
  border: 1px solid
    ${(p) =>
      p.$status === 'active'
        ? 'rgba(34, 197, 94, 0.35)'
        : 'rgba(234, 179, 8, 0.35)'};
`;

const RoleSelect = styled.select`
  padding: 6px 10px;
  border-radius: 4px;
  background-color: #141b26;
  border: 1px solid #2b3648;
  color: #e6edf3;
  font-size: 13px;
  outline: none;
  cursor: pointer;

  &:focus {
    border-color: var(--primary-color);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Banner = styled.div`
  padding: 10px 14px;
  border-radius: 4px;
  font-size: 13px;
  background-color: ${(p) => (p.$type === 'error' ? '#2d161b' : '#132a1e')};
  border: 1px solid
    ${(p) =>
      p.$type === 'error'
        ? 'rgba(239, 68, 68, 0.35)'
        : 'rgba(34, 197, 94, 0.35)'};
  color: ${(p) => (p.$type === 'error' ? '#fca5a5' : '#86efac')};
`;

const EmptyState = styled.div`
  padding: 28px 16px;
  text-align: center;
  color: #8b98a9;
  font-size: 14px;
`;

export function UsersPage() {
  const { user: currentUser, can } = useAuth();
  const canManageRoles = can('roles:manage');

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [deniedMessage, setDeniedMessage] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setAccessDenied(false);
      try {
        const [usersRes, rolesRes] = await Promise.all([
          apiGet('/users'),
          canManageRoles ? apiGet('/roles').catch(() => []) : Promise.resolve([]),
        ]);

        if (!active) return;
        const userList = Array.isArray(usersRes) ? usersRes : usersRes.users || [];
        const roleList = Array.isArray(rolesRes) ? rolesRes : rolesRes.roles || [];
        setUsers(userList);
        setRoles(roleList);
      } catch (err) {
        if (!active) return;
        if (err.status === 403) {
          setAccessDenied(true);
          setDeniedMessage(err.message || 'You do not have permission to view users.');
        } else {
          setFeedback({ type: 'error', text: err.message || 'Failed to load users.' });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [canManageRoles]);

  async function handleRoleChange(userId, newRoleId) {
    setFeedback(null);
    setUpdatingId(userId);
    try {
      await apiPut(`/users/${userId}/role`, { roleId: newRoleId });
      const selectedRole = roles.find((r) => (r._id || r.id) === newRoleId);
      setUsers((prev) =>
        prev.map((u) => {
          const uid = u.id || u._id;
          if (uid !== userId) return u;
          return {
            ...u,
            roleId: newRoleId,
            role: selectedRole ? selectedRole.name : u.role,
          };
        })
      );
      setFeedback({ type: 'success', text: 'Role updated successfully.' });
    } catch (err) {
      if (err.status === 403) {
        setAccessDenied(true);
        setDeniedMessage(err.message || 'Permission denied');
      } else {
        setFeedback({ type: 'error', text: err.message || 'Failed to update role.' });
      }
    } finally {
      setUpdatingId(null);
    }
  }

  if (accessDenied) {
    return <AccessDeniedPage message={deniedMessage} />;
  }

  return (
    <Page>
      <Header>
        <div>
          <Title>Users</Title>
          <Subtitle>Manage members and role assignments for this workspace.</Subtitle>
        </div>
      </Header>

      {feedback && (
        <Banner $type={feedback.type} role={feedback.type === 'error' ? 'alert' : 'status'}>
          {feedback.text}
        </Banner>
      )}

      <Card>
        {loading ? (
          <EmptyState>Loading users...</EmptyState>
        ) : users.length === 0 ? (
          <EmptyState>No users found in this workspace.</EmptyState>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Email</Th>
                <Th>Role</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const uid = u.id || u._id;
                const roleName =
                  typeof u.role === 'string' ? u.role : u.role?.name || '—';
                const currentRoleId =
                  u.roleId ||
                  (typeof u.role === 'object' ? u.role?._id || u.role?.id : '') ||
                  roles.find((r) => r.name === roleName)?._id ||
                  roles.find((r) => r.name === roleName)?.id ||
                  '';
                const isSelf =
                  currentUser &&
                  (uid === currentUser.id || uid === currentUser._id);

                return (
                  <tr key={uid}>
                    <Td>{u.name || '—'}</Td>
                    <Td>
                      <EmailText>{u.email}</EmailText>
                    </Td>
                    <Td>
                      {canManageRoles && roles.length > 0 && !isSelf ? (
                        <RoleSelect
                          aria-label={`Role for ${u.name || u.email}`}
                          value={currentRoleId}
                          disabled={updatingId === uid}
                          onChange={(e) => handleRoleChange(uid, e.target.value)}
                        >
                          {roles.map((r) => {
                            const rid = r._id || r.id;
                            return (
                              <option key={rid} value={rid}>
                                {r.name}
                              </option>
                            );
                          })}
                        </RoleSelect>
                      ) : (
                        <span>{roleName}</span>
                      )}
                    </Td>
                    <Td>
                      <StatusBadge $status={u.status || 'active'}>
                        {u.status || 'active'}
                      </StatusBadge>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>
    </Page>
  );
}

export default UsersPage;
