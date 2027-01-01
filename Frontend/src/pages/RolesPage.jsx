// RolesPage.jsx: Light-theme Roles & Permissions matrix matching the Stitch design. Written by Arun.
import { useEffect, useState } from 'react';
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

const RoleGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;

  @media (max-width: 1080px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

const RoleCard = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
`;

const RoleName = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 4px;
`;

const RoleDesc = styled.p`
  margin: 0 0 12px;
  font-size: 13px;
  color: #475569;
  line-height: 1.5;
`;

const CountPill = styled.span`
  display: inline-flex;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: #ecfdf5;
  color: #047857;
`;

const MatrixCard = styled.section`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
`;

const TableWrap = styled.div`
  width: 100%;
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;

  th {
    text-align: left;
    padding: 14px 20px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #64748b;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
  }

  td {
    padding: 14px 20px;
    border-bottom: 1px solid #f1f5f9;
    color: #0f172a;
  }

  tr:last-child td {
    border-bottom: none;
  }
`;

const PermCode = styled.code`
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 6px;
  background: #f1f5f9;
  color: #334155;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
`;

const Check = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 700;
  background: ${(p) => (p.$on ? '#dcfce7' : '#f1f5f9')};
  color: ${(p) => (p.$on ? '#166534' : '#94a3b8')};
`;

const DEFAULT_ROLES = [
  { key: 'owner', name: 'Owner', desc: 'Platform-wide tenant management and billing controls.', count: 'Full access' },
  { key: 'admin', name: 'Admin', desc: 'Company admin with full workspace, RBAC, and billing access.', count: '6 permissions' },
  { key: 'manager', name: 'Manager', desc: 'Can invite team members and view workspace metrics.', count: '3 permissions' },
  { key: 'employee', name: 'Employee', desc: 'Standard member access to workspace views.', count: '1 permission' },
];

const MATRIX_ROWS = [
  { label: 'View dashboard & directory', key: 'data:view', owner: true, admin: true, manager: true, employee: true },
  { label: 'Invite new employees', key: 'users:invite', owner: true, admin: true, manager: true, employee: false },
  { label: 'Manage teams & assignments', key: 'teams:manage', owner: true, admin: true, manager: true, employee: false },
  { label: 'Manage roles & permissions', key: 'roles:manage', owner: true, admin: true, manager: false, employee: false },
  { label: 'Manage billing & plans', key: 'billing:manage', owner: true, admin: true, manager: false, employee: false },
  { label: 'Workspace settings & flags', key: 'settings:manage', owner: true, admin: true, manager: false, employee: false },
];

export function RolesPage() {
  const [roles, setRoles] = useState(DEFAULT_ROLES);

  useEffect(() => {
    apiGet('/roles')
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setRoles(
            data.map((r) => ({
              key: r.key || r.name?.toLowerCase(),
              name: r.name,
              desc: r.description || 'Workspace role with scoped permissions.',
              count: Array.isArray(r.permissions) ? `${r.permissions.length} permissions` : 'Scoped',
            }))
          );
        }
      })
      .catch(() => {
        // Keep DEFAULT_ROLES when offline
      });
  }, []);

  return (
    <div>
      <Header>
        <div>
          <Eyebrow>Access Control</Eyebrow>
          <Title>Roles &amp; Permissions</Title>
          <Subtitle>Review RBAC access boundaries across every workspace role.</Subtitle>
        </div>
      </Header>

      <RoleGrid>
        {roles.map((r) => (
          <RoleCard key={r.key}>
            <RoleName>{r.name}</RoleName>
            <RoleDesc>{r.desc}</RoleDesc>
            <CountPill>{r.count}</CountPill>
          </RoleCard>
        ))}
      </RoleGrid>

      <MatrixCard>
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <th>Permission</th>
                <th>Key</th>
                <th>Owner</th>
                <th>Admin</th>
                <th>Manager</th>
                <th>Employee</th>
              </tr>
            </thead>
            <tbody>
              {MATRIX_ROWS.map((row) => (
                <tr key={row.key}>
                  <td style={{ fontWeight: 600 }}>{row.label}</td>
                  <td><PermCode>{row.key}</PermCode></td>
                  <td><Check $on={row.owner}>{row.owner ? '✓' : '—'}</Check></td>
                  <td><Check $on={row.admin}>{row.admin ? '✓' : '—'}</Check></td>
                  <td><Check $on={row.manager}>{row.manager ? '✓' : '—'}</Check></td>
                  <td><Check $on={row.employee}>{row.employee ? '✓' : '—'}</Check></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      </MatrixCard>
    </div>
  );
}

export default RolesPage;
