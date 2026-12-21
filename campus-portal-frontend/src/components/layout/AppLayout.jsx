import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Briefcase,
  CalendarDays,
  ChevronDown,
  FileSearch,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Send,
  Settings,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { API_BASE_URL } from '../../api/axiosClient';
import { API_URLS, feedbackApi } from '../../api/endpoints';
import { ROLE_LABELS } from '../../models/entities';
import ChatWidget from '../common/ChatWidget';
import CampusPortalLogo from '../common/CampusPortalLogo';
import Modal from '../common/Modal';
import OnboardingTourModal from '../common/OnboardingTourModal';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/events', label: 'Events', icon: CalendarDays, tourId: 'events' },
  { to: '/clubs', label: 'Clubs', icon: Users, tourId: 'clubs' },
  { to: '/placements', label: 'Placements', icon: Briefcase, tourId: 'placements' },
  { to: '/placement-statistics', label: 'Stats', icon: BarChart3, tourId: 'stats' },
  { to: '/community', label: 'Community', icon: MessageSquare, tourId: 'community' },
  { to: '/resume-analyzer', label: 'Resume AI', icon: FileSearch },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackSending, setFeedbackSending] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(() => {
    return localStorage.getItem('campus_portal_show_tour') === 'true';
  });
  const searchInputRef = useRef(null);

  const handleCloseTour = () => {
    setTourOpen(false);
    localStorage.removeItem('campus_portal_show_tour');
    if (user?.email) {
      localStorage.setItem(`campus_portal_tour_done_${user.email.toLowerCase()}`, 'true');
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (!isTyping && e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

  // Real-time SSE notifications listener (supports JWT Authorization header)
  useEffect(() => {
    const token = localStorage.getItem('campus_portal_token');
    if (!token) return undefined;

    let cancelled = false;
    let controller = new AbortController();
    let reconnectTimer = null;

    const connectSse = async () => {
      try {
        controller = new AbortController();
        const response = await fetch(`${API_BASE_URL}${API_URLS.NOTIFICATIONS.STREAM}`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'text/event-stream',
          },
          credentials: 'include',
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          throw new Error(`SSE HTTP ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';

        while (!cancelled) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split(/\r?\n\r?\n/);
          buffer = events.pop() || '';

          for (const rawEvent of events) {
            const dataLines = rawEvent
              .split(/\r?\n/)
              .filter((line) => line.startsWith('data:'))
              .map((line) => line.slice(5).trim());
            if (dataLines.length === 0) continue;
            const message = dataLines.join('\n');
            if (!message) continue;

            setNotifications((prev) => [
              { id: `${Date.now()}-${Math.random()}`, message, time: new Date().toLocaleTimeString() },
              ...prev.slice(0, 19),
            ]);
            setUnreadCount((prev) => prev + 1);
            toast.info(message);
          }
        }
      } catch (err) {
        if (err?.name === 'AbortError' || cancelled) return;
      }

      if (!cancelled) {
        reconnectTimer = setTimeout(connectSse, 5000);
      }
    };

    connectSse();

    return () => {
      cancelled = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      controller.abort();
    };
  }, [toast]);

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    const query = globalSearch.trim();
    if (!query) return;
    setSearchOpen(false);
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    const message = feedback.trim();
    if (!message) return;
    setFeedbackSending(true);
    try {
      await feedbackApi.send(message, {
        name: user?.name || '',
        email: user?.email || '',
        role: user?.role || 'STUDENT',
        branch: user?.branch || '',
        cgpa: user?.cgpa ?? null,
        graduation_year: user?.graduation_year ?? null,
      });
      setFeedback('');
      setFeedbackOpen(false);
      toast.success('Feedback sent! Thank you for sharing.');
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          (typeof err.response?.data === 'string' ? err.response.data : '') ||
          'Could not send feedback. Please try again.'
      );
    } finally {
      setFeedbackSending(false);
    }
  };

  const displayName = user?.name || user?.email?.split('@')[0] || 'Campus User';

  return (
    <div className="min-h-screen flex flex-col campus-bg-pattern text-[#09090B] dark:text-white">
      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-50 w-64 max-w-[80vw] bg-white dark:bg-[#08080A] border-r border-zinc-200 dark:border-white/[0.08] flex flex-col h-full">
            <div className="h-16 px-5 flex items-center justify-between border-b border-zinc-200/80 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  navigate('/');
                }}
                className="flex items-center cursor-pointer"
              >
                <CampusPortalLogo size="sm" />
              </button>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/[0.06]"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileNavOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium border transition-colors ${
                      isActive
                        ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-[#141418] dark:text-white dark:border-white/10'
                        : 'border-transparent text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 stroke-[1.75] shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
            <div className="p-3 border-t border-zinc-200/80 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium text-zinc-600 hover:text-rose-600 hover:bg-rose-50 dark:text-zinc-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Sign out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Top Full-Width 3-Zone Centered Navbar */}
      <header className="h-[64px] bg-[#FAFAFA]/90 dark:bg-black/90 backdrop-blur-md sticky top-0 z-40">
        <div className="h-full w-full px-4 sm:px-8 flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] gap-4">
          {/* Left: Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden w-8 h-8 rounded-full text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] flex items-center justify-center"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center cursor-pointer"
            >
              <CampusPortalLogo size="sm" />
            </button>
          </div>

          {/* Center: Centered Nav Links */}
          <nav className="hidden lg:flex items-center justify-center gap-7">
            {NAV_ITEMS.map(({ to, label, end, tourId }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                data-tour={tourId}
                className={({ isActive }) =>
                  `text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-zinc-950 dark:text-white'
                      : 'text-zinc-500 hover:text-zinc-950 dark:text-[#9A9A9E] dark:hover:text-white'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Utility Icons + Outlined Pill Account Button */}
          <div className="flex items-center justify-end gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              data-tour="search"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              title="Search (/)"
              className="p-2 rounded-md text-zinc-500 hover:text-zinc-950 dark:text-[#9A9A9E] dark:hover:text-white transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Live SSE Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                data-tour="notifications"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setUnreadCount(0);
                }}
                aria-label="Notifications"
                title="Live Notifications"
                className="relative p-2 rounded-md text-zinc-500 hover:text-zinc-950 dark:text-[#9A9A9E] dark:hover:text-white transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-emerald-500 text-white text-[9.5px] font-bold flex items-center justify-center leading-none">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white dark:bg-[#0B0B0D] rounded-xl border border-zinc-200 dark:border-white/10 shadow-2xl z-30 overflow-hidden">
                    <div className="px-3.5 py-2.5 border-b border-zinc-100 dark:border-white/[0.08] flex items-center justify-between">
                      <span className="text-[12.5px] font-semibold text-zinc-950 dark:text-white">
                        Live Alerts
                      </span>
                      {notifications.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setNotifications([])}
                          className="text-[11px] font-medium text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-zinc-100 dark:divide-white/[0.06]">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-6 text-center text-[12px] text-zinc-500 dark:text-zinc-400">
                          No live notifications yet.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className="px-3.5 py-2.5 space-y-0.5">
                            <p className="text-[12.5px] text-zinc-800 dark:text-zinc-200 font-medium">
                              {n.message}
                            </p>
                            <p className="text-[10.5px] text-zinc-400 dark:text-zinc-500">
                              {n.time}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-md text-zinc-500 hover:text-zinc-950 dark:text-[#9A9A9E] dark:hover:text-white transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="h-[34px] px-3.5 rounded-md bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 flex items-center gap-2 text-[13px] font-semibold transition-colors cursor-pointer"
              >
                <span>{displayName.split(' ')[0]}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#0B0B0D] border border-zinc-200 dark:border-white/10 rounded-xl shadow-2xl py-1.5 z-20">
                    <div className="px-3.5 py-2 border-b border-zinc-100 dark:border-white/[0.08]">
                      <p className="text-[13px] font-semibold text-zinc-950 dark:text-white truncate">
                        {displayName}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                        {ROLE_LABELS[user?.role] || user?.role} • {user?.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate('/settings');
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors"
                    >
                      <Settings className="w-4 h-4 text-zinc-400" />
                      Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setTourOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors"
                    >
                      <Sparkles className="w-4 h-4 text-zinc-400" />
                      Feature Tour
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Shell */}
      <main className="flex-1 min-h-[calc(100vh-64px)] w-full max-w-[1160px] mx-auto px-4 sm:px-6 pt-7 pb-24">
        <Outlet />
      </main>

      {/* Cursor-Style Minimal Footer */}
      <footer className="mt-28 sm:mt-40 border-t border-zinc-200 dark:border-white/[0.08] bg-[#FAFAFA] dark:bg-[#000000]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-16 pb-10">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-12 gap-8">
            {/* Brand + Tagline + Cursor-Style Social Icon Buttons */}
            <div className="col-span-2 sm:col-span-3 lg:col-span-4 space-y-4">
              <Link to="/" className="inline-flex items-center">
                <CampusPortalLogo size="sm" />
              </Link>

              <p className="text-[12.5px] text-zinc-500 dark:text-zinc-500 leading-relaxed max-w-[260px]">
                The campus &amp; placement portal built to keep students, clubs, and T&amp;P teams moving faster.
              </p>

              <div className="flex items-center gap-2 pt-1">
                <a
                  href="https://www.instagram.com/annimesh.kumar/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="w-8 h-8 rounded-md bg-zinc-100 dark:bg-[#0B0B0D] border border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white flex items-center justify-center transition-colors"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
                  </svg>
                </a>
                <a
                  href="https://github.com/animeshx45"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="w-8 h-8 rounded-md bg-zinc-100 dark:bg-[#0B0B0D] border border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white flex items-center justify-center transition-colors"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2.17c-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                  </svg>
                </a>
                <a
                  href="https://www.linkedin.com/in/raju-ranjan-771b60228/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="w-8 h-8 rounded-md bg-zinc-100 dark:bg-[#0B0B0D] border border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white flex items-center justify-center transition-colors"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Column 1: About */}
            <div className="lg:col-span-2 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-950 dark:text-white">
                About
              </p>
              <ul className="space-y-2 text-[12.5px] text-zinc-500 dark:text-zinc-500">
                <li><Link to="/" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Overview</Link></li>
                <li><a href="https://nitsri.ac.in/" target="_blank" rel="noreferrer" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Official Website</a></li>
                <li><a href="https://campusnotes-three.vercel.app/" target="_blank" rel="noreferrer" className="hover:text-zinc-950 dark:hover:text-white transition-colors">CampusNotes</a></li>
              </ul>
            </div>

            {/* Column 2: Archives */}
            <div className="lg:col-span-2 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-950 dark:text-white">
                Archives
              </p>
              <ul className="space-y-2 text-[12.5px] text-zinc-500 dark:text-zinc-500">
                <li><Link to="/archives?tab=placements" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Past Drives</Link></li>
                <li><Link to="/archives?tab=events" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Past Events</Link></li>
                <li><Link to="/archives" className="hover:text-zinc-950 dark:hover:text-white transition-colors">All Archives</Link></li>
              </ul>
            </div>

            {/* Column 3: Developers */}
            <div className="lg:col-span-2 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-950 dark:text-white">
                Developers
              </p>
              <ul className="space-y-2 text-[12.5px] text-zinc-500 dark:text-zinc-500">
                <li><a href="https://github.com/animeshx45" target="_blank" rel="noreferrer" className="hover:text-zinc-950 dark:hover:text-white transition-colors">GitHub</a></li>
              </ul>
            </div>

            {/* Column 4: Contact Us & Feedback */}
            <div className="lg:col-span-2 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-950 dark:text-white">
                Contact Us
              </p>
              <ul className="space-y-2 text-[12.5px] text-zinc-500 dark:text-zinc-500">
                <li><a href="mailto:rajuranjanxbkj@gmail.com" className="hover:text-zinc-950 dark:hover:text-white transition-colors">Email Support</a></li>
                <li>
                  <button
                    type="button"
                    onClick={() => setFeedbackOpen(true)}
                    className="inline-flex items-center gap-1.5 text-zinc-950 dark:text-white font-medium hover:underline cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Send Feedback</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright Row */}
          <div className="mt-12 pt-6 border-t border-zinc-200 dark:border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-zinc-500 dark:text-zinc-600">
            <p>© 2026 CampusPortal. All rights reserved.</p>
            <p>Built for students, clubs &amp; T&amp;P teams</p>
          </div>
        </div>
      </footer>

      {/* Quick Command Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] bg-black/60 dark:bg-black/80 backdrop-blur-xs p-4"
          onClick={() => setSearchOpen(false)}
        >
          <form
            onSubmit={handleGlobalSearch}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-[#0B0B0D] border border-zinc-200 dark:border-white/15 rounded-xl shadow-2xl overflow-hidden syncra-modal-enter"
          >
            <div className="flex items-center gap-3 px-4 py-3">
              <Search className="w-4 h-4 text-zinc-400 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search events, placement drives, clubs..."
                className="flex-1 text-[13.5px] bg-transparent text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
              />
              <kbd className="text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-white/[0.06] text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-white/10">
                ESC
              </kbd>
            </div>
          </form>
        </div>
      )}

      {/* Feedback Modal */}
      <Modal
        isOpen={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        title="Send Feedback"
        subtitle="Share suggestions, bug reports, or ideas to improve CampusPortal."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleFeedbackSubmit} className="space-y-4">
          <div>
            <label className="syncra-field-label" htmlFor="modal-feedback">
              Your Feedback
            </label>
            <textarea
              id="modal-feedback"
              rows={5}
              required
              maxLength={500}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Write your feedback here..."
              className="w-full px-3 py-2.5 rounded-lg bg-zinc-50 dark:bg-[#111113] border border-zinc-200 dark:border-white/10 text-[13px] text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-white/30 resize-y min-h-[120px]"
            />
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500 text-right mt-1">
              {feedback.length} / 500
            </p>
          </div>

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setFeedbackOpen(false)}
              disabled={feedbackSending}
              className="syncra-btn-ghost"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={feedbackSending || !feedback.trim()}
              className="syncra-btn-primary inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{feedbackSending ? 'Sending...' : 'Send Feedback'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* First-Time Onboarding Feature Tour */}
      <OnboardingTourModal
        isOpen={tourOpen}
        onClose={handleCloseTour}
        userName={displayName}
      />

      {/* Floating CampusPortal AI Chatbot */}
      <ChatWidget />
    </div>
  );
}
