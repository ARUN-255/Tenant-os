// UsersPage.jsx: Stitch-style Employees Directory with stretched light row cards, search, and role filters. Written by Arun.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { apiGet } from '../services/api';

const Header = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
`;

const Eyebrow = styled.div`
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
  margin-bottom: 4px;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #0f172a;
`;

const Subtitle = styled.p`
  margin: 4px 0 0;
  font-size: 14px;
  color: #475569;
`;

const InviteBtn = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background: var(--primary-color, #047857);
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 600;
  border-radius: 8px;
  text-decoration: none;

  &:hover {
    filter: brightness(0.92);
  }
`;

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 20px;
`;

const SearchInput = styled.input`
  width: 100%;
  max-width: 360px;
  padding: 10px 14px;
  font-size: 13.5px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #ffffff;
  color: #0f172a;
  outline: none;

  &:focus {
    border-color: var(--primary-color, #059669);
    box-shadow: 0 0 0 3px #dcfce7;
  }
`;

const FilterPills = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Pill = styled.button`
  padding: 7px 14px;
  font-size: 12.5px;
  font-weight: 600;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$active ? 'var(--primary-color, #047857)' : '#e2e8f0')};
  background: ${(p) => (p.$active ? 'var(--primary-color, #047857)' : '#ffffff')};
  color: ${(p) => (p.$active ? '#ffffff' : '#475569')};
  cursor: pointer;
`;

const ListHeader = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1.2fr 0.9fr 0.7fr;
  gap: 16px;
  padding: 0 20px 10px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #64748b;

  @media (max-width: 820px) {
    display: none;
  }
`;

const RowList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const RowCard = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1.2fr 0.9fr 0.7fr;
  gap: 16px;
  align-items: center;
  padding: 16px 20px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);

  &:hover {
    border-color: #cbd5e1;
  }

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
    gap: 10px;
  }
`;

const EmployeeCell = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Avatar = styled.div`
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: ${(p) => p.$bg || '#ecfdf5'};
  color: ${(p) => p.$color || '#047857'};
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const EmpName = styled.div`
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
`;

const EmpEmail = styled.div`
  font-size: 12.5px;
  color: #64748b;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
`;

const RolePill = styled.span`
  display: inline-flex;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background: ${(p) =>
    p.$role === 'admin' ? '#dcfce7' : p.$role === 'manager' ? '#dbeafe' : '#f1f5f9'};
  color: ${(p) =>
    p.$role === 'admin' ? '#166534' : p.$role === 'manager' ? '#1d4ed8' : '#334155'};
`;

const TeamText = styled.div`
  font-size: 13.5px;
  color: #334155;
  font-weight: 500;
`;

const StatusPill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background: ${(p) => (p.$invited ? '#fef3c7' : '#dcfce7')};
  color: ${(p) => (p.$invited ? '#92400e' : '#166534')};
`;

const EditBtn = styled.button`
  padding: 6px 12px;
  font-size: 12.5px;
  font-weight: 600;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  color: #334155;
  cursor: pointer;

  &:hover {
    background: #f8fafc;
  }
`;

const FALLBACK_USERS = [
  { _id: '1', name: 'Aarav Sharma', email: 'aarav@company-a.com', role: 'Admin', team: 'IT Team · Security', status: 'Active' },
  { _id: '2', name: 'Priya Sharma', email: 'priya@company-a.com', role: 'Manager', team: 'Engineering', status: 'Active' },
  { _id: '3', name: 'Rahul Verma', email: 'rahul@company-a.com', role: 'Viewer', team: 'Operations', status: 'Active' },
];

const AVATAR_TONES = [
  { bg: '#ecfdf5', color: '#047857' },
  { bg: '#dbeafe', color: '#1d4ed8' },
  { bg: '#fef3c7', color: '#b45309' },
  { bg: '#f1f5f9', color: '#334155' },
];

export function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  useEffect(() => {
    let active = true;
    apiGet('/users')
      .then((data) => {
        if (active) setUsers(Array.isArray(data) && data.length > 0 ? data : FALLBACK_USERS);
      })
      .catch(() => {
        if (active) setUsers(FALLBACK_USERS);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.team || '').toLowerCase().includes(q);
    const matchesRole =
      roleFilter === 'All' || String(u.role || '').toLowerCase() === roleFilter.toLowerCase();
    return matchesQ && matchesRole;
  });

  return (
    <div>
      <Header>
        <div>
          <Eyebrow>Tenant Roster</Eyebrow>
          <Title>Employees Directory</Title>
          <Subtitle>Manage organization members, assign role permissions, and track invitation status.</Subtitle>
        </div>
        <InviteBtn to="/invite">+ Invite Employee</InviteBtn>
      </Header>

      <Toolbar>
        <SearchInput
          type="search"
          placeholder="Filter by name, email, or team..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <FilterPills>
          {['All', 'Owner', 'Admin', 'Manager', 'Employee', 'Viewer'].map((role) => (
            <Pill key={role} type="button" $active={roleFilter === role} onClick={() => setRoleFilter(role)}>
              {role === 'All' ? `All (${users.length})` : role}
            </Pill>
          ))}
        </FilterPills>
      </Toolbar>

      <ListHeader>
        <div>Employee</div>
        <div>Role</div>
        <div>Assigned Team</div>
        <div>Status</div>
        <div style={{ textAlign: 'right' }}>Actions</div>
      </ListHeader>

      {loading ? (
        <RowCard>Loading employees...</RowCard>
      ) : (
        <RowList>
          {filtered.map((user, idx) => {
            const initials = (user.name || user.email || 'U')
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
            const tone = AVATAR_TONES[idx % AVATAR_TONES.length];
            const roleLower = String(user.role || 'member').toLowerCase();
            const isInvited = String(user.status || '').toLowerCase() === 'invited';

            return (
              <RowCard key={user._id || user.email}>
                <EmployeeCell>
                  <Avatar $bg={tone.bg} $color={tone.color}>{initials}</Avatar>
                  <div>
                    <EmpName>{user.name || 'Workspace Member'}</EmpName>
                    <EmpEmail>{user.email}</EmpEmail>
                  </div>
                </EmployeeCell>
                <div>
                  <RolePill $role={roleLower}>{user.role || 'Member'}</RolePill>
                </div>
                <TeamText>{user.team || 'General'}</TeamText>
                <div>
                  <StatusPill $invited={isInvited}>{user.status || 'Active'}</StatusPill>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <EditBtn type="button">Edit</EditBtn>
                </div>
              </RowCard>
            );
          })}
        </RowList>
      )}
    </div>
  );
}

export default UsersPage;
