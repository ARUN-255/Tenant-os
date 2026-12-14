import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AuthShell } from '../../components/auth/AuthShell';
import { Button } from '../../components/common/Button';
import { authService } from '../../services/authService';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await authService.requestPasswordReset(email);
      setSentTo(res.sentTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process password reset request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Reset Password"
      subtitle="Enter your registered email address to receive password reset instructions."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-medium text-[#526BD6] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </Link>
          <Link to="/" className="font-medium text-[#737373] hover:text-[#252525]">
            Return to Home
          </Link>
        </div>
      }
    >
      {sentTo ? (
        <div className="space-y-4 rounded-xl border border-[#CDE7BC] bg-[#F2FAED] p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#4A7D2A]" />
            <div>
              <div className="text-sm font-semibold text-[#252525]">
                Password reset request submitted
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                If an active operator or workspace account is associated with{' '}
                <span className="font-mono font-medium text-[#252525]">{sentTo}</span>, password
                recovery instructions have been issued.
              </p>
            </div>
          </div>
          <Link to="/login" className="inline-block">
            <Button variant="secondary" size="sm">
              Return to Sign In
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? (
            <div className="rounded-xl border border-[#F7C2C8] bg-[#FDF1F2] px-3.5 py-2.5 text-xs font-medium text-[#B82838]">
              {error}
            </div>
          ) : null}

          <div>
            <label htmlFor="reset-email" className="block text-xs font-medium text-[#252525]">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.in"
                className="w-full rounded-lg border border-[#EAEAEA] bg-white py-2 pr-3 pl-9 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
              />
            </div>
          </div>

          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? 'Submitting Request...' : 'Send Reset Link'}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
