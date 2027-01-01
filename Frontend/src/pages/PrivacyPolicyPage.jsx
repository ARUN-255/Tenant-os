// PrivacyPolicyPage.jsx: Public light-theme privacy policy page linked from navbar and footer. Written by Arun.
import { Link } from 'react-router-dom';
import styled from 'styled-components';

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
  gap: 16px;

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

const NavLinks = styled.nav`
  display: flex;
  align-items: center;
  gap: 24px;
  font-size: 14px;
  font-weight: 500;
  color: #475569;

  a {
    text-decoration: none;
    &:hover {
      color: #0f172a;
    }
  }
`;

const Main = styled.main`
  flex: 1;
  width: 100%;
  max-width: 820px;
  margin: 48px auto;
  padding: 0 24px;
`;

const Card = styled.article`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 40px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);

  @media (max-width: 600px) {
    padding: 24px;
  }
`;

const Title = styled.h1`
  margin: 0 0 8px;
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.02em;
`;

const Updated = styled.p`
  margin: 0 0 28px;
  font-size: 13.5px;
  color: #64748b;
`;

const Section = styled.section`
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }

  h2 {
    margin: 0 0 8px;
    font-size: 18px;
    font-weight: 700;
    color: #0f172a;
  }

  p,
  li {
    font-size: 14.5px;
    line-height: 1.7;
    color: #334155;
  }

  ul {
    margin: 8px 0 0;
    padding-left: 20px;
  }
`;

const Footer = styled.footer`
  background: #0f172a;
  color: #94a3b8;
  padding: 24px 48px;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;

  a {
    color: #e2e8f0;
    text-decoration: none;
    &:hover {
      text-decoration: underline;
    }
  }
`;

export function PrivacyPolicyPage() {
  return (
    <Page>
      <Navbar>
        <Wordmark to="/login">TenantOS</Wordmark>
        <NavLinks>
          <Link to="/register/plans">Pricing &amp; Plans</Link>
          <Link to="/register">Register Company</Link>
          <Link to="/login">Sign In</Link>
        </NavLinks>
      </Navbar>

      <Main>
        <Card>
          <Title>Privacy Policy</Title>
          <Updated>Effective date: January 1, 2027</Updated>

          <Section>
            <h2>1. Workspace Data Isolation</h2>
            <p>
              TenantOS is built as a multi-tenant platform. Each registered company operates inside
              an isolated workspace boundary, and user data is strictly scoped to its owning tenant.
            </p>
          </Section>

          <Section>
            <h2>2. Information We Collect</h2>
            <ul>
              <li>Account details such as name, work email address, and assigned workspace role.</li>
              <li>Organization details including company name, workspace subdomain, and plan tier.</li>
              <li>Security and audit events such as sign-in timestamps, role changes, and API usage counts.</li>
            </ul>
          </Section>

          <Section>
            <h2>3. Billing &amp; Payments</h2>
            <p>
              Subscription billing is processed via Stripe. TenantOS does not store full credit or
              debit card numbers on its servers.
            </p>
          </Section>

          <Section>
            <h2>4. Contact</h2>
            <p>
              For privacy or data export requests, contact us at{' '}
              <a href="mailto:support@tenantos.com" style={{ color: 'var(--primary-color, #047857)', fontWeight: 600 }}>
                support@tenantos.com
              </a>
              .
            </p>
          </Section>
        </Card>
      </Main>

      <Footer>
        <span>&copy; {new Date().getFullYear()} TenantOS</span>
        <div style={{ display: 'flex', gap: '20px' }}>
          <Link to="/login">Sign In</Link>
          <Link to="/register/plans">Pricing &amp; Plans</Link>
        </div>
      </Footer>
    </Page>
  );
}

export default PrivacyPolicyPage;
