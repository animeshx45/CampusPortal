import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Briefcase, CalendarDays, ExternalLink, MapPin, Users } from 'lucide-react';
import { searchApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { checkStudentEligibility, ROLES } from '../models/entities';
import Badge from '../components/common/Badge';
import { ListRowsSkeleton } from '../components/common/Skeletons';

export default function SearchResultsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [events, setEvents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const runSearch = async () => {
      const q = query.trim();
      if (!q) {
        setEvents([]);
        setCompanies([]);
        setClubs([]);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const [evRes, compRes, clubRes] = await Promise.allSettled([
          searchApi.events(q),
          searchApi.companies(q),
          searchApi.clubs(q),
        ]);

        setEvents(
          evRes.status === 'fulfilled' && Array.isArray(evRes.value.data) ? evRes.value.data : []
        );
        setCompanies(
          compRes.status === 'fulfilled' && Array.isArray(compRes.value.data)
            ? compRes.value.data
            : []
        );
        setClubs(
          clubRes.status === 'fulfilled' && Array.isArray(clubRes.value.data)
            ? clubRes.value.data
            : []
        );

        if (
          evRes.status === 'rejected' &&
          compRes.status === 'rejected' &&
          clubRes.status === 'rejected'
        ) {
          setError('Failed to execute search requests.');
        }
      } catch {
        setError('Failed to execute search request.');
      } finally {
        setLoading(false);
      }
    };

    runSearch();
  }, [query]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-[18.5px] font-semibold text-slate-900">Search Results</h1>
        <p className="text-[12.5px] text-slate-500 mt-0.5">
          {query
            ? `Showing matches for "${query}" across events, placements, and clubs.`
            : 'Use the top search bar to find events, companies, or clubs.'}
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-[12.5px] text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="syncra-card overflow-hidden">
          <ListRowsSkeleton count={5} />
        </div>
      ) : (
        <div className="space-y-5">
          {/* Matching Events */}
          <div className="syncra-card overflow-hidden">
            <div className="syncra-card-header flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-zinc-950 dark:text-white" />
                Events ({events.length})
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {events.length === 0 ? (
                <p className="p-5 text-[13px] text-slate-500">No matching events.</p>
              ) : (
                events.map((ev) => (
                  <div key={ev.id} className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-zinc-50/80 dark:hover:bg-white/[0.03] transition-colors">
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-slate-900">{ev.name}</p>
                      <p className="text-[12px] text-slate-500 mt-0.5 flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {ev.venue || 'Campus'} •{' '}
                        {ev.eventDate ? new Date(ev.eventDate).toLocaleDateString() : 'TBA'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge tone="teal">{ev.category || 'Event'}</Badge>
                      {ev.registrationLink && (
                        <a
                          href={ev.registrationLink}
                          target="_blank"
                          rel="noreferrer"
                          className="syncra-btn-secondary h-8 px-3 text-[12px]"
                        >
                          Register <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Matching Placement Drives */}
          <div className="syncra-card overflow-hidden">
            <div className="syncra-card-header flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-zinc-950 dark:text-white" />
                Placement Drives ({companies.length})
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {companies.length === 0 ? (
                <p className="p-5 text-[13px] text-slate-500">No matching placement drives.</p>
              ) : (
                companies.map((comp) => {
                  const { eligible } = checkStudentEligibility(comp, user);
                  return (
                    <div key={comp.id} className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-zinc-50/80 dark:hover:bg-white/[0.03] transition-colors">
                      <div>
                        <p className="text-[13.5px] font-semibold text-slate-900">
                          {comp.companyName} — {comp.jobRole}
                        </p>
                        <p className="text-[12px] text-slate-500 mt-0.5">
                          {comp.packageLpa ? `${comp.packageLpa} LPA` : 'CTC TBA'} • Min CGPA{' '}
                          {comp.minCgpa ?? 'None'} • {comp.allowedBranches || 'All Branches'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {user?.role === ROLES.STUDENT && (
                          <Badge tone={eligible ? 'green' : 'red'}>
                            {eligible ? 'Eligible' : 'Not Eligible'}
                          </Badge>
                        )}
                        {comp.applyLink && (
                          <a
                            href={comp.applyLink}
                            target="_blank"
                            rel="noreferrer"
                            className="syncra-btn-secondary h-8 px-3 text-[12px]"
                          >
                            Apply <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Matching Clubs */}
          <div className="syncra-card overflow-hidden">
            <div className="syncra-card-header flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <Users className="w-4 h-4 text-zinc-950 dark:text-white" />
                Clubs ({clubs.length})
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {clubs.length === 0 ? (
                <p className="p-5 text-[13px] text-slate-500">No matching clubs.</p>
              ) : (
                clubs.map((club) => (
                  <div key={club.id} className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-zinc-50/80 dark:hover:bg-[#1E222B]/60 transition-colors">
                    <div>
                      <p className="text-[13.5px] font-semibold text-slate-900">{club.name}</p>
                      <p className="text-[12px] text-slate-500 mt-0.5">{club.description}</p>
                    </div>
                    <Badge tone="blue">{club.category || 'Club'}</Badge>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
