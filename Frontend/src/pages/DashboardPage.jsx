// DashboardPage.jsx: Light-theme workspace overview with StatCards, SVG usage chart, and activity feed. Written by Arun.
import styled from 'styled-components';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';
import { useAuth } from '../context/AuthProvider';

const Header = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--text-primary);
`;

const Subtitle = styled.p`
  margin: 4px 0 0;
  font-size: 14px;
  color: var(--text-secondary);
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

const PanelGrid = styled.div`
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 20px;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

const Panel = styled.section`
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 22px;
  box-shadow: var(--shadow-sm);
`;

const PanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const PanelTitle = styled.h2`
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
`;

const ActivityList = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const ActivityItem = styled.li`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-color);

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
`;

const ActivityText = styled.div`
  font-size: 13.5px;
  color: var(--text-primary);
  line-height: 1.45;
`;

const ActivityTime = styled.span`
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
`;

const USAGE_POINTS = [
  { day: 'Mon', calls: 1240 },
  { day: 'Tue', calls: 1890 },
  { day: 'Wed', calls: 1560 },
  { day: 'Thu', calls: 2420 },
  { day: 'Fri', calls: 2810 },
  { day: 'Sat', calls: 1640 },
  { day: 'Sun', calls: 2150 },
];

const RECENT_ACTIVITY = [
  { id: 1, text: 'Priya Sharma signed in as Manager', time: '12m ago', badge: 'Auth' },
  { id: 2, text: 'Role permissions updated for Employee', time: '2h ago', badge: 'RBAC' },
  { id: 3, text: 'Daily API usage synced to billing meter', time: '5h ago', badge: 'Billing' },
  { id: 4, text: 'New workspace member invite sent', time: '1d ago', badge: 'Users' },
];

export function DashboardPage() {
  const { tenant } = useAuth();
  const maxCalls = Math.max(...USAGE_POINTS.map((p) => p.calls));

  return (
    <div>
      <Header>
        <div>
          <Title>Dashboard Overview</Title>
          <Subtitle>
            Workspace metrics and API activity for {tenant?.name || 'your organization'}.
          </Subtitle>
        </div>
        <Badge variant="success">Active Workspace</Badge>
      </Header>

      <StatsGrid>
        <StatCard label="Active Members" value="8 / 10" hint="Starter Plan seat limit" />
        <StatCard label="API Requests (7d)" value="13,710" hint="+18% vs last week" tone="positive" />
        <StatCard label="Storage Used" value="1.4 GB" hint="28% of 5 GB quota" />
        <StatCard label="Current Plan" value="Starter" hint="₹999/mo · Monthly billing" />
      </StatsGrid>

      <PanelGrid>
        <Panel>
          <PanelHeader>
            <PanelTitle>API Requests (Last 7 Days)</PanelTitle>
            <Badge variant="info">Metered</Badge>
          </PanelHeader>
          <svg viewBox="0 0 560 220" width="100%" height="220" role="img" aria-label="Weekly API requests bar chart">
            {USAGE_POINTS.map((pt, idx) => {
              const barHeight = Math.round((pt.calls / maxCalls) * 160);
              const x = 28 + idx * 74;
              const y = 180 - barHeight;
              return (
                <g key={pt.day}>
                  <rect
                    x={x}
                    y={y}
                    width="44"
                    height={barHeight}
                    rx="6"
                    fill="var(--primary-color)"
                    opacity={idx === 4 ? 1 : 0.78}
                  />
                  <text
                    x={x + 22}
                    y={y - 8}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#475569"
                    fontWeight="600"
                  >
                    {pt.calls}
                  </text>
                  <text
                    x={x + 22}
                    y="202"
                    textAnchor="middle"
                    fontSize="12"
                    fill="#64748b"
                  >
                    {pt.day}
                  </text>
                </g>
              );
            })}
          </svg>
        </Panel>

        <Panel>
          <PanelHeader>
            <PanelTitle>Recent Activity</PanelTitle>
            <Badge variant="neutral">Live</Badge>
          </PanelHeader>
          <ActivityList>
            {RECENT_ACTIVITY.map((item) => (
              <ActivityItem key={item.id}>
                <div>
                  <ActivityText>{item.text}</ActivityText>
                  <ActivityTime>{item.time}</ActivityTime>
                </div>
                <Badge variant="neutral">{item.badge}</Badge>
              </ActivityItem>
            ))}
          </ActivityList>
        </Panel>
      </PanelGrid>
    </div>
  );
}

export default DashboardPage;
