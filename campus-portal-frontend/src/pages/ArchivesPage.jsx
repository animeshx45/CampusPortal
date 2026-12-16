import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Archive, Briefcase, CalendarDays, MapPin } from 'lucide-react';
import { archivesApi } from '../api/endpoints';
import Badge from '../components/common/Badge';
import { EmptyState, ListRowsSkeleton } from '../components/common/Skeletons';

const TABS = [
  { id: 'all', label: 'All Archives' },
  { id: 'placements', label: 'Past Placement Drives' },
  { id: 'events', label: 'Past Events' },
];

export default function ArchivesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const activeTab = TABS.some((t) => t.id === initialTab) ? initialTab : 'all';

  const [pastPlacements, setPastPlacements] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadArchives = async () => {
      setLoading(true);
      setError('');
      const [placementsRes, eventsRes] = await Promise.allSettled([
        archivesApi.getPlacements(),
        archivesApi.getEvents(),
      ]);

      if (placementsRes.status === 'fulfilled' && Array.isArray(placementsRes.value.data)) {
        setPastPlacements(placementsRes.value.data);
      }
      if (eventsRes.status === 'fulfilled' && Array.isArray(eventsRes.value.data)) {
        setPastEvents(eventsRes.value.data);
      }
      if (placementsRes.status === 'rejected' && eventsRes.status === 'rejected') {
        setError('Unable to load archived records right now. Please try again later.');
      }
      setLoading(false);
    };

    loadArchives();
  }, []);

  const handleTabChange = (tabId) => {
    if (tabId === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: tabId });
    }
  };

  const showPlacements = activeTab === 'all' || activeTab === 'placements';
  const showEvents = activeTab === 'all' || activeTab === 'events';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-900">Archives</h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Browse past placement drives and campus events.
          </p>
        </div>

        {/* Segmented Tab Bar */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-[#0B0B0D] border border-zinc-200 dark:border-white/10 self-start">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-zinc-950 border border-zinc-200/80 shadow-xs dark:bg-[#18181C] dark:text-white dark:border-white/10 font-semibold'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-[12.5px] text-amber-800 dark:bg-amber-950/40 dark:border-amber-900 dark:text-amber-300">
          {error}
        </div>
      )}

      {/* Past Placement Drives — List Tiles (No Images) */}
      {showPlacements && (
        <div className="syncra-card overflow-hidden">
          <div className="syncra-card-header flex items-center justify-between">
            <span className="inline-flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
              Past Placement Drives ({loading ? '—' : pastPlacements.length})
            </span>
          </div>

          {loading ? (
            <ListRowsSkeleton count={4} />
          ) : pastPlacements.length === 0 ? (
            <EmptyState
              icon={Archive}
              title="No archived placement drives"
              description="Past drives whose deadlines have passed will appear here automatically."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {pastPlacements.map((drive) => (
                <div
                  key={drive.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-zinc-50/80 dark:hover:bg-white/[0.03] transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[13.5px] font-semibold text-slate-900 truncate">
                      {drive.companyName} — {drive.jobRole}
                    </p>
                    <p className="text-[12px] text-slate-500 truncate">
                      {drive.packageLpa ? `${drive.packageLpa} LPA` : 'CTC TBA'} • Min CGPA{' '}
                      {drive.minCgpa ?? 'N/A'} • {drive.allowedBranches || 'All Branches'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11.5px] text-slate-500 tabular-nums">
                      {drive.deadline ? new Date(drive.deadline).toLocaleDateString() : 'Past Drive'}
                    </span>
                    <Badge tone="neutral">Archived</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Past Events — List Tiles (No Images) */}
      {showEvents && (
        <div className="syncra-card overflow-hidden">
          <div className="syncra-card-header flex items-center justify-between">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
              Past Campus Events ({loading ? '—' : pastEvents.length})
            </span>
          </div>

          {loading ? (
            <ListRowsSkeleton count={4} />
          ) : pastEvents.length === 0 ? (
            <EmptyState
              icon={Archive}
              title="No archived events"
              description="Past campus events will appear here automatically after their event date."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {pastEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-zinc-50/80 dark:hover:bg-white/[0.03] transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[13.5px] font-semibold text-slate-900 truncate">{ev.name}</p>
                    <p className="text-[12px] text-slate-500 flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        {ev.venue || 'Campus'} •{' '}
                        {ev.eventDate ? new Date(ev.eventDate).toLocaleDateString() : 'Past Event'}
                        {ev.club?.name ? ` • ${ev.club.name}` : ''}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Badge tone="teal">{ev.category || 'Event'}</Badge>
                    <Badge tone="neutral">Archived</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
