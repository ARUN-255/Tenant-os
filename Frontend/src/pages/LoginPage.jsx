// LoginPage.jsx: Spacious full-viewport multi-role login with below-the-fold footer. Written by Arun.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../context/AuthProvider';

const Page = styled.div`
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  color: var(--text-primary);
`;

const Navbar = styled.header`
  position: sticky;
  top: 0;
  z-index: 20;
  width: 100%;
  height: 72px;
  padding: 0 48px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  @media (max-width: 720px) {
    padding: 0 20px;
  }
`;

const Wordmark = styled(Link)`
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--text-primary);
  text-decoration: none;
`;

const NavLinks = styled.nav`
  display: flex;
  align-items: center;
  gap: 28px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);

  a {
    text-decoration: none;
    &:hover {
      color: var(--text-primary);
    }
  }

  @media (max-width: 720px) {
    gap: 14px;
    font-size: 13px;
  }
`;

const NavButton = styled(Link)`
  padding: 10px 20px;
  border-radius: var(--radius-sm);
  background-color: var(--primary-color);
  color: #ffffff !important;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    filter: brightness(0.92);
  }
`;

const SplitMain = styled.main`
  width: 100%;
  min-height: calc(100vh - 72px);
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
    min-height: auto;
  }
`;

const LeftPanel = styled.section`
  background: linear-gradient(160deg, #f0fdf4 0%, #f8fafc 100%);
  border-right: 1px solid var(--border-color);
  padding: 96px 64px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  @media (max-width: 960px) {
    border-right: none;
    border-bottom: 1px solid var(--border-color);
    padding: 56px 24px;
  }
`;

const LeftInner = styled.div`
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  gap: 26px;
`;

const Headline = styled.h1`
  margin: 0;
  font-size: 48px;
  line-height: 1.1;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--text-primary);

  @media (max-width: 600px) {
    font-size: 34px;
  }
`;

const Lead = styled.p`
  margin: 0;
  font-size: 17px;
  line-height: 1.65;
  color: var(--text-secondary);
`;

const PillRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

const FeaturePill = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  background: #ffffff;
  border: 1px solid var(--border-color);
  border-radius: 999px;
  box-shadow: var(--shadow-sm);
`;

const PreviewCard = styled.div`
  margin-top: 12px;
  background: #ffffff;
  border: 1px solid var(--border-color);
  border-top: 3px solid var(--primary-color);
  border-radius: var(--radius-lg);
  padding: 28px;
  box-shadow: var(--shadow-md);
`;

const PreviewHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
`;

const PreviewEyebrow = styled.div`
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
`;

const PreviewDomain = styled.div`
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  margin-top: 4px;
`;

const StatusPill = styled.span`
  font-size: 12px;
  font-weight: 600;
  padding: 5px 12px;
  border-radius: 999px;
  background: #dcfce7;
  color: #166534;
`;

const MetricGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
`;

const MetricBox = styled.div`
  background: #f8fafc;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 16px;
`;

const MetricLabel = styled.div`
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 6px;
`;

const MetricValue = styled.div`
  font-size: 22px;
  font-weight: 800;
  color: ${(p) => p.$accent || 'var(--text-primary)'};
`;

const RightPanel = styled.section`
  background: #ffffff;
  padding: 96px 48px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  @media (max-width: 960px) {
    padding: 56px 24px;
  }
`;

const RightInner = styled.div`
  width: 100%;
  max-width: 480px;
`;

const Eyebrow = styled.div`
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 8px;
`;

const CardTitle = styled.h2`
  margin: 0 0 6px;
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--text-primary);
`;

const CardSubtitle = styled.p`
  margin: 0 0 28px;
  font-size: 15px;
  color: var(--text-secondary);
`;

const FormCard = styled.div`
  background: #ffffff;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 32px;
  box-shadow: var(--shadow-sm);
`;

const RoleTabs = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  background: #f1f5f9;
  padding: 5px;
  border-radius: var(--radius-sm);
  margin-bottom: 14px;
`;

const RoleTab = styled.button`
  padding: 10px 6px;
  font-size: 13px;
  font-weight: 600;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  background: ${(p) => (p.$active ? '#ffffff' : 'transparent')};
  color: ${(p) => (p.$active ? 'var(--text-primary)' : 'var(--text-secondary)')};
  box-shadow: ${(p) => (p.$active ? 'var(--shadow-sm)' : 'none')};
  line-height: 1.2;
`;

