// PlansPage.jsx: Step 2 of company onboarding — monthly plan selection (annual coming soon). Written by Arun.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { apiGet, apiPost } from '../services/api';

const Page = styled.div`
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
  color: #0f172a;
`;

const Navbar = styled.header`
  height: 72px;
  padding: 0 48px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;

  @media (max-width: 720px) {
    padding: 0 20px;
  }
`;

const Wordmark = styled(Link)`
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #0f172a;
  text-decoration: none;
`;

const Main = styled.main`
  flex: 1;
  width: 100%;
  max-width: 1040px;
  margin: 48px auto;
  padding: 0 24px;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 36px;
`;

const Title = styled.h1`
  margin: 0 0 8px;
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.02em;
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 15px;
  color: #475569;
`;

const BillingPill = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  padding: 6px 14px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  color: #334155;

  span {
    color: #64748b;
    font-weight: 500;
  }
`;

const PlanGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
  }
`;

const PlanCard = styled.div`
  background: #ffffff;
  border: 2px solid ${(p) => (p.$selected ? 'var(--primary-color, #047857)' : '#e2e8f0')};
  border-radius: 14px;
  padding: 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
  cursor: pointer;
  box-shadow: ${(p) => (p.$selected ? '0 8px 24px rgba(4, 120, 87, 0.12)' : '0 1px 2px rgba(15, 23, 42, 0.04)')};
`;

const PlanName = styled.div`
  font-size: 18px;
  font-weight: 800;
  color: #0f172a;
`;

const Price = styled.div`
  font-size: 34px;
  font-weight: 800;
  color: #0f172a;
  margin: 10px 0 4px;

  span {
    font-size: 14px;
    font-weight: 500;
    color: #64748b;
  }
`;

const FeatureList = styled.ul`
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 13.5px;
  color: #334155;

  li::before {
    content: '✓ ';
    color: var(--primary-color, #047857);
    font-weight: 700;
  }
`;

const SelectBtn = styled.button`
  width: 100%;
  padding: 11px 16px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 8px;
  border: 1px solid ${(p) => (p.$selected ? 'var(--primary-color, #047857)' : '#cbd5e1')};
  background: ${(p) => (p.$selected ? 'var(--primary-color, #047857)' : '#ffffff')};
  color: ${(p) => (p.$selected ? '#ffffff' : '#0f172a')};
  cursor: pointer;
`;

const Actions = styled.div`
  margin-top: 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

const BackLink = styled(Link)`
  font-size: 14px;
  font-weight: 600;
  color: #475569;
  text-decoration: none;

  &:hover {
    color: #0f172a;
  }
