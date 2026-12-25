// AppShell.jsx: Main authenticated layout with tenant header, Sidebar, and content area. Written by Arun.
import styled from 'styled-components';
import { useTenant } from '../context/TenantProvider';
import { useAuth } from '../context/AuthProvider';
import Sidebar from './Sidebar';

const Shell = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #0e141e;
  color: #e6edf3;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
`;

const TopHeader = styled.header`
  height: 56px;
  padding: 0 20px;
  background-color: #1a2332;
  border-bottom: 1px solid #2b3648;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 15px;
`;

const LogoImg = styled.img`
  height: 28px;
  max-width: 120px;
  object-fit: contain;
  border-radius: 3px;
`;

const Badge = styled.span`
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
  background-color: color-mix(in srgb, var(--primary-color) 20%, transparent);
  color: #e6edf3;
  border: 1px solid color-mix(in srgb, var(--primary-color) 45%, transparent);
`;

const UserArea = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: #8b98a9;
`;

const LogoutButton = styled.button`
  padding: 6px 12px;
  border-radius: 4px;
  border: 1px solid #2b3648;
  background-color: transparent;
  color: #e6edf3;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    border-color: var(--primary-color);
  }
`;

const Body = styled.div`
  flex: 1;
  display: flex;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const Main = styled.main`
  flex: 1;
  padding: 24px;
  min-width: 0;
`;

export function AppShell({ children }) {
  const { tenant } = useTenant();
  const { user, role, logout } = useAuth();

  return (
    <Shell>
      <TopHeader>
        <Brand>
          {tenant?.logoUrl && (
            <LogoImg src={tenant.logoUrl} alt={`${tenant.name} logo`} />
          )}
          <span>{tenant?.name || 'TenantOS'}</span>
        </Brand>
        <UserArea>
          {user && <span>{user.name || user.email}</span>}
          {role && <Badge>{typeof role === 'string' ? role : role.name}</Badge>}
          <LogoutButton type="button" onClick={logout}>
            Log out
          </LogoutButton>
        </UserArea>
      </TopHeader>
      <Body>
        <Sidebar />
        <Main>{children}</Main>
      </Body>
    </Shell>
  );
}

export default AppShell;
