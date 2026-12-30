// LoginPage.jsx: Light-theme multi-role login with navbar, editorial panel, and slate footer. Written by Arun.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../context/AuthProvider';

const Page = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-page);
  color: var(--text-primary);
`;

const Navbar = styled.header`
  width: 100%;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-color);
  padding: 0 32px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`;

const Wordmark = styled(Link)`
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--text-primary);
  text-decoration: none;
`;

const NavLinks = styled.nav`
  display: flex;
  align-items: center;
  gap: 24px;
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
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  background-color: var(--primary-color);
  color: var(--text-inverse) !important;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    background-color: var(--primary-hover);
  }
`;

const Main = styled.main`
  flex: 1;
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  padding: 48px 24px;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 48px;
  align-items: center;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    gap: 32px;
    padding: 32px 20px;
  }
`;

const Editorial = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Headline = styled.h1`
  margin: 0;
  font-size: 40px;
  line-height: 1.15;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--text-primary);

  @media (max-width: 600px) {
    font-size: 30px;
  }
`;

const Lead = styled.p`
  margin: 0;
  font-size: 16px;
  line-height: 1.6;
  color: var(--text-secondary);
  max-width: 480px;
`;

const FeatureList = styled.ul`
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 14px;
  color: var(--text-secondary);

  li {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  li::before {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: var(--primary-color);
    flex-shrink: 0;
  }
`;

const FormCard = styled.div`
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  padding: 32px;
`;

const CardTitle = styled.h2`
  margin: 0 0 6px;
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
`;

const CardSubtitle = styled.p`
  margin: 0 0 24px;
  font-size: 14px;
  color: var(--text-secondary);
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 12px;
  font-size: 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--text-primary);
  outline: none;

  &:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px var(--primary-soft);
  }
`;

const SubmitBtn = styled.button`
  margin-top: 4px;
  width: 100%;
  padding: 11px 16px;
  font-size: 14px;
  font-weight: 600;
  border: none;
  border-radius: var(--radius-sm);
  background-color: var(--primary-color);
  color: var(--text-inverse);
  cursor: pointer;

  &:hover:not(:disabled) {
    background-color: var(--primary-hover);
  }

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;

const ErrorBox = styled.div`
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--danger-bg);
  color: var(--danger-text);
  font-size: 13px;
`;

const FooterHint = styled.p`
  margin: 18px 0 0;
  text-align: center;
  font-size: 13px;
  color: var(--text-secondary);

  a {
    color: var(--primary-color);
    font-weight: 600;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
`;

const Footer = styled.footer`
  background-color: var(--bg-footer);
  color: #cbd5e1;
  padding: 20px 32px;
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

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/users');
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

      <Main>
        <Editorial>
          <Headline>One platform. Every tenant isolated.</Headline>
          <Lead>
            Manage workspaces, role-based access, teams, billing, and security controls
            from a single white-labeled platform built for growing teams.
          </Lead>
          <FeatureList>
            <li>Dedicated database isolation per company workspace</li>
            <li>Granular role-based permissions across navigation and APIs</li>
            <li>Usage metering and monthly Stripe billing built in</li>
          </FeatureList>
        </Editorial>

        <FormCard>
          <CardTitle>Sign in to TenantOS</CardTitle>
          <CardSubtitle>Enter your workspace credentials to continue.</CardSubtitle>

          <Form onSubmit={handleSubmit}>
            {error && <ErrorBox role="alert">{error}</ErrorBox>}

            <Field>
              <Label htmlFor="login-email">Work Email</Label>
              <Input
                id="login-email"
                type="email"
                placeholder="you@company.com"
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

            <SubmitBtn type="submit" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'}
            </SubmitBtn>
          </Form>

          <FooterHint>
            New company? <Link to="/register">Register your workspace</Link>
          </FooterHint>
        </FormCard>
      </Main>

      <Footer>
        <span>&copy; {new Date().getFullYear()} TenantOS</span>
        <div style={{ display: 'flex', gap: '20px' }}>
          <Link to="/register/plans">Pricing &amp; Plans</Link>
          <Link to="/privacy">Privacy Policy</Link>
        </div>
      </Footer>
    </Page>
  );
}

export default LoginPage;
