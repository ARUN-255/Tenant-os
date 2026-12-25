// LoginPage.jsx: Displays the responsive tenant-branded Stitch login card with dark surface tokens, error state, and CSS-variable theming. Written by Arun.
import { useState } from 'react';
import styled from 'styled-components';

const PageWrapper = styled.main`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background-color: #0e141e;
  color: #e6edf3;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;

  @media (max-width: 480px) {
    padding: 16px;
    justify-content: center;
  }
`;

const Container = styled.div`
  width: 100%;
  max-width: 448px;
  display: flex;
  flex-direction: column;
  gap: 16px;

  @media (max-width: 480px) {
    gap: 12px;
  }
`;

const Card = styled.article`
  background-color: #1a2332;
  border: 1px solid #2b3648;
  border-radius: 6px;
  padding: 32px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  gap: 24px;
  text-align: left;

  @media (max-width: 480px) {
    padding: 24px 20px;
    gap: 20px;
  }
`;

const Header = styled.header`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
`;

const LogoImg = styled.img`
  height: 44px;
  max-width: 180px;
  object-fit: contain;
  border-radius: 4px;

  @media (max-width: 480px) {
    height: 38px;
  }
`;

const LogoFallback = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 4px;
  background-color: var(--primary-color);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;

  @media (max-width: 480px) {
    width: 40px;
    height: 40px;
    font-size: 16px;
  }
`;

const HeadingGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Heading = styled.h1`
  margin: 0;
  font-size: 24px;
  line-height: 32px;
  letter-spacing: -0.25px;
  font-weight: 600;
  color: #e6edf3;

  @media (max-width: 480px) {
    font-size: 20px;
    line-height: 28px;
  }
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 18px;
  color: #8b98a9;
`;

const TenantName = styled.span`
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  font-size: 12px;
  color: #e6edf3;
`;

const ErrorBanner = styled.div`
  padding: 10px 14px;
  border-radius: 4px;
  background-color: #2d161b;
  border: 1px solid rgba(239, 68, 68, 0.35);
  color: #fca5a5;
  font-size: 13px;
  line-height: 18px;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const LabelRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const Label = styled.label`
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: #e6edf3;
`;

const ForgotLink = styled.a`
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--primary-color);
  text-decoration: none;
  white-space: nowrap;

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
    border-radius: 2px;
  }
`;

const Input = styled.input`
  width: 100%;
  box-sizing: border-box;
  padding: 8px 12px;
  border-radius: 4px;
  background-color: #141b26;
  border: 1px solid #2b3648;
  font-size: 14px;
  line-height: 20px;
  color: #e6edf3;
  outline: none;
  transition: border-color 120ms ease-out, box-shadow 120ms ease-out;

  &::placeholder {
    color: #8b98a9;
  }

  &:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary-color) 25%, transparent);
  }

  @media (max-width: 480px) {
    padding: 10px 12px;
    font-size: 16px;
  }
`;

const SubmitButton = styled.button`
  width: 100%;
  margin-top: 4px;
  padding: 10px 16px;
  border: none;
  border-radius: 4px;
  background-color: var(--primary-color);
  color: #ffffff;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 120ms ease-out;

  &:hover:not(:disabled) {
    opacity: 0.9;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }

  @media (max-width: 480px) {
    padding: 12px 16px;
    font-size: 15px;
  }
`;

const FooterText = styled.p`
  margin: 0;
  text-align: center;
  font-size: 13px;
  line-height: 18px;
  color: #8b98a9;

  @media (max-width: 480px) {
    font-size: 12px;
  }
`;

export function LoginPage({ name, logoUrl, onLogin, error }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const initial = name ? name.trim().charAt(0).toUpperCase() : 'T';

  async function handleSubmit(event) {
    event.preventDefault();
    if (!onLogin || submitting) return;
    setSubmitting(true);
    try {
      await onLogin(email.trim());
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageWrapper>
      <Container>
        <Card>
          <Header>
            {logoUrl && !logoFailed ? (
              <LogoImg
                src={logoUrl}
                alt={`${name} logo`}
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <LogoFallback aria-hidden="true">{initial}</LogoFallback>
            )}
            <HeadingGroup>
              <Heading>Welcome back</Heading>
              <Subtitle>
                Sign in to <TenantName>{name}</TenantName>
              </Subtitle>
            </HeadingGroup>
          </Header>

          {error && <ErrorBanner role="alert">{error}</ErrorBanner>}

          <Form onSubmit={handleSubmit}>
            <FieldGroup>
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                autoComplete="email"
                required
              />
            </FieldGroup>

            <FieldGroup>
              <LabelRow>
                <Label htmlFor="login-password">Password</Label>
                <ForgotLink href="#forgot-password">Forgot password?</ForgotLink>
              </LabelRow>
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter any password (dev login)"
                autoComplete="current-password"
                required
              />
            </FieldGroup>

            <SubmitButton type="submit" disabled={submitting}>
              {submitting ? 'Logging in...' : 'Log in'}
            </SubmitButton>
          </Form>
        </Card>

        <FooterText>Protected by TenantOS workspace isolation</FooterText>
      </Container>
    </PageWrapper>
  );
}

export default LoginPage;