const RoleHint = styled.p`
  margin: 0 0 22px;
  font-size: 13.5px;
  color: var(--text-secondary);

  strong {
    color: var(--primary-color);
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 14px;
  font-size: 15px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: #ffffff;
  color: var(--text-primary);
  outline: none;

  &:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px var(--primary-soft);
  }
`;

const RowBetween = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13.5px;
`;

const CheckboxLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text-secondary);
  cursor: pointer;
`;

const ForgotLink = styled(Link)`
  color: var(--primary-color);
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

const SubmitBtn = styled.button`
  width: 100%;
  padding: 13px 18px;
  font-size: 15px;
  font-weight: 600;
  border: none;
  border-radius: var(--radius-sm);
  background-color: var(--primary-color);
  color: #ffffff;
  cursor: pointer;

  &:hover:not(:disabled) {
    filter: brightness(0.92);
  }

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 22px 0 18px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  text-transform: uppercase;

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--border-color);
  }
`;

const SocialRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
`;

const SocialBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 14px;
  font-size: 13.5px;
  font-weight: 600;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: #ffffff;
  color: var(--text-primary);
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;

  &:hover {
    background: var(--bg-subtle);
    border-color: #94a3b8;
  }
`;

const ErrorBox = styled.div`
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--danger-bg);
  color: var(--danger-text);
  font-size: 13.5px;
`;

const NewCompanyBanner = styled.div`
  margin-top: 20px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: var(--radius-md);
  padding: 20px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`;

const BannerTitle = styled.div`
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #166534;
`;

const BannerText = styled.div`
  font-size: 13.5px;
  color: #14532d;
  margin-top: 4px;
`;

const BannerBtn = styled(Link)`
  padding: 10px 16px;
  background: #ffffff;
  border: 1px solid #bbf7d0;
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 600;
  color: #166534;
  text-decoration: none;
  white-space: nowrap;

  &:hover {
    background: #dcfce7;
  }
`;

const Footer = styled.footer`
  width: 100%;
  background: #0f172a;
  color: #94a3b8;
  padding: 64px 48px 36px;
`;

const FooterGrid = styled.div`
  max-width: 1280px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr;
  gap: 40px;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`;

const FooterBrand = styled.div`
  font-size: 20px;
  font-weight: 800;
  color: #ffffff;
  margin-bottom: 12px;
`;

const FooterHeading = styled.div`
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #e2e8f0;
  margin-bottom: 14px;
`;

const FooterList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 14px;

  a {
    color: #94a3b8;
    text-decoration: none;
    &:hover {
      color: #ffffff;
    }
  }
`;

const FooterBottom = styled.div`
  max-width: 1280px;
  margin: 40px auto 0;
  padding-top: 20px;
  border-top: 1px solid #1e293b;
  font-size: 13px;
  color: #64748b;
`;

