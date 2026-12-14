import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthShell } from '../../components/auth/AuthShell';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useControlPlane } from '../../context/ControlPlaneContext';
import { useToast } from '../../context/ToastContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { refreshTenants } = useControlPlane();
  const { addToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const signedInUser = await login({ email, password, rememberMe });
      await refreshTenants();
      addToast({
        title: `Welcome back, ${signedInUser.fullName}`,
        description: signedInUser.organization,
        tone: 'success',
      });
      if (signedInUser.isPlatformAdmin) {
        navigate('/admin', { replace: true });
      } else {
        navigate('/workspace', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Sign in to TenantOS"
      subtitle="Enter your work email and password to open your portal."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            New to TenantOS?{' '}
            <Link to="/register" className="font-semibold text-[#4A7D2A] hover:underline">
              Create account
            </Link>
          </span>
          <Link to="/" className="font-medium text-[#737373] hover:text-[#252525]">
            Return to Home
          </Link>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error ? (
          <div className="rounded-xl border border-[#F7C2C8] bg-[#FDF1F2] px-3.5 py-2.5 text-xs font-medium text-[#B82838]">
            {error}
          </div>
        ) : null}

        <div>
          <label htmlFor="login-email" className="block text-xs font-medium text-[#252525]">
            Email Address
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.in"
              className="w-full rounded-lg border border-[#EAEAEA] bg-white py-2 pr-3 pl-9 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="block text-xs font-medium text-[#252525]">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[#526BD6] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-[#EAEAEA] bg-white py-2 pr-10 pl-9 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute top-2 right-2.5 rounded p-1 text-[#737373] hover:text-[#252525]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-[#525252]">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-[#D4D4D4] accent-[#8BCB62]"
          />
          <span>Keep me signed in on this browser</span>
        </label>

        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Signing in...' : 'Sign In'}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>
    </AuthShell>
  );
}
