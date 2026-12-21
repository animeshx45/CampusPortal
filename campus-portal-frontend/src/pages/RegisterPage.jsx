import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Mail } from 'lucide-react';
import CampusPortalLogo from '../components/common/CampusPortalLogo';
import Modal from '../components/common/Modal';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/endpoints';
import { BRANCH_OPTIONS, createEmptyUser, ROLES } from '../models/entities';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(createEmptyUser());
  const [showPassword, setShowPassword] = useState(false);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpSent, setOtpSent] = useState(false);
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [otpNotice, setOtpNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [emailExistsError, setEmailExistsError] = useState('');
  const [checkingEmail, setCheckingEmail] = useState(false);
  const otpRefs = useRef([]);

  useEffect(() => {
    if (resendSeconds <= 0) return undefined;
    const timer = setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendSeconds]);

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  useEffect(() => {
    const email = form.email.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailExistsError('');
      setCheckingEmail(false);
      return undefined;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setCheckingEmail(true);
      try {
        await authApi.checkEmail(email);
        if (!cancelled) setEmailExistsError('');
      } catch (err) {
        if (!cancelled && err.response?.status === 400) {
          const msg =
            (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
            'Email already exists. Please sign in instead.';
          setEmailExistsError(msg);
        }
      } finally {
        if (!cancelled) setCheckingEmail(false);
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [form.email]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === 'email') {
      setOtpSent(false);
      setOtpVerified(false);
      setOtpDigits(['', '', '', '', '', '']);
      setResendSeconds(0);
      setOtpNotice('');
      setEmailExistsError('');
    }
  };

  const handleOtpChange = (index, rawValue) => {
    const digit = rawValue.replace(/\D/g, '').slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);
    otpRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleSendOtp = async () => {
    const email = form.email.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email first.');
      return;
    }
    if (emailExistsError) {
      setError(emailExistsError);
      return;
    }
    setError('');
    setOtpNotice('');
    setSendingOtp(true);
    try {
      await authApi.checkEmail(email);
      await authApi.sendOtp(email);
      setOtpSent(true);
      setOtpVerified(false);
      setOtpDigits(['', '', '', '', '', '']);
      setResendSeconds(120);
      setOtpNotice('OTP sent to your email.');
      setOtpModalOpen(true);
      setTimeout(() => otpRefs.current[0]?.focus(), 80);
    } catch (err) {
      setError(
        (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
        'Failed to send OTP.'
      );
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    const email = form.email.trim();
    const numericOtp = otpDigits.join('');
    if (!/^\d{6}$/.test(numericOtp)) {
      setError('Enter the 6-digit OTP.');
      return;
    }
    setError('');
    setOtpNotice('');
    setVerifyingOtp(true);
    try {
      const res = await authApi.verifyOtp(email, Number(numericOtp));
      if (res?.data === true) {
        setOtpVerified(true);
        setOtpModalOpen(false);
        setResendSeconds(0);
        setOtpNotice('Email verified.');
      } else {
        setError('Invalid OTP.');
      }
    } catch (err) {
      setError(
        (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
        'Invalid or expired OTP.'
      );
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!otpVerified) {
      setError('Please verify your email with OTP before creating your account.');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await register({ ...form, email: form.email.trim(), role: ROLES.STUDENT });
      localStorage.setItem('campus_portal_show_tour', 'true');
      setSuccess('Account created successfully! Redirecting to sign in...');
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setError(
        (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
        'Registration failed. Check if the email already exists.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen campus-bg-pattern flex items-center justify-center p-4 py-6">
      <div className="w-full max-w-[460px]">
        <div className="flex justify-center mb-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-[#111113] border border-zinc-200 dark:border-white/10 text-[11.5px] text-zinc-600 dark:text-zinc-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
            <span>CampusPortal — Campus &amp; Placement Hub</span>
          </div>
        </div>

        <div className="flex justify-center mb-4">
          <CampusPortalLogo size="lg" />
        </div>

        <div className="syncra-card overflow-hidden shadow-[0_20px_60px_-20px_rgba(0,0,0,0.65)]">
          <div className="px-4 py-2.5 border-b border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-[#08080A] flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
            </div>
            <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
              Create Account
            </span>
            <span className="w-8" />
          </div>

          <div className="p-5 sm:p-6">
            <div className="mb-4">
              <h1 className="text-[18px] font-semibold text-zinc-950 dark:text-white">Create your account</h1>
              <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-1">
                Create your account to explore campus events and placement drives.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-[12.5px] text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-[12.5px] text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-300">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <p className="syncra-section-label">Basic Info</p>

              <div>
                <label className="syncra-field-label">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Raju Kumar"
                  className="syncra-input"
                />
              </div>

              <div>
                <label className="syncra-field-label">Email Address</label>
                <div className="flex items-center gap-2">
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="name@college.edu"
                    className="syncra-input flex-1"
                  />
                  {otpVerified ? (
                    <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-emerald-50 border border-emerald-200 text-[12px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-300 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5 shrink-0">
                      {otpSent && (
                        <button
                          type="button"
                          onClick={() => {
                            setOtpModalOpen(true);
                            setTimeout(() => otpRefs.current[0]?.focus(), 80);
                          }}
                          className="syncra-btn-secondary h-9 px-3 text-[12px] whitespace-nowrap"
                        >
                          Enter OTP
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={sendingOtp || checkingEmail || Boolean(emailExistsError) || !form.email.trim() || resendSeconds > 0}
                        className="syncra-btn-secondary h-9 px-3 text-[12px] whitespace-nowrap inline-flex items-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        {sendingOtp
                          ? 'Sending...'
                          : resendSeconds > 0
                            ? formatTimer(resendSeconds)
                            : otpSent
                              ? 'Resend OTP'
                              : 'Send OTP'}
                      </button>
                    </div>
                  )}
                </div>
                {emailExistsError && (
                  <p className="text-[12px] text-rose-600 dark:text-rose-400 mt-1.5">
                    {emailExistsError}{' '}
                    <Link to="/login" className="font-medium underline">
                      Sign in
                    </Link>
                  </p>
                )}
                {otpNotice && (
                  <p className="text-[12px] text-emerald-600 dark:text-emerald-400 mt-1.5">
                    {otpNotice}
                  </p>
                )}
              </div>

              <div>
                <label className="syncra-field-label">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="syncra-input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-white/[0.08]">
                <p className="syncra-section-label mb-3">Academic Info (For Placement Eligibility)</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="syncra-field-label">Branch</label>
                    <select
                      required
                      value={form.branch}
                      onChange={(e) => handleChange('branch', e.target.value)}
                      className="syncra-input"
                    >
                      <option value="">Select</option>
                      {BRANCH_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="syncra-field-label">Current CGPA</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      required
                      value={form.cgpa}
                      onChange={(e) => handleChange('cgpa', e.target.value)}
                      placeholder="8.25"
                      className="syncra-input"
                    />
                  </div>
                  <div>
                    <label className="syncra-field-label">Graduation Year</label>
                    <input
                      type="number"
                      min="2000"
                      max="2035"
                      required
                      value={form.graduation_year}
                      onChange={(e) => handleChange('graduation_year', e.target.value)}
                      placeholder="2027"
                      className="syncra-input"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="syncra-btn-primary w-full"
                >
                  {loading ? 'Creating account...' : 'Create Account'}
                </button>
              </div>
            </form>

            <p className="text-center text-[13px] text-slate-500 mt-5">
              Already registered?{' '}
              <Link to="/login" className="font-medium text-zinc-950 dark:text-white hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
      <Modal
        isOpen={otpModalOpen}
        onClose={() => setOtpModalOpen(false)}
        title="Verify your email"
        subtitle={`Enter the 6-digit code sent to ${form.email.trim()}`}
        maxWidth="max-w-md"
      >
        <div className="space-y-5 py-1">
          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-[12px] text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-6 gap-2.5" onPaste={handleOtpPaste}>
            {otpDigits.map((digit, index) => (
              <input
                key={index}
                id={`register-otp-${index}`}
                ref={(el) => {
                  otpRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                aria-label={`OTP digit ${index + 1}`}
                className="syncra-input !h-12 !px-0 text-center font-mono !text-[18px] font-semibold"
              />
            ))}
          </div>

          <div className="flex items-center justify-between pt-1">
            {resendSeconds > 0 ? (
              <span className="text-[12px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                Resend in {formatTimer(resendSeconds)}
              </span>
            ) : (
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp}
                className="text-[12px] font-semibold text-zinc-950 dark:text-white hover:underline cursor-pointer"
              >
                {sendingOtp ? 'Sending...' : 'Resend OTP'}
              </button>
            )}

            <button
              type="button"
              onClick={handleVerifyOtp}
              disabled={verifyingOtp || otpDigits.join('').length !== 6}
              className="syncra-btn-primary px-4 text-[12.5px]"
            >
              {verifyingOtp ? 'Verifying...' : 'Verify OTP'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

