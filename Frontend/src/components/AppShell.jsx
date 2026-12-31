// AppShell.jsx: Stitch-style light workspace shell with workspace switcher, search bar, and user pill. Written by Arun.
import { Outlet, Link } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../context/AuthProvider';
import Sidebar from './Sidebar';

const Shell = styled.div`
  height: 100vh;
  overflow: hidden;
  width: 100%;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
  color: #0f172a;
`;

const Topbar = styled.header`
  height: 64px;
  padding: 0 24px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  position: sticky;
  top: 0;
  z-index: 20;
`;

const LeftCluster = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
`;

const Wordmark = styled(Link)`
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #0f172a;
  text-decoration: none;
  min-width: 224px;

  span {
    font-size: 11px;
    font-weight: 600;
    color: #64748b;
    letter-spacing: 0;
  }

  @media (max-width: 860px) {
    min-width: auto;
  }
`;

const TenantSwitcher = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #ffffff;

  @media (max-width: 640px) {
    display: none;
  }
`;

const TenantAvatar = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: var(--primary-color, #047857);
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const TenantName = styled.div`
  font-size: 12.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
`;

const TenantDomain = styled.div`
  font-size: 11px;
  color: #64748b;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
`;

const SearchInput = styled.input`
  flex: 1;
  max-width: 380px;
  padding: 8px 14px;
  font-size: 13px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
  color: #0f172a;
  outline: none;

  &:focus {
    background: #ffffff;
    border-color: var(--primary-color, #059669);
  }

  @media (max-width: 980px) {
    display: none;
  }
`;

const RightCluster = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const UserPill = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px 4px 6px;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  background: #ffffff;
`;

const Avatar = styled.div`
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #e2e8f0;
  color: #0f172a;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const UserName = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;

  @media (max-width: 600px) {
    display: none;
  }
`;

const RoleBadge = styled.span`
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: #dcfce7;
  color: #166534;
`;

const LogoutBtn = styled.button`
  padding: 7px 12px;
  font-size: 12.5px;
  font-weight: 600;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #ffffff;
  color: #334155;
  cursor: pointer;

  &:hover {
    background: #f1f5f9;
  }
`;

const Body = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  width: 100%;
  overflow: hidden;

  @media (max-width: 860px) {
    flex-direction: column;
  }
`;

const Content = styled.main`
  flex: 1;
  height: 100%;
  padding: 28px 32px;
  width: 100%;
  overflow-y: auto;
  overflow-x: hidden;

  @media (max-width: 600px) {
    padding: 20px 16px;
  }
`;

export function AppShell({ children }) {
  const { user, tenant, logout } = useAuth();
  const displayName = user?.name || user?.email || 'Workspace User';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const roleLabel = user?.role ? String(user.role).charAt(0).toUpperCase() + String(user.role).slice(1) : 'Member';
  const tenantLabel = tenant?.name || 'Company A';
  const tenantSlug = tenant?.slug || tenant?.subdomain || 'company-a';

  return (
    <Shell>
      <Topbar>
        <LeftCluster>
          <Wordmark to="/dashboard">
            TenantOS <span>v2.4</span>
          </Wordmark>
          <TenantSwitcher>
            <TenantAvatar>{tenantLabel.charAt(0).toUpperCase()}</TenantAvatar>
            <div>
              <TenantName>{tenantLabel}</TenantName>
              <TenantDomain>{tenantSlug}.localhost</TenantDomain>
            </div>
          </TenantSwitcher>
        </LeftCluster>

        <SearchInput type="search" placeholder="Search employees, teams, or tenant IDs..." />

        <RightCluster>
          <UserPill>
            <Avatar>{initials}</Avatar>
            <UserName>{displayName}</UserName>
            <RoleBadge>{roleLabel}</RoleBadge>
          </UserPill>
          <LogoutBtn type="button" onClick={logout}>
            Log out
          </LogoutBtn>
        </RightCluster>
      </Topbar>

      <Body>
        <Sidebar />
        <Content>{children || <Outlet />}</Content>
      </Body>
    </Shell>
  );
}

export default AppShell;
