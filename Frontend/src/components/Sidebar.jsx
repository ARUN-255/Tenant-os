// Sidebar.jsx: Stitch-style light navigation sidebar with all 8 workspace items and Tenant ID card. Written by Arun.
import { NavLink } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../context/AuthProvider';

const Aside = styled.aside`
  width: 248px;
  flex-shrink: 0;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 20px 14px 16px;
  height: 100%;
  overflow-y: auto;

  @media (max-width: 860px) {
    width: 100%;
    min-height: auto;
    border-right: none;
    border-bottom: 1px solid #e2e8f0;
    padding: 12px 16px;
  }
`;

const NavGroup = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 4px;

  @media (max-width: 860px) {
    flex-direction: row;
    overflow-x: auto;
    gap: 6px;
  }
`;

const Item = styled(NavLink)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 13.5px;
  font-weight: 500;
  color: #475569;
  text-decoration: none;
  white-space: nowrap;
  position: relative;
  transition: background 0.15s ease, color 0.15s ease;

  &:hover {
    background: #f1f5f9;
    color: #0f172a;
  }

  &.active {
    background: #ecfdf5;
    color: #047857;
    font-weight: 600;
  }

  &.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 8px;
    bottom: 8px;
    width: 3px;
    border-radius: 999px;
    background: var(--primary-color, #059669);
  }
`;

const ItemLeft = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 10px;
`;

const OwnerBadge = styled.span`
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 999px;
  background: #dbeafe;
  color: #1d4ed8;
`;

const TenantCard = styled.div`
  margin-top: 24px;
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;

  @media (max-width: 860px) {
    display: none;
  }
`;

const TenantLabel = styled.div`
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
  margin-bottom: 4px;
`;

const TenantId = styled.div`
  font-size: 12px;
  font-weight: 600;
  color: #0f172a;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  word-break: break-all;
`;

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '⊞' },
  { to: '/users', label: 'Employees', icon: '👥' },
  { to: '/teams', label: 'Teams', icon: '⌘' },
  { to: '/tenants', label: 'Tenants', icon: '🏢', badge: 'Owner' },
  { to: '/billing', label: 'Billing & Plans', icon: '💳' },
  { to: '/roles', label: 'Roles & Permissions', icon: '🛡' },
  { to: '/audit', label: 'Audit Logs', icon: '📄' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
];

export function Sidebar() {
  const { tenant } = useAuth();
  const slug = tenant?.slug || tenant?.subdomain || 'company-a';
  const tenantId = tenant?._id || tenant?.id || `ten_${slug}_94f2a`;

  return (
    <Aside aria-label="Workspace navigation">
      <NavGroup>
        {NAV_ITEMS.map((item) => (
          <Item key={item.to} to={item.to}>
            <ItemLeft>
              <span aria-hidden="true" style={{ fontSize: '15px', width: '18px', textAlign: 'center' }}>
                {item.icon}
              </span>
              {item.label}
            </ItemLeft>
            {item.badge && <OwnerBadge>{item.badge}</OwnerBadge>}
          </Item>
        ))}
      </NavGroup>

      <TenantCard>
        <TenantLabel>Tenant ID</TenantLabel>
        <TenantId>{tenantId}</TenantId>
      </TenantCard>
    </Aside>
  );
}

export default Sidebar;
