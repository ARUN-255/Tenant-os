// AppShell.jsx: Light-theme authenticated workspace shell with top bar and sidebar. Written by Arun.
import { Outlet, Link } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../context/AuthProvider';
import Sidebar from './Sidebar';
import Badge from './Badge';

const Shell = styled.div`
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  background: var(--bg-page);
  color: var(--text-primary);
`;

const Topbar = styled.header`
  height: 64px;
  padding: 0 24px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  position: sticky;
  top: 0;
  z-index: 20;
`;

const BrandGroup = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--text-primary);
`;

const Wordmark = styled.span`
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.03em;
`;

const TenantDot = styled.span`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: var(--primary-color);
`;

const TenantName = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  padding-left: 10px;
  border-left: 1px solid var(--border-color);
`;

const UserActions = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const UserName = styled.span`
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-primary);

  @media (max-width: 600px) {
    display: none;
  }
`;

const LogoutBtn = styled.button`
  padding: 7px 14px;
  font-size: 13px;
  font-weight: 600;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  color: var(--text-primary);
  cursor: pointer;

  &:hover {
    background: var(--bg-subtle);
  }
`;

const Body = styled.div`
  flex: 1;
  display: flex;
  width: 100%;

  @media (max-width: 860px) {
    flex-direction: column;
  }
`;

const Content = styled.main`
  flex: 1;
  padding: 32px;
  max-width: 1280px;
  width: 100%;

  @media (max-width: 600px) {
    padding: 20px 16px;
  }
`;

export function AppShell({ children }) {
  const { user, tenant, logout } = useAuth();
  const displayName = user?.name || user?.email || 'Workspace User';
  const roleLabel = user?.role ? String(user.role).charAt(0).toUpperCase() + String(user.role).slice(1) : 'Member';
  const tenantLabel = tenant?.name || tenant?.slug || 'Company Workspace';

  return (
    <Shell>
      <Topbar>
        <BrandGroup to="/dashboard">
          <TenantDot />
          <Wordmark>TenantOS</Wordmark>
          <TenantName>{tenantLabel}</TenantName>
        </BrandGroup>

        <UserActions>
          <UserName>{displayName}</UserName>
          <Badge variant="brand">{roleLabel}</Badge>
          <LogoutBtn type="button" onClick={logout}>
            Log out
          </LogoutBtn>
        </UserActions>
      </Topbar>

      <Body>
        <Sidebar />
        <Content>{children || <Outlet />}</Content>
      </Body>
    </Shell>
  );
}

export default AppShell;
