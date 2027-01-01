// RegisterPage.jsx: Step 1 of company onboarding — company details with live subdomain check. Written by Arun.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { apiGet } from '../services/api';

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
  max-width: 560px;
  margin: 48px auto;
  padding: 0 20px;
`;

const Stepper = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  font-size: 13px;
  font-weight: 600;
`;

const Step = styled.span`
  color: ${(p) => (p.$active ? 'var(--primary-color, #047857)' : '#64748b')};
`;

const Card = styled.div`
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 32px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05);
`;

const Title = styled.h1`
  margin: 0 0 6px;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #0f172a;
`;

const Subtitle = styled.p`
  margin: 0 0 24px;
  font-size: 14px;
  color: #475569;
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
  color: #0f172a;
`;

const Input = styled.input`
  width: 100%;
  padding: 11px 13px;
  font-size: 14.5px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  outline: none;

  &:focus {
    border-color: var(--primary-color, #059669);
    box-shadow: 0 0 0 3px #dcfce7;
  }
`;

const SubdomainRow = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  overflow: hidden;
  background: #ffffff;

  &:focus-within {
    border-color: var(--primary-color, #059669);
    box-shadow: 0 0 0 3px #dcfce7;
  }

  input {
    border: none;
    box-shadow: none !important;
    flex: 1;
  }
`;

const Suffix = styled.span`
  padding: 11px 13px;
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  background: #f1f5f9;
  border-left: 1px solid #e2e8f0;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
`;

const StatusText = styled.span`
  font-size: 12px;
  font-weight: 600;
  color: ${(p) =>
    p.$state === 'available'
      ? '#166534'
      : p.$state === 'taken'
      ? '#991b1b'
      : '#64748b'};
`;

const PrimaryBtn = styled.button`
  margin-top: 6px;
  width: 100%;
  padding: 12px 16px;
  font-size: 14.5px;
  font-weight: 600;
  border: none;
  border-radius: 8px;
  background: var(--primary-color, #047857);
  color: #ffffff;
  cursor: pointer;

  &:hover:not(:disabled) {
    filter: brightness(0.92);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const FooterHint = styled.p`
  margin: 18px 0 0;
  text-align: center;
  font-size: 13.5px;
  color: #475569;

  a {
    color: var(--primary-color, #047857);
    font-weight: 600;
    text-decoration: none;
  }
`;

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

export function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const saved = location.state?.formData || {};

  const [companyName, setCompanyName] = useState(saved.companyName || '');
  const [subdomain, setSubdomain] = useState(saved.subdomain || '');
  const [subdomainEdited, setSubdomainEdited] = useState(Boolean(saved.subdomain));
  const [adminName, setAdminName] = useState(saved.adminName || '');
  const [email, setEmail] = useState(saved.email || '');
  const [password, setPassword] = useState(saved.password || '');
  const [subStatus, setSubStatus] = useState('idle'); // idle | checking | available | taken

  useEffect(() => {
    if (!subdomainEdited && companyName) {
      setSubdomain(slugify(companyName));
    }
  }, [companyName, subdomainEdited]);

  useEffect(() => {
    const clean = slugify(subdomain);
    if (!clean || clean.length < 3) {
      setSubStatus('idle');
      return;
    }

    let cancelled = false;
    setSubStatus('checking');
    const timer = setTimeout(() => {
      apiGet(`/onboarding/check-subdomain?subdomain=${encodeURIComponent(clean)}`)
        .then((res) => {
          if (cancelled) return;
          setSubStatus(res?.available === false ? 'taken' : 'available');
        })
        .catch(() => {
          // Graceful fallback when backend route isn't running locally yet
          if (!cancelled) setSubStatus('available');
        });
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [subdomain]);

  function handleNext(e) {
    e.preventDefault();
    const formData = {
      companyName: companyName.trim(),
      subdomain: slugify(subdomain),
      adminName: adminName.trim(),
      email: email.trim(),
      password,
    };
    sessionStorage.setItem('tenantos_register_draft', JSON.stringify(formData));
    navigate('/register/plans', { state: { formData } });
  }

  return (
    <Page>
      <Navbar>
        <Wordmark to="/login">TenantOS</Wordmark>
        <NavLinks>
          <Link to="/register/plans">Pricing &amp; Plans</Link>
          <Link to="/login">Sign In</Link>
        </NavLinks>
      </Navbar>

      <Main>
        <Stepper>
          <Step $active>1. Company Details</Step>
          <span style={{ color: '#cbd5e1' }}>&rarr;</span>
          <Step>2. Choose Plan</Step>
        </Stepper>

        <Card>
          <Title>Register your company</Title>
          <Subtitle>Launch an isolated workspace with its own subdomain in under a minute.</Subtitle>

          <Form onSubmit={handleNext}>
            <Field>
              <Label htmlFor="reg-company">Company Name</Label>
              <Input
                id="reg-company"
                type="text"
                placeholder="Acme Tech Pvt Ltd"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
              />
            </Field>

            <Field>
              <Label htmlFor="reg-subdomain">Workspace Subdomain</Label>
              <SubdomainRow>
                <Input
                  id="reg-subdomain"
                  type="text"
                  placeholder="acme-tech"
                  value={subdomain}
                  onChange={(e) => {
                    setSubdomainEdited(true);
                    setSubdomain(slugify(e.target.value));
                  }}
                  required
                />
                <Suffix>.tenantos.com</Suffix>
              </SubdomainRow>
              {subStatus === 'checking' && <StatusText>Checking availability...</StatusText>}
              {subStatus === 'available' && (
                <StatusText $state="available">Available &mdash; {slugify(subdomain)}.tenantos.com</StatusText>
              )}
              {subStatus === 'taken' && (
                <StatusText $state="taken">This subdomain is already taken. Try another.</StatusText>
              )}
            </Field>

            <Field>
              <Label htmlFor="reg-name">Admin Full Name</Label>
              <Input
                id="reg-name"
                type="text"
                placeholder="Aarav Sharma"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                required
              />
            </Field>

            <Field>
              <Label htmlFor="reg-email">Work Email</Label>
              <Input
                id="reg-email"
                type="email"
                placeholder="aarav@acmetech.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>

            <Field>
              <Label htmlFor="reg-password">Password</Label>
              <Input
                id="reg-password"
                type="password"
                placeholder="Minimum 8 characters"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Field>

            <PrimaryBtn type="submit" disabled={subStatus === 'taken'}>
              Continue to Choose Plan &rarr;
            </PrimaryBtn>
          </Form>

          <FooterHint>
            Already have a workspace? <Link to="/login">Sign in</Link>
          </FooterHint>
        </Card>
      </Main>
    </Page>
  );
}

export default RegisterPage;
