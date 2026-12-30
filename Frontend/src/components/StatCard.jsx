// StatCard.jsx: Reusable light-theme KPI stat card for dashboards and overview pages. Written by Arun.
import styled from 'styled-components';

const Card = styled.div`
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.span`
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
`;

const Value = styled.div`
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.02em;
`;

const Hint = styled.span`
  font-size: 12px;
  color: ${(p) =>
    p.$tone === 'positive'
      ? 'var(--success-text)'
      : p.$tone === 'danger'
      ? 'var(--danger-text)'
      : 'var(--text-muted)'};
`;

export function StatCard({ label, value, hint, tone = 'neutral' }) {
  return (
    <Card>
      <Label>{label}</Label>
      <Value>{value}</Value>
      {hint && <Hint $tone={tone}>{hint}</Hint>}
    </Card>
  );
}

export default StatCard;
