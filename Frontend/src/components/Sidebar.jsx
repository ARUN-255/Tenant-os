// Sidebar.jsx: Workspace navigation sidebar for Users, Invite user, Roles, and Feature flags. Written by Arun.
import { NavLink } from 'react-router-dom';
import styled from 'styled-components';

const Aside = styled.aside`
  width: 240px;
  flex-shrink: 0;
  background-color: #141b26;
  border-right: 1px solid #2b3648;
  display: flex;
  flex-direction: column;
  padding: 20px 12px;
  gap: 8px;

  @media (max-width: 768px) {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #2b3648;
    flex-direction: row;
    flex-wrap: wrap;
    padding: 12px;
  }
`;

const SectionLabel = styled.div`
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #8b98a9;
  padding: 0 12px 6px;

  @media (max-width: 768px) {
    display: none;
  }
`;

const StyledNavLink = styled(NavLink)`
  display: flex;
  align-items: center;
  padding: 9px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  color: #8b98a9;
  text-decoration: none;
  transition: background-color 120ms ease-out, color 120ms ease-out;

  &:hover {
    background-color: #1a2332;
    color: #e6edf3;
  }

  &.active {
    background-color: color-mix(in srgb, var(--primary-color) 18%, transparent);
    color: #e6edf3;
    border-left: 3px solid var(--primary-color);
  }
`;

const NAV_ITEMS = [
  { to: '/users', label: 'Users' },
  { to: '/invite', label: 'Invite user' },
  { to: '/roles', label: 'Roles' },
  { to: '/features', label: 'Feature flags' },
];

export function Sidebar() {
  return (
    <Aside aria-label="Workspace navigation">
      <SectionLabel>Workspace</SectionLabel>
      {NAV_ITEMS.map((item) => (
        <StyledNavLink key={item.to} to={item.to}>
          {item.label}
        </StyledNavLink>
      ))}
    </Aside>
  );
}

export default Sidebar;