const ROLES = [
  { key: 'owner', label: 'Owner', desc: 'Platform owner with full tenant console access.' },
  { key: 'admin', label: 'Admin', desc: 'Company administrator for your tenant workspace.' },
  { key: 'manager', label: 'Manager', desc: 'Team manager with invites and data access.' },
  { key: 'user', label: 'User / Tenant', desc: 'Standard workspace member access.' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const activeRole = ROLES.find((r) => r.key === role) || ROLES[1];

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Page>
      <Navbar>
        <Wordmark to="/login">TenantOS</Wordmark>
        <NavLinks>
          <Link to="/register/plans">Pricing &amp; Plans</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/register">Register Company</Link>
          <NavButton to="/login">Sign In</NavButton>
        </NavLinks>
      </Navbar>

      <SplitMain>
        <LeftPanel>
          <LeftInner>
            <Headline>One platform. Every tenant isolated.</Headline>
            <Lead>
              Dedicated subdomain routing, strict row-level data boundaries, and
              real-time subscription metering—built for modern B2B teams.
            </Lead>

            <PillRow>
              <FeaturePill>RBAC</FeaturePill>
              <FeaturePill>Data Isolation</FeaturePill>
              <FeaturePill>Live Billing</FeaturePill>
            </PillRow>

            <PreviewCard>
              <PreviewHeader>
                <div>
                  <PreviewEyebrow>Live Tenant Isolation</PreviewEyebrow>
                  <PreviewDomain>acme.tenantos.com</PreviewDomain>
                </div>
                <StatusPill>Active</StatusPill>
              </PreviewHeader>
              <MetricGrid>
                <MetricBox>
                  <MetricLabel>Active Tenants</MetricLabel>
                  <MetricValue>1,284</MetricValue>
                </MetricBox>
                <MetricBox>
                  <MetricLabel>Isolation</MetricLabel>
                  <MetricValue $accent="#16a34a">100%</MetricValue>
                </MetricBox>
                <MetricBox>
                  <MetricLabel>Avg Latency</MetricLabel>
                  <MetricValue>14ms</MetricValue>
                </MetricBox>
              </MetricGrid>
            </PreviewCard>
          </LeftInner>
        </LeftPanel>

        <RightPanel>
          <RightInner>
            <Eyebrow>Multi-Tenant Access</Eyebrow>
            <CardTitle>Sign in to your workspace</CardTitle>
            <CardSubtitle>Select your access role and enter your organization credentials.</CardSubtitle>

            <FormCard>
              <RoleTabs role="tablist">
                {ROLES.map((item) => (
                  <RoleTab
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={role === item.key}
                    $active={role === item.key}
                    onClick={() => setRole(item.key)}
                  >
                    {item.label}
                  </RoleTab>
                ))}
              </RoleTabs>

              <RoleHint>
                Signing in as <strong>{activeRole.label}</strong> &mdash; {activeRole.desc}
              </RoleHint>

              <Form onSubmit={handleSubmit}>
                {error && <ErrorBox role="alert">{error}</ErrorBox>}

                <Field>
                  <Label htmlFor="login-email">Work Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="aarav.sharma@acmetech.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Field>

                <Field>
                  <Label htmlFor="login-password">Password</Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </Field>

                <RowBetween>
                  <CheckboxLabel>
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                    />
                    Remember me
                  </CheckboxLabel>
                  <ForgotLink to="/forgot-password">Forgot password?</ForgotLink>
                </RowBetween>

                <SubmitBtn type="submit" disabled={submitting}>
                  {submitting ? 'Signing in...' : 'Sign In \u2192'}
                </SubmitBtn>
              </Form>

              <Divider>Or continue with</Divider>

              <SocialRow>
                <SocialBtn type="button" onClick={() => (window.location.href = '/api/auth/google/start')}>
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
                    <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"/>
                    <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"/>
                    <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
                  </svg>
                  Google
                </SocialBtn>
                <SocialBtn type="button" onClick={() => setError('Microsoft sign-in is not configured yet.')}>
                  <svg width="16" height="16" viewBox="0 0 21 21" aria-hidden="true">
                    <rect x="1" y="1" width="9" height="9" fill="#f25022"/>
                    <rect x="11" y="1" width="9" height="9" fill="#7fba00"/>
                    <rect x="1" y="11" width="9" height="9" fill="#00a4ef"/>
                    <rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
                  </svg>
                  Microsoft
                </SocialBtn>
              </SocialRow>
            </FormCard>

            <NewCompanyBanner>
              <div>
                <BannerTitle>New Company?</BannerTitle>
                <BannerText>Launch an isolated tenant workspace in 60 seconds.</BannerText>
              </div>
              <BannerBtn to="/register">Register your Company &rarr;</BannerBtn>
            </NewCompanyBanner>
          </RightInner>
        </RightPanel>
      </SplitMain>

      <Footer>
        <FooterGrid>
          <div>
            <FooterBrand>TenantOS</FooterBrand>
            <div style={{ fontSize: '14px', lineHeight: 1.6, maxWidth: '320px' }}>
              Multi-tenant infrastructure for modern B2B teams. Dedicated subdomain routing,
              strict row-level isolation, and live subscription metering.
            </div>
          </div>
          <div>
            <FooterHeading>Platform</FooterHeading>
            <FooterList>
              <Link to="/login">Product Overview</Link>
              <Link to="/register/plans">Pricing &amp; Plans</Link>
              <Link to="/register">Register Company</Link>
            </FooterList>
          </div>
          <div>
            <FooterHeading>Support &amp; Legal</FooterHeading>
            <FooterList>
              <a href="mailto:support@tenantos.com" style={{ color: '#4ade80' }}>support@tenantos.com</a>
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/privacy">Terms of Service</Link>
            </FooterList>
          </div>
        </FooterGrid>
        <FooterBottom>&copy; {new Date().getFullYear()} TenantOS. Built for scale.</FooterBottom>
      </Footer>
    </Page>
  );
}

export default LoginPage;
