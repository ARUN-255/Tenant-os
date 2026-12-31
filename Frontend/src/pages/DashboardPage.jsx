// DashboardPage.jsx: Stitch-style Dashboard Overview with welcome hero, metric cards, smooth area chart, activity, and quick actions. Written by Arun.
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../context/AuthProvider';

const Header = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
`;

const Eyebrow = styled.div`
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
  margin-bottom: 4px;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #0f172a;
`;

const Subtitle = styled.p`
  margin: 4px 0 0;
  font-size: 14px;
  color: #475569;
`;

const PrimaryBtn = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background: var(--primary-color, #047857);
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 600;
  border-radius: 8px;
  text-decoration: none;

  &:hover {
    filter: brightness(0.92);
  }
`;

const TopGrid = styled.div`
  display: grid;
  grid-template-columns: 1.7fr 1fr 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;

  @media (max-width: 1120px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const HeroCard = styled.div`
  background: linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%);
  border: 1px solid #bbf7d0;
  border-radius: 14px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 18px;
`;

const HeroTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`;

const HeroLabel = styled.span`
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #047857;
`;

const GrowthPill = styled.span`
  font-size: 11.5px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
  background: #ffffff;
  color: #047857;
  border: 1px solid #bbf7d0;
`;

const HeroHeading = styled.h2`
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  color: #0f172a;
`;

const HeroText = styled.p`
  margin: 4px 0 0;
  font-size: 13.5px;
  color: #334155;
  line-height: 1.5;
`;

const HeroStats = styled.div`
  display: flex;
  gap: 32px;
  padding-top: 14px;
  border-top: 1px solid #bbf7d0;
`;

const MiniLabel = styled.div`
  font-size: 11px;
  color: #475569;
  margin-bottom: 2px;
`;

const MiniValue = styled.div`
  font-size: 18px;
  font-weight: 800;
  color: #0f172a;

  span {
    font-size: 12px;
    font-weight: 500;
    color: #64748b;
  }
`;

const MetricCard = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
`;

const MetricHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #64748b;
`;

const MetricValue = styled.div`
  font-size: 28px;
  font-weight: 800;
  color: #0f172a;

  span {
    font-size: 13px;
    font-weight: 500;
    color: #64748b;
  }
`;

const MetricSub = styled.div`
  font-size: 12.5px;
  color: ${(p) => p.$color || '#64748b'};
  font-weight: 500;
`;

const ChartCard = styled.section`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 24px;
  margin-bottom: 20px;
`;

const ChartHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
`;

const ChartTitle = styled.h2`
  margin: 2px 0 0;
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
`;

const BottomGrid = styled.div`
  display: grid;
  grid-template-columns: 1.7fr 1fr;
  gap: 20px;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

const Card = styled.section`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 22px;
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const CardTitle = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
`;

const ViewAll = styled(Link)`
  font-size: 12.5px;
  font-weight: 600;
  color: var(--primary-color, #047857);
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

const ActivityRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f1f5f9;

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
`;

const ActivityLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const ActAvatar = styled.div`
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: ${(p) => p.$bg || '#ecfdf5'};
  color: ${(p) => p.$color || '#047857'};
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const ActText = styled.div`
  font-size: 13.5px;
  color: #0f172a;
  line-height: 1.4;
`;

const ActMeta = styled.div`
  font-size: 11.5px;
  color: #64748b;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
`;

const ActTime = styled.span`
  font-size: 12px;
  color: #64748b;
  white-space: nowrap;
`;

const ActionLink = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;
  text-decoration: none;
  margin-bottom: 10px;
  transition: border-color 0.15s ease, background 0.15s ease;

  &:last-child {
    margin-bottom: 0;
  }

  &:hover {
    background: #ffffff;
    border-color: var(--primary-color, #059669);
  }
`;

const ActionTitle = styled.div`
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
`;

const ActionSub = styled.div`
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
`;

