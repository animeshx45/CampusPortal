import { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';

export default function PlacementAnalyticsCharts({
  stats = [],
  averagePackage = 0,
  highestPackage = 0,
}) {
  const [barMetric, setBarMetric] = useState('package'); // 'package' | 'selected'
  const [hoveredBarIndex, setHoveredBarIndex] = useState(null);

  const normalizedStats = useMemo(
    () =>
      stats
        .map((item) => ({
          id: item.id,
          companyName: item.companyName || 'Company',
          jobRole: item.jobRole || 'Role',
          packageLpa: Number.isFinite(parseFloat(item.packageLpa)) ? parseFloat(item.packageLpa) : 0,
          studentsSelected: Number.isFinite(parseInt(item.studentsSelected, 10))
            ? Math.max(0, parseInt(item.studentsSelected, 10))
            : 0,
        }))
        .sort((a, b) =>
          barMetric === 'package'
            ? b.packageLpa - a.packageLpa
            : b.studentsSelected - a.studentsSelected
        ),
    [stats, barMetric]
  );

  const barItems = normalizedStats.slice(0, 10);
  const maxBarValue = useMemo(() => {
    if (barItems.length === 0) return 1;
    const maxVal = Math.max(
      ...barItems.map((i) => (barMetric === 'package' ? i.packageLpa : i.studentsSelected)),
      barMetric === 'package' ? Number(averagePackage) || 0 : 0
    );
    return maxVal > 0 ? maxVal : 1;
  }, [barItems, barMetric, averagePackage]);

  const avgLinePercent =
    barMetric === 'package' && maxBarValue > 0
      ? Math.min(100, Math.round(((Number(averagePackage) || 0) / maxBarValue) * 100))
      : null;

  if (stats.length === 0) return null;

  return (
    <div className="syncra-card p-5 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
            <h2 className="text-[14.5px] font-semibold text-zinc-950 dark:text-white">
              {barMetric === 'package' ? 'Package Comparison (LPA)' : 'Students Selected by Company'}
            </h2>
          </div>
          <p className="text-[12px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            {barMetric === 'package'
              ? `Highest ${highestPackage} LPA vs. Average ${averagePackage} LPA`
              : 'Top recruiters ranked by total final selections'}
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-zinc-200 dark:border-white/10 p-0.5 bg-zinc-100/80 dark:bg-[#111113]">
          <button
            type="button"
            onClick={() => setBarMetric('package')}
            className={`px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer ${
              barMetric === 'package'
                ? 'bg-white text-zinc-950 shadow-xs dark:bg-white dark:text-black'
                : 'text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
            }`}
          >
            CTC (LPA)
          </button>
          <button
            type="button"
            onClick={() => setBarMetric('selected')}
            className={`px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer ${
              barMetric === 'selected'
                ? 'bg-white text-zinc-950 shadow-xs dark:bg-white dark:text-black'
                : 'text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
            }`}
          >
            Selected
          </button>
        </div>
      </div>

      {/* Bar Chart Area */}
      <div className="relative pt-7 pb-1">
        {/* Average CTC reference line */}
        {avgLinePercent !== null && avgLinePercent > 0 && (
          <div
            className="absolute left-0 right-0 border-t border-dashed border-emerald-500/70 pointer-events-none z-10 flex justify-end"
            style={{ bottom: `calc(${avgLinePercent * 0.72}% + 28px)` }}
          >
            <span className="text-[10px] font-semibold px-1.5 py-0.5 -mt-5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800">
              Avg {averagePackage} LPA
            </span>
          </div>
        )}

        <div className="grid grid-flow-col auto-cols-fr gap-2 sm:gap-3 items-end h-[180px]">
          {barItems.map((item, idx) => {
            const rawVal = barMetric === 'package' ? item.packageLpa : item.studentsSelected;
            const heightPct = Math.max(6, Math.round((rawVal / maxBarValue) * 100));
            const isHovered = hoveredBarIndex === idx;

            return (
              <div
                key={item.id || `${item.companyName}-${idx}`}
                onMouseEnter={() => setHoveredBarIndex(idx)}
                onMouseLeave={() => setHoveredBarIndex(null)}
                className="relative flex flex-col items-center justify-end h-full group cursor-pointer"
              >
                {isHovered && (
                  <div className="absolute -top-8 z-20 px-2 py-1 rounded-md bg-zinc-950 text-white dark:bg-white dark:text-black text-[10.5px] font-medium whitespace-nowrap shadow-lg pointer-events-none">
                    {item.companyName}: {barMetric === 'package' ? `${rawVal} LPA` : `${rawVal} placed`}
                  </div>
                )}

                <span className="text-[10.5px] font-semibold tabular-nums text-zinc-600 dark:text-zinc-300 mb-1">
                  {rawVal}
                </span>

                <div className="w-full max-w-[38px] flex-1 flex items-end">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-md transition-all duration-300 ${
                      isHovered
                        ? 'bg-emerald-500 dark:bg-emerald-400'
                        : 'bg-zinc-900 dark:bg-zinc-100 opacity-90 group-hover:opacity-100'
                    }`}
                  />
                </div>

                <span
                  title={item.companyName}
                  className="mt-2 text-[10.5px] font-medium text-zinc-500 dark:text-zinc-400 truncate max-w-full text-center"
                >
                  {item.companyName}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