`;

const SubmitBtn = styled.button`
  padding: 12px 28px;
  font-size: 14.5px;
  font-weight: 600;
  border: none;
  border-radius: 8px;
  background: var(--primary-color, #047857);
  color: #ffffff;
  cursor: pointer;

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;

const ErrorBox = styled.div`
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: 8px;
  background: #fee2e2;
  color: #991b1b;
  font-size: 13.5px;
`;

const FALLBACK_PLANS = [
  {
    key: 'free',
    name: 'Free',
    price: '₹0',
    period: '/mo',
    features: ['Up to 5 team members', '1 GB workspace storage', 'Basic RBAC roles'],
  },
  {
    key: 'starter',
    name: 'Starter',
    price: '₹999',
    period: '/mo',
    features: ['Up to 10 team members', '5 GB workspace storage', 'Custom branding & audit logs'],
  },
  {
    key: 'business',
    name: 'Business',
    price: '₹4,999',
    period: '/mo',
    features: ['Up to 100 team members', '100 GB workspace storage', 'Metered API keys & webhooks'],
  },
];

export function PlansPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const savedDraft = JSON.parse(sessionStorage.getItem('tenantos_register_draft') || 'null');
  const formData = location.state?.formData || savedDraft;

  const [plans, setPlans] = useState(FALLBACK_PLANS);
  const [selectedPlan, setSelectedPlan] = useState('starter');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdSubdomain, setCreatedSubdomain] = useState('');

  useEffect(() => {
    apiGet('/plans')
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPlans(
            data.map((p) => ({
              key: p.key || p.slug || p.name?.toLowerCase(),
              name: p.name,
              price: p.priceDisplay || `₹${p.priceMonthly ?? 0}`,
              period: '/mo',
              features: p.features || [`Up to ${p.maxSeats || 10} seats`, `${p.storageGb || 5} GB storage`],
            }))
          );
        }
      })
      .catch(() => {
        // Keep FALLBACK_PLANS when offline
      });
  }, []);

  async function handleFinish() {
    if (!formData?.companyName || !formData?.email) {
      navigate('/register');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await apiPost('/onboarding/register', { ...formData, plan: selectedPlan });
      sessionStorage.removeItem('tenantos_register_draft');
      setCreatedSubdomain(formData.subdomain);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (createdSubdomain) {
    const loginUrl = `http://${createdSubdomain}.localhost:5173/login`;
    return (
      <Page>
        <Navbar>
          <Wordmark to="/login">TenantOS</Wordmark>
          <a href={loginUrl} style={{ fontSize: '14px', fontWeight: 500, color: '#475569', textDecoration: 'none' }}>
            Sign In
          </a>
        </Navbar>
        <Main style={{ maxWidth: '620px' }}>
          <div style={{ background: '#ecfdf5', border: '1px solid #bbf7d0', borderRadius: '14px', padding: '32px', textAlign: 'center' }}>
            <h1 style={{ margin: '0 0 12px', fontSize: '24px', fontWeight: 800, color: '#065f46' }}>
              Company created
            </h1>
            <p style={{ margin: '0 0 20px', fontSize: '15px', lineHeight: 1.6, color: '#064e3b' }}>
              Company created. Check your email to verify, then sign in at{' '}
              <a href={loginUrl} style={{ color: '#047857', fontWeight: 700 }}>
                {createdSubdomain}.localhost:5173/login
              </a>
            </p>
            <a
              href={loginUrl}
              style={{
                display: 'inline-block',
                padding: '11px 22px',
                borderRadius: '8px',
                background: 'var(--primary-color, #047857)',
                color: '#ffffff',
                fontSize: '14px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Go to {createdSubdomain}.localhost:5173/login
            </a>
          </div>
        </Main>
      </Page>
    );
  }

  return (
    <Page>
      <Navbar>
        <Wordmark to="/login">TenantOS</Wordmark>
        <Link to="/login" style={{ fontSize: '14px', fontWeight: 500, color: '#475569', textDecoration: 'none' }}>
          Sign In
        </Link>
      </Navbar>

      <Main>
        <Header>
          <Title>Choose your workspace plan</Title>
          <Subtitle>
            {formData?.companyName
              ? `Launching ${formData.companyName} (${formData.subdomain}.tenantos.com)`
              : 'Simple monthly pricing for growing multi-tenant teams.'}
          </Subtitle>
          <BillingPill>
            Monthly billing <span>&middot; Annual billing coming soon</span>
          </BillingPill>
        </Header>

        <PlanGrid>
          {plans.map((plan) => {
            const active = selectedPlan === plan.key;
            return (
              <PlanCard key={plan.key} $selected={active} onClick={() => setSelectedPlan(plan.key)}>
                <div>
                  <PlanName>{plan.name}</PlanName>
                  <Price>
                    {plan.price} <span>{plan.period}</span>
                  </Price>
                  <FeatureList>
                    {plan.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </FeatureList>
                </div>
                <SelectBtn type="button" $selected={active}>
                  {active ? 'Selected' : `Choose ${plan.name}`}
                </SelectBtn>
              </PlanCard>
            );
          })}
        </PlanGrid>

        {error && <ErrorBox role="alert">{error}</ErrorBox>}

        <Actions>
          <BackLink to="/register" state={{ formData }}>
            &larr; Back to company details
          </BackLink>
          <SubmitBtn type="button" disabled={submitting} onClick={handleFinish}>
            {submitting ? 'Creating workspace...' : formData ? 'Create Workspace \u2192' : 'Continue to Register \u2192'}
          </SubmitBtn>
        </Actions>
      </Main>
    </Page>
  );
}

export default PlansPage;