export function DashboardPage() {
  const { user, tenant } = useAuth();
  const firstName = (user?.name || 'Priya').split(' ')[0];
  const tenantName = tenant?.name || 'Company A';

  return (
    <div>
      <Header>
        <div>
          <Eyebrow>Workspace Command Center</Eyebrow>
          <Title>Dashboard Overview</Title>
          <Subtitle>Real-time health, seat utilization, and workspace activity for {tenantName}.</Subtitle>
        </div>
        <PrimaryBtn to="/invite">+ Invite Employee</PrimaryBtn>
      </Header>

      <TopGrid>
        <HeroCard>
          <div>
            <HeroTop>
              <HeroLabel>Monthly Active Growth</HeroLabel>
              <GrowthPill>+18.4% MoM</GrowthPill>
            </HeroTop>
            <HeroHeading style={{ marginTop: '10px' }}>Welcome back, {firstName}</HeroHeading>
            <HeroText>
              Your tenant is running on <strong>Business Plan</strong> with zero isolation incidents.
            </HeroText>
          </div>
          <HeroStats>
            <div>
              <MiniLabel>Seat Utilization</MiniLabel>
              <MiniValue>
                42 <span>/ 100 seats</span>
              </MiniValue>
            </div>
            <div>
              <MiniLabel>Next Renewal</MiniLabel>
              <MiniValue style={{ color: '#047857' }}>
                &#8377;4,999 <span>Jan 15</span>
              </MiniValue>
            </div>
          </HeroStats>
        </HeroCard>

        <MetricCard>
          <MetricHeader>Teams</MetricHeader>
          <MetricValue>6</MetricValue>
          <MetricSub>All operational</MetricSub>
        </MetricCard>

        <MetricCard>
          <MetricHeader>Storage</MetricHeader>
          <MetricValue>
            38 <span>/ 100 GB</span>
          </MetricValue>
          <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ width: '38%', height: '100%', background: 'var(--primary-color, #059669)' }} />
          </div>
        </MetricCard>

        <MetricCard>
          <MetricHeader>API Calls</MetricHeader>
          <MetricValue>842k</MetricValue>
          <MetricSub $color="#047857">14ms p95 latency</MetricSub>
        </MetricCard>
      </TopGrid>

      <ChartCard>
        <ChartHeader>
          <div>
            <Eyebrow>Tenant Telemetry</Eyebrow>
            <ChartTitle>Active Seat &amp; API Throughput</ChartTitle>
          </div>
          <GrowthPill>Last 30 days</GrowthPill>
        </ChartHeader>
        <svg viewBox="0 0 900 180" width="100%" height="180" role="img" aria-label="Active Seat and API Throughput trend chart">
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.01" />
            </linearGradient>
          </defs>
          <line x1="0" y1="45" x2="900" y2="45" stroke="#f1f5f9" strokeWidth="1" />
          <line x1="0" y1="90" x2="900" y2="90" stroke="#f1f5f9" strokeWidth="1" />
          <line x1="0" y1="135" x2="900" y2="135" stroke="#f1f5f9" strokeWidth="1" />
          <path
            d="M 0 148 Q 140 135 280 112 T 560 74 T 900 28 L 900 175 L 0 175 Z"
            fill="url(#areaGrad)"
          />
          <path
            d="M 0 148 Q 140 135 280 112 T 560 74 T 900 28"
            fill="none"
            stroke="#059669"
            strokeWidth="3"
          />
          <circle cx="894" cy="29" r="5" fill="#059669" />
        </svg>
      </ChartCard>

      <BottomGrid>
        <Card>
          <CardHeader>
            <CardTitle>Recent Workspace Activity</CardTitle>
            <ViewAll to="/audit">View all logs</ViewAll>
          </CardHeader>
          <ActivityRow>
            <ActivityLeft>
              <ActAvatar>PN</ActAvatar>
              <div>
                <ActText><strong>Priya Nair</strong> added 3 engineers to <strong>Engineering</strong></ActText>
                <ActMeta>evt_8921a &middot; role:Manager</ActMeta>
              </div>
            </ActivityLeft>
            <ActTime>12m ago</ActTime>
          </ActivityRow>
          <ActivityRow>
            <ActivityLeft>
              <ActAvatar $bg="#dbeafe" $color="#1d4ed8">AS</ActAvatar>
              <div>
                <ActText><strong>Aarav Sharma</strong> updated RBAC permissions for <strong>Employee</strong></ActText>
                <ActMeta>evt_8918c &middot; role:Admin</ActMeta>
              </div>
            </ActivityLeft>
            <ActTime>2h ago</ActTime>
          </ActivityRow>
          <ActivityRow>
            <ActivityLeft>
              <ActAvatar $bg="#fef3c7" $color="#b45309">KR</ActAvatar>
              <div>
                <ActText><strong>Karthik Raja</strong> accepted invitation to <strong>IT Team</strong></ActText>
                <ActMeta>evt_8912f &middot; role:Employee</ActMeta>
              </div>
            </ActivityLeft>
            <ActTime>5h ago</ActTime>
          </ActivityRow>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <ActionLink to="/invite">
            <div>
              <ActionTitle>Invite Employees</ActionTitle>
              <ActionSub>Assign roles &amp; teams</ActionSub>
            </div>
            <span>&rsaquo;</span>
          </ActionLink>
          <ActionLink to="/teams">
            <div>
              <ActionTitle>Create New Team</ActionTitle>
              <ActionSub>Set lead &amp; member access</ActionSub>
            </div>
            <span>&rsaquo;</span>
          </ActionLink>
          <ActionLink to="/billing">
            <div>
              <ActionTitle>Manage Plan Quotas</ActionTitle>
              <ActionSub>Seats, storage &amp; API limits</ActionSub>
            </div>
            <span>&rsaquo;</span>
          </ActionLink>
        </Card>
      </BottomGrid>
    </div>
  );
}

export default DashboardPage;
