import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  ExternalLink,
  FileText,
  Upload,
} from 'lucide-react';
import { clubsApi, companiesApi, eventsApi, portalPdfsApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { checkStudentEligibility, ROLES } from '../models/entities';
import Badge from '../components/common/Badge';
import BannerSlider from '../components/dashboard/BannerSlider';
import { ListRowsSkeleton } from '../components/common/Skeletons';

const DEFAULT_ACADEMIC_CALENDAR_URL =
  'https://nitsri.ac.in/uploaded_files/ACADEMIC_CALENDER_2026-2027_20052026.pdf';
const DEFAULT_PLACEMENT_BROCHURE_URL =
  'https://mirdanish6594.github.io/NIT-Srinagar-Placement-Brochure/';

function extractPortalPdfs(data) {
  const record = Array.isArray(data) ? data[0] : data;
  if (!record || typeof record !== 'object') return null;
  return {
    academicCalendarUrl: record.academicCalendarUrl || '',
    placementBrochureUrl: record.placementBrochureUrl || '',
  };
}

export default function DashboardPage() {
  const { user, hasRole } = useAuth();
  const toast = useToast();
  const canManagePdfs = hasRole(ROLES.ADMIN, ROLES.TNP);

  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [pdfs, setPdfs] = useState({ academicCalendarUrl: '', placementBrochureUrl: '' });
  const [pdfUploading, setPdfUploading] = useState('');
  const [pdfError, setPdfError] = useState('');
  const [loading, setLoading] = useState(true);
  const [apiWarning, setApiWarning] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setApiWarning('');
      const [clubsRes, eventsRes, companiesRes, pdfsRes] = await Promise.allSettled([
        clubsApi.getAll(),
        eventsApi.getAll(),
        companiesApi.getAll(),
        portalPdfsApi.get(),
      ]);

      if (clubsRes.status === 'fulfilled' && Array.isArray(clubsRes.value.data)) {
        setClubs(clubsRes.value.data);
      }
      if (eventsRes.status === 'fulfilled' && Array.isArray(eventsRes.value.data)) {
        setEvents(eventsRes.value.data);
      }
      if (companiesRes.status === 'fulfilled' && Array.isArray(companiesRes.value.data)) {
        setCompanies(companiesRes.value.data);
      }
      if (pdfsRes.status === 'fulfilled') {
        const parsed = extractPortalPdfs(pdfsRes.value.data);
        if (parsed) setPdfs(parsed);
      }

      if (eventsRes.status === 'rejected') {
        const status = eventsRes.reason?.response?.status;
        if (status !== 401) {
          setApiWarning(
            (typeof eventsRes.reason?.response?.data === 'string'
              ? eventsRes.reason.response.data
              : eventsRes.reason?.response?.data?.message) ||
              'Failed to load events from the server.'
          );
        }
      }
      setLoading(false);
    };

    loadDashboard();
  }, []);

  const handlePdfUpload = async (type, file) => {
    if (!file) return;
    setPdfError('');
    setPdfUploading(type);
    try {
      const res =
        type === 'calendar'
          ? await portalPdfsApi.uploadCalendar(file)
          : await portalPdfsApi.uploadBrochure(file);
      const parsed = extractPortalPdfs(res?.data);
      if (parsed) {
        setPdfs(parsed);
      } else {
        // Backend returns "Uploaded Scuccus" string; fetch updated URLs via GET /api/portal-pdfs
        const freshRes = await portalPdfsApi.get().catch(() => null);
        const freshParsed = extractPortalPdfs(freshRes?.data);
        if (freshParsed) setPdfs(freshParsed);
      }
      toast.success(
        type === 'calendar' ? 'Academic Calendar uploaded.' : 'Placement Brochure uploaded.'
      );
    } catch (err) {
      setPdfError(
        (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
          'Failed to upload PDF. Please try again.'
      );
    } finally {
      setPdfUploading('');
    }
  };

  const safeCompanies = Array.isArray(companies) ? companies : [];
  const safeEvents = Array.isArray(events) ? events : [];
  const safeClubs = Array.isArray(clubs) ? clubs : [];

  const eligibleCount =
    user?.role === ROLES.STUDENT
      ? safeCompanies.filter((c) => checkStudentEligibility(c, user).eligible).length
      : safeCompanies.length;

  const companyPosterDrives = safeCompanies.filter((c) => Boolean(c.companyPosterUrl?.trim()));
  const companySlides = (companyPosterDrives.length > 0 ? companyPosterDrives : safeCompanies).map(
    (comp) => ({
      id: comp.id,
      imageUrl: comp.companyPosterUrl,
      title: `${comp.companyName} — ${comp.jobRole}`,
      subtitle: `${comp.packageLpa ? `${comp.packageLpa} LPA` : 'CTC TBA'} • Min CGPA: ${
        comp.minCgpa ?? 'None'
      }`,
      actionUrl: comp.applyLink,
      actionLabel: 'Apply',
    })
  );

  const eventPosterItems = safeEvents.filter((ev) => Boolean(ev.posterUrl?.trim()));
  const eventSlides = (eventPosterItems.length > 0 ? eventPosterItems : safeEvents).map((ev) => ({
    id: ev.id,
    imageUrl: ev.posterUrl,
    title: ev.name,
    subtitle: `${ev.venue || 'Campus'} • ${
      ev.eventDate ? new Date(ev.eventDate).toLocaleDateString() : 'Date TBA'
    }`,
    actionUrl: ev.registrationLink,
    actionLabel: 'Register',
  }));

  return (
    <div className="space-y-6">
      {/* Cursor-Style Centered Hero Section */}
      <section className="pt-2 pb-2 text-center space-y-4">
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-[#111113] border border-zinc-200 dark:border-white/10 text-[11.5px] text-zinc-600 dark:text-zinc-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.85)]" />
            <span>Welcome Back, {user?.name || user?.email?.split('@')[0]}</span>
          </div>
        </div>

        <h1 className="text-[32px] sm:text-[44px] leading-[1.08] font-bold tracking-tight text-zinc-950 dark:text-white max-w-2xl mx-auto">
          The Campus &amp; Placement Hub
        </h1>

        <p className="text-[14px] sm:text-[15px] text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
          Built to keep you ahead of every opportunity — explore live placement drives, campus club events, and hiring stats in one place.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            to="/placements"
            className="syncra-btn-primary h-9 px-4 text-[13px]"
          >
            Explore Drives
          </Link>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white transition-colors"
          >
            View Events <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {apiWarning && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[12.5px] text-amber-800 dark:bg-amber-950/40 dark:border-amber-900 dark:text-amber-300">
          {apiWarning}
        </div>
      )}

      {/* Cursor-Style Windowed Showcase Frame for Placement & Events Slideshows */}
      {!loading && (companySlides.length > 0 || eventSlides.length > 0) && (
        <div className="syncra-card overflow-hidden shadow-[0_24px_80px_-24px_rgba(0,0,0,0.75)]">
          {/* macOS Window Title Bar */}
          <div className="px-4 py-2.5 border-b border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/80 dark:bg-[#08080A] flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
            </div>
            <span className="text-[11.5px] font-medium text-zinc-400 dark:text-zinc-500">
              Featured Drives &amp; Events
            </span>
            <span className="w-10" />
          </div>

          <div className="p-4 bg-white dark:bg-[#050507] grid grid-cols-1 lg:grid-cols-2 gap-4">
            <BannerSlider
              slides={companySlides}
              sectionTag="Placement Drive"
              fallbackIcon={Briefcase}
              fallbackRoute="/placements"
              fallbackLabel="View Drives"
              autoPlayMs={4000}
            />
            <BannerSlider
              slides={eventSlides}
              sectionTag="Campus Event"
              fallbackIcon={CalendarDays}
              fallbackRoute="/events"
              fallbackLabel="View Events"
              autoPlayMs={4500}
            />
          </div>
        </div>
      )}

      {/* Minimal Horizontal 3-Metric Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="syncra-card syncra-card-hover px-4 py-3.5 flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-semibold text-slate-900">Active Events</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Workshops &amp; Hackathons</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[20px] font-bold tabular-nums text-slate-900">
              {loading ? '—' : safeEvents.length}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/25 text-[10.5px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Live
            </span>
          </div>
        </div>

        <div className="syncra-card syncra-card-hover px-4 py-3.5 flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-semibold text-slate-900">Placement Drives</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Open Recruitment</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[20px] font-bold tabular-nums text-slate-900">
              {loading ? '—' : safeCompanies.length}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-zinc-950 text-white dark:bg-white dark:text-black text-[10.5px] font-semibold">
              {user?.role === ROLES.STUDENT ? `${eligibleCount} Eligible` : 'Active'}
            </span>
          </div>
        </div>

        <div className="syncra-card syncra-card-hover px-4 py-3.5 flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-semibold text-slate-900">Campus Clubs</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Student Organizations</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[20px] font-bold tabular-nums text-slate-900">
              {loading ? '—' : safeClubs.length}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-800 border border-zinc-200 dark:bg-white/[0.08] dark:text-zinc-200 dark:border-white/10 text-[10.5px] font-semibold">
              Active
            </span>
          </div>
        </div>
      </div>

      {pdfError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-[12.5px] text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300">
          {pdfError}
        </div>
      )}

      {/* Campus PDFs Box (Academic Calendar & Placement Brochure) */}
      <div className="syncra-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[13.5px] font-semibold text-slate-900">
            Academic Calendar &amp; Placement Brochure
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {[
            {
              key: 'calendar',
              title: 'Academic Calendar (2026–2027)',
              desc: 'Official NIT Srinagar semester dates, holidays, and exam schedule.',
              url: pdfs.academicCalendarUrl || DEFAULT_ACADEMIC_CALENDAR_URL,
              ctaLabel: 'Open Calendar PDF',
              boxClass:
                'bg-zinc-50 border-zinc-200 dark:bg-[#111113] dark:border-white/10',
              linkClass: 'text-zinc-950 dark:text-white',
            },
            {
              key: 'brochure',
              title: 'Placement Brochure',
              desc: 'Official T&P Cell placement brochure and recruiter guidelines.',
              url: pdfs.placementBrochureUrl || DEFAULT_PLACEMENT_BROCHURE_URL,
              ctaLabel: 'Open Placement Brochure',
              boxClass:
                'bg-zinc-50 border-zinc-200 dark:bg-[#111113] dark:border-white/10',
              linkClass: 'text-zinc-950 dark:text-white',
            },
          ].map((item) => (
            <div
              key={item.key}
              className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${item.boxClass}`}
            >
              <div className="flex items-start gap-2.5">
                <FileText className={`w-4 h-4 mt-0.5 shrink-0 ${item.linkClass}`} />
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-slate-900">{item.title}</p>
                  <p className="text-[11.5px] text-slate-600 mt-0.5">{item.desc}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-1.5 text-[12px] font-semibold hover:underline ${item.linkClass}`}
                  >
                    {item.ctaLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-[11.5px] text-slate-500">Not uploaded yet</span>
                )}

                {canManagePdfs && (
                  <label className="syncra-btn-secondary h-[30px] px-2.5 text-[11.5px] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {pdfUploading === item.key
                      ? 'Uploading...'
                      : item.url
                      ? 'Replace PDF'
                      : 'Upload PDF'}
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      disabled={pdfUploading === item.key}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        handlePdfUpload(item.key, file);
                      }}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom 2-Column Clean Activity Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Upcoming Club Events */}
        <div className="syncra-card overflow-hidden">
          <div className="syncra-card-header flex items-center justify-between">
            <span>Upcoming Club Events</span>
            <Link
              to="/events"
              className="text-[12px] font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white inline-flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {loading ? (
            <ListRowsSkeleton count={4} />
          ) : (
            <div className="divide-y divide-slate-100">
              {safeEvents.length === 0 ? (
                <div className="p-7 text-center space-y-1.5">
                  <CalendarDays className="w-4 h-4 text-zinc-400 mx-auto" />
                  <p className="text-[12.5px] text-slate-500">No events loaded yet.</p>
                </div>
              ) : (
                safeEvents.slice(0, 4).map((ev) => (
                  <div
                    key={ev.id}
                    className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-zinc-50/80 dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-slate-900 truncate">{ev.name}</p>
                      <p className="text-[11.5px] text-slate-500 mt-0.5 truncate">
                        {ev.venue || 'Campus'} •{' '}
                        {ev.eventDate ? new Date(ev.eventDate).toLocaleDateString() : 'TBA'}
                      </p>
                    </div>
                    <Badge tone="blue">{ev.category || 'Event'}</Badge>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Recent Placement Drives */}
        <div className="syncra-card overflow-hidden">
          <div className="syncra-card-header flex items-center justify-between">
            <span>Recent Placement Drives</span>
            <Link
              to="/placements"
              className="text-[12px] font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white inline-flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {loading ? (
            <ListRowsSkeleton count={4} />
          ) : (
            <div className="divide-y divide-slate-100">
              {safeCompanies.length === 0 ? (
                <div className="p-7 text-center space-y-1.5">
                  <Briefcase className="w-4 h-4 text-zinc-400 mx-auto" />
                  <p className="text-[12.5px] text-slate-500">No placement drives posted yet.</p>
                </div>
              ) : (
                safeCompanies.slice(0, 4).map((comp) => {
                  const { eligible } = checkStudentEligibility(comp, user);
                  return (
                    <div
                      key={comp.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-zinc-50/80 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-slate-900 truncate">
                          {comp.companyName} — {comp.jobRole}
                        </p>
                        <p className="text-[11.5px] text-slate-500 mt-0.5 tabular-nums">
                          {comp.packageLpa ? `${comp.packageLpa} LPA` : 'CTC TBA'} • Min CGPA{' '}
                          {comp.minCgpa ?? 'N/A'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {user?.role === ROLES.STUDENT ? (
                          <Badge tone={eligible ? 'green' : 'red'}>
                            {eligible ? 'Eligible' : 'Not Eligible'}
                          </Badge>
                        ) : (
                          <Badge tone="teal">{comp.allowedBranches || 'All Branches'}</Badge>
                        )}
                        {comp.applyLink && (
                          <a
                            href={comp.applyLink}
                            target="_blank"
                            rel="noreferrer"
                            className="text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
                            title="Apply"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
