// Sidebar.jsx: Light-theme navigation sidebar with permission-gated links. Written by Arun.
import { NavLink } from 'react-router-dom';
import styled from 'styled-components';
import PermissionGate from './PermissionGate';

const Aside = styled.aside`
  width: 248px;
  flex-shrink: 0;
  background: var(--bg-surface);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  padding: 20px 14px;
  gap: 6px;

  @media (max-width: 860px) {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid var(--border-color);
    flex-direction: row;
    overflow-x: auto;
    padding: 12px 16px;
  }
`;

const SectionLabel = styled.div`
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
  padding: 8px 12px 4px;

  @media (max-width: 860px) {
    display: none;
  }
`;

const Item = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.15s ease, color 0.15s ease;

  &:hover {
    background: var(--bg-subtle);
    color: var(--text-primary);
  }

  &.active {
    background: var(--primary-soft);
    color: var(--primary-hover);
    font-weight: 600;
  }
`;

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', permission: 'data:view' },
  { to: '/users', label: 'Users', permission: 'data:view' },
  { to: '/invite', label: 'Invite user', permission: 'users:invite' },
  { to: '/roles', label: 'Roles', permission: 'roles:manage' },
  { to: '/features', label: 'Feature flags', permission: 'settings:manage' },
  { to: '/billing', label: 'Billing', permission: 'billing:manage' },
  { to: '/settings', label: 'Settings', permission: 'settings:manage' },
];

export function Sidebar() {
  return (
    <Aside aria-label="Workspace navigation">
      <SectionLabel>Workspace</SectionLabel>
      {NAV_ITEMS.map((item) => (
        <PermissionGate key={item.to} permission={item.permission}>
          <Item to={item.to}>{item.label}</Item>
        </PermissionGate>
      ))}
    </Aside>
  );
}

export default Sidebar;
