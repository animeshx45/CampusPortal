import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import CampusPortalLogo from '../components/common/CampusPortalLogo';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
              <label className="syncra-field-label" htmlFor="login-password">
                Password
              </label>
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

          <p className="text-center text-[13px] text-slate-500 mt-5">
            New to CampusPortal?{' '}
            <Link to="/register" className="font-medium text-zinc-950 dark:text-white hover:underline">
              Create an account
            </Link>
          </p>
          </div>
        </div>
      </div>
    </div>
  );
}

