// Badge.jsx: Status and role pill component using design system semantic tokens. Written by Arun.
import styled from 'styled-components';

const TONES = {
  success: { bg: 'var(--success-bg)', color: 'var(--success-text)' },
  warning: { bg: 'var(--warning-bg)', color: 'var(--warning-text)' },
  danger: { bg: 'var(--danger-bg)', color: 'var(--danger-text)' },
  info: { bg: 'var(--info-bg)', color: 'var(--info-text)' },
  neutral: { bg: 'var(--bg-subtle)', color: 'var(--text-secondary)' },
  brand: { bg: 'var(--primary-soft)', color: 'var(--primary-hover)' },
};

const Pill = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
  background-color: ${(p) => (TONES[p.$variant] || TONES.neutral).bg};
  color: ${(p) => (TONES[p.$variant] || TONES.neutral).color};
`;

export function Badge({ children, variant = 'neutral' }) {
  return <Pill $variant={variant}>{children}</Pill>;
}

export default Badge;
