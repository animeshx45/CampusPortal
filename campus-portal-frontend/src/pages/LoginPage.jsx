import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { authApi } from '../api/endpoints';
import CampusPortalLogo from '../components/common/CampusPortalLogo';
import Modal from '../components/common/Modal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function getErrMsg(err, fallback) {
  return (
    err?.response?.data?.message ||
    (typeof err?.response?.data === 'string' ? err.response.data : '') ||
    err?.message ||
    fallback
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Forgot Password Modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: email, 2: otp, 3: new password
  const [fpEmail, setFpEmail] = useState('');
  const [fpOtpDigits, setFpOtpDigits] = useState(['', '', '', '', '', '']);
  const [fpNewPassword, setFpNewPassword] = useState('');
  const [fpConfirmPassword, setFpConfirmPassword] = useState('');
  const [fpShowPass, setFpShowPass] = useState(false);
  const [fpLoading, setFpLoading] = useState(false);
  const [fpError, setFpError] = useState('');
  const [fpTimer, setFpTimer] = useState(0);
  const fpOtpRefs = useRef([]);

  useEffect(() => {
    if (fpTimer <= 0) return undefined;
    const id = setInterval(() => {
      setFpTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [fpTimer]);

  const openForgotModal = () => {
    setForgotStep(1);
    setFpEmail(email.trim());
    setFpOtpDigits(['', '', '', '', '', '']);
    setFpNewPassword('');
    setFpConfirmPassword('');
    setFpError('');
    setFpTimer(0);
    setForgotOpen(true);
  };

  const handleFpOtpChange = (index, rawValue) => {
    const digit = rawValue.replace(/\D/g, '').slice(-1);
    setFpOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < 5) {
      fpOtpRefs.current[index + 1]?.focus();
    }
  };

  const handleFpOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !fpOtpDigits[index] && index > 0) {
      fpOtpRefs.current[index - 1]?.focus();
    }
  };

  const handleFpOtpPaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setFpOtpDigits(next);
    fpOtpRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleSendResetOtp = async (e) => {
    e?.preventDefault();
    const targetEmail = fpEmail.trim();
    if (!targetEmail) return;
    setFpLoading(true);
    setFpError('');
    try {
      await authApi.forgotPasswordSend(targetEmail);
      setForgotStep(2);
      setFpOtpDigits(['', '', '', '', '', '']);
      setFpTimer(120);
      toast.success('OTP sent to your email.');
      setTimeout(() => fpOtpRefs.current[0]?.focus(), 80);
    } catch (err) {
      setFpError(getErrMsg(err, 'Could not send OTP. Check your email.'));
    } finally {
      setFpLoading(false);
    }
  };

  const handleVerifyResetOtp = async (e) => {
    e?.preventDefault();
    const cleanOtp = fpOtpDigits.join('');
    if (!/^\d{6}$/.test(cleanOtp)) {
      setFpError('Enter the 6-digit OTP sent to your email.');
      return;
    }
    setFpLoading(true);
    setFpError('');
    try {
      await authApi.forgotPasswordVerify(cleanOtp);
      setForgotStep(3);
      toast.success('OTP verified! Set your new password.');
    } catch (err) {
      setFpError(getErrMsg(err, 'Invalid OTP. Please try again.'));
    } finally {
      setFpLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (fpNewPassword.length < 6) {
      setFpError('Password must be at least 6 characters.');
      return;
    }
    if (fpNewPassword !== fpConfirmPassword) {
      setFpError('Passwords do not match.');
      return;
    }
    setFpLoading(true);
    setFpError('');
    try {
      await authApi.forgotPasswordReset(fpNewPassword);
      toast.success('Password updated! You can now sign in.');
      setEmail(fpEmail.trim());
      setPassword('');
      setForgotOpen(false);
    } catch (err) {
      setFpError(getErrMsg(err, 'Could not update password. Please try again.'));
    } finally {
      setFpLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (typeof err.response?.data === 'string' ? err.response.data : '') ||
          err.message ||
          'Invalid email or password. Please verify your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen campus-bg-pattern flex items-center justify-center p-4">
      <div className="w-full max-w-[430px]">
        {/* Cursor-Style Announcement Pill */}
        <div className="flex justify-center mb-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-[#111113] border border-zinc-200 dark:border-white/10 text-[11.5px] text-zinc-600 dark:text-zinc-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
            <span>CampusPortal — Events &amp; Placement Hub</span>
          </div>
        </div>

        {/* Brand */}
        <div className="flex justify-center mb-6">
          <CampusPortalLogo size="lg" />
        </div>

        <div className="syncra-card overflow-hidden shadow-[0_20px_60px_-20px_rgba(0,0,0,0.65)]">
          {/* Minimal Window Header */}
          <div className="px-4 py-2.5 border-b border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-[#08080A] flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
            </div>
            <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
              Sign In
            </span>
            <span className="w-8" />
          </div>

          <div className="p-6 sm:p-7">
            <div className="mb-5">
              <h1 className="text-[18px] font-semibold text-zinc-950 dark:text-white">Sign in to your account</h1>
              <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-1">
                Access campus club events and placement drives in one place.
              </p>
            </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-[12.5px] text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="syncra-field-label" htmlFor="login-email">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@college.edu"
                className="syncra-input"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="syncra-field-label mb-0" htmlFor="login-password">
                  Password
                </label>
                <button
                  type="button"
                  onClick={openForgotModal}
                  className="text-[12px] font-medium text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="syncra-input pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="syncra-btn-primary w-full">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-zinc-500">
              Or continue with
            </span>
            <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled
              title="Working on it"
              className="syncra-btn-ghost w-full opacity-55 cursor-not-allowed"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              Google
            </button>
            <button
              type="button"
              disabled
              title="Working on it"
              className="syncra-btn-ghost w-full opacity-55 cursor-not-allowed"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2.17c-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
              GitHub
            </button>
          </div>

          <p className="text-center text-[11.5px] text-zinc-400 dark:text-zinc-500 mt-2">
            Working on it — Google &amp; GitHub login coming soon
          </p>

          <p className="text-center text-[13px] text-slate-500 mt-4">
            New to CampusPortal?{' '}
            <Link to="/register" className="font-medium text-zinc-950 dark:text-white hover:underline">
              Create an account
            </Link>
          </p>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => !fpLoading && setForgotOpen(false)}
        title={forgotStep === 2 ? 'Verify your email' : 'Reset Password'}
        subtitle={
          forgotStep === 1
            ? 'Enter your registered email to receive a 6-digit OTP.'
            : forgotStep === 2
            ? `Enter the 6-digit code sent to ${fpEmail}`
            : 'Choose a new password for your account.'
        }
        maxWidth={forgotStep === 2 ? 'max-w-md' : 'max-w-sm'}
      >
        <div className="space-y-4">
          {fpError && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-[12px] text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300">
              {fpError}
            </div>
          )}

          {forgotStep === 1 && (
            <form onSubmit={handleSendResetOtp} className="space-y-3.5">
              <div>
                <label className="syncra-field-label" htmlFor="fp-email">
                  Email
                </label>
                <input
                  id="fp-email"
                  type="email"
                  required
                  value={fpEmail}
                  onChange={(e) => setFpEmail(e.target.value)}
                  placeholder="name@college.edu"
                  className="syncra-input"
                />
              </div>
              <button type="submit" disabled={fpLoading} className="syncra-btn-primary w-full">
                {fpLoading ? 'Sending OTP...' : 'Send OTP'}
              </button>
            </form>
          )}

          {forgotStep === 2 && (
            <form onSubmit={handleVerifyResetOtp} className="space-y-5 py-1">
              <div className="grid grid-cols-6 gap-2.5" onPaste={handleFpOtpPaste}>
                {fpOtpDigits.map((digit, index) => (
                  <input
                    key={index}
                    id={`forgot-otp-${index}`}
                    ref={(el) => {
                      fpOtpRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleFpOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleFpOtpKeyDown(index, e)}
                    aria-label={`OTP digit ${index + 1}`}
                    className="syncra-input !h-12 !px-0 text-center font-mono !text-[18px] font-semibold"
                  />
                ))}
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-3">
                  {fpTimer > 0 ? (
                    <span className="text-[12px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                      Resend in {Math.floor(fpTimer / 60)}:{String(fpTimer % 60).padStart(2, '0')}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendResetOtp}
                      disabled={fpLoading}
                      className="text-[12px] font-semibold text-zinc-950 dark:text-white hover:underline cursor-pointer"
                    >
                      {fpLoading ? 'Sending...' : 'Resend OTP'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep(1);
                      setFpError('');
                    }}
                    className="text-[12px] text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white hover:underline cursor-pointer"
                  >
                    Change email
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={fpLoading || fpOtpDigits.join('').length !== 6}
                  className="syncra-btn-primary px-4 text-[12.5px]"
                >
                  {fpLoading ? 'Verifying...' : 'Verify OTP'}
                </button>
              </div>
            </form>
          )}

          {forgotStep === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-3.5">
              <div>
                <label className="syncra-field-label" htmlFor="fp-new-pass">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="fp-new-pass"
                    type={fpShowPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={fpNewPassword}
                    onChange={(e) => setFpNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="syncra-input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setFpShowPass((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {fpShowPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="syncra-field-label" htmlFor="fp-confirm-pass">
                  Confirm Password
                </label>
                <input
                  id="fp-confirm-pass"
                  type={fpShowPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={fpConfirmPassword}
                  onChange={(e) => setFpConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="syncra-input"
                />
              </div>

              <button type="submit" disabled={fpLoading} className="syncra-btn-primary w-full">
                {fpLoading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}
        </div>
      </Modal>
    </div>
  );
}

