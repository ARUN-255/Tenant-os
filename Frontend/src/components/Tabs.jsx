// Tabs.jsx: Horizontal underline tab switcher for multi-section views and role login. Written by Arun.
import styled from 'styled-components';

const TabList = styled.div`
  display: flex;
  gap: 4px;
  border-bottom: 1px solid var(--border-color);
  overflow-x: auto;
`;

const TabButton = styled.button`
  padding: 10px 14px;
  font-size: 13px;
  font-weight: ${(p) => (p.$active ? 600 : 500)};
  color: ${(p) => (p.$active ? 'var(--primary-color)' : 'var(--text-secondary)')};
  background: transparent;
  border: none;
  border-bottom: 2px solid ${(p) => (p.$active ? 'var(--primary-color)' : 'transparent')};
  margin-bottom: -1px;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.15s ease, border-color 0.15s ease;

  &:hover {
    color: var(--text-primary);
  }
`;

export function Tabs({ items, activeKey, onChange }) {
  return (
    <TabList role="tablist">
      {items.map((item) => (
        <TabButton
          key={item.key}
          type="button"
          role="tab"
          aria-selected={activeKey === item.key}
          $active={activeKey === item.key}
          onClick={() => onChange(item.key)}
        >
          {item.label}
        </TabButton>
      ))}
    </TabList>
  );
}

export default Tabs;
