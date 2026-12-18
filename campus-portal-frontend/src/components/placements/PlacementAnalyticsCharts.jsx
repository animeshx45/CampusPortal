import { useMemo, useState } from 'react';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';

const DONUT_COLORS = [
  '#09090b',
  '#10b981',
  '#3b82f6',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#71717a',
];

const DONUT_COLORS_DARK = [
  '#ffffff',
  '#34d399',
  '#60a5fa',
  '#fbbf24',
  '#a78bfa',
  '#f472b6',
  '#2dd4bf',
  '#a1a1aa',
];

export default function PlacementAnalyticsCharts({
  stats = [],
  companies = [],
  averagePackage = 0,
  highestPackage = 0,
}) {
  const [barMetric, setBarMetric] = useState('package'); // 'package' | 'selected'
  const [pieMode, setPieMode] = useState('share'); // 'share' | 'tiers' | 'branches'
  const [hoveredBarIndex, setHoveredBarIndex] = useState(null);
  const [hoveredSliceIndex, setHoveredSliceIndex] = useState(null);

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

  const barItems = normalizedStats.slice(0, 8);
  const maxBarValue = useMemo(() => {
    if (barItems.length === 0) return 1;
    const maxVal = Math.max(
      ...barItems.map((i) => (barMetric === 'package' ? i.packageLpa : i.studentsSelected)),
      barMetric === 'package' ? Number(averagePackage) || 0 : 0
    );
    return maxVal > 0 ? maxVal : 1;
  }, [barItems, barMetric, averagePackage]);

  const pieSlices = useMemo(() => {
    if (pieMode === 'tiers') {
      const tiers = [
        { label: '20+ LPA', value: 0 },
        { label: '12–20 LPA', value: 0 },
        { label: '6–12 LPA', value: 0 },
        { label: '< 6 LPA', value: 0 },
      ];
      stats.forEach((s) => {
        const lpa = parseFloat(s.packageLpa);
        const count = parseInt(s.studentsSelected, 10);
        const weight = Number.isFinite(count) && count > 0 ? count : 1;
        if (!Number.isFinite(lpa) || lpa <= 0) return;
        if (lpa >= 20) tiers[0].value += weight;
        else if (lpa >= 12) tiers[1].value += weight;
        else if (lpa >= 6) tiers[2].value += weight;
        else tiers[3].value += weight;
      });
      return tiers.filter((t) => t.value > 0);
    }

    if (pieMode === 'branches') {
      const branchCounts = {};
      companies.forEach((c) => {
        const raw = (c.allowedBranches || '').trim();
        if (!raw) return;
        raw
          .split(',')
          .map((b) => b.trim().toUpperCase())
          .filter(Boolean)
          .forEach((branch) => {
            branchCounts[branch] = (branchCounts[branch] || 0) + 1;
          });
      });
      return Object.entries(branchCounts)
        .map(([label, value]) => ({ label, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 7);
    }

    // Default: 'share' (students selected by company)
    const sorted = [...stats]
      .map((s) => ({
        label: s.companyName || 'Company',
        value: Math.max(0, parseInt(s.studentsSelected, 10) || 0),
      }))
      .filter((s) => s.value > 0)
      .sort((a, b) => b.value - a.value);

    if (sorted.length <= 6) return sorted;
    const top = sorted.slice(0, 5);
    const othersTotal = sorted.slice(5).reduce((sum, item) => sum + item.value, 0);
    return [...top, { label: 'Others', value: othersTotal }];
  }, [stats, companies, pieMode]);

  const totalPieValue = useMemo(
    () => pieSlices.reduce((sum, s) => sum + s.value, 0),
    [pieSlices]
  );

  // Build SVG donut arc segments
  const donutSegments = useMemo(() => {
    if (totalPieValue <= 0) return [];
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    let accumulated = 0;

    return pieSlices.map((slice, index) => {
      const fraction = slice.value / totalPieValue;
      const dashLength = fraction * circumference;
      const dashOffset = -accumulated * circumference;
      accumulated += fraction;
      return {
        ...slice,
        index,
        fraction,
        percent: Math.round(fraction * 100),
        dashArray: `${dashLength} ${circumference}`,
        dashOffset,
        lightColor: DONUT_COLORS[index % DONUT_COLORS.length],
        darkColor: DONUT_COLORS_DARK[index % DONUT_COLORS_DARK.length],
      };
    });
  }, [pieSlices, totalPieValue]);

  const activeSlice =
    hoveredSliceIndex !== null && donutSegments[hoveredSliceIndex]
      ? donutSegments[hoveredSliceIndex]
      : null;

  const avgLinePercent =
    barMetric === 'package' && maxBarValue > 0
      ? Math.min(100, Math.round(((Number(averagePackage) || 0) / maxBarValue) * 100))
      : null;

  if (stats.length === 0) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left: Interactive Bar Chart */}
      <div className="lg:col-span-7 syncra-card p-5 flex flex-col justify-between gap-4">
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

      {/* Right: Interactive Donut / Pie Chart */}
      <div className="lg:col-span-5 syncra-card p-5 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
              <h2 className="text-[14.5px] font-semibold text-zinc-950 dark:text-white">
                Distribution Breakdown
              </h2>
            </div>
            <p className="text-[12px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Hover any slice to inspect details
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-zinc-200 dark:border-white/10 p-0.5 bg-zinc-100/80 dark:bg-[#111113]">
            {[
              { key: 'share', label: 'Share' },
              { key: 'tiers', label: 'CTC' },
              { key: 'branches', label: 'Branches' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setPieMode(tab.key);
                  setHoveredSliceIndex(null);
                }}
                className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  pieMode === tab.key
                    ? 'bg-white text-zinc-950 shadow-xs dark:bg-white dark:text-black'
                    : 'text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {donutSegments.length === 0 ? (
          <div className="py-10 text-center text-[12.5px] text-zinc-500 dark:text-zinc-400">
            No data available for this breakdown yet.
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-5">
            {/* SVG Donut */}
            <div className="relative w-[144px] h-[144px] shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r="54"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="16"
                  className="text-zinc-100 dark:text-white/[0.06]"
                />
                {donutSegments.map((seg) => {
                  const isHovered = hoveredSliceIndex === seg.index;
                  const dimmed = hoveredSliceIndex !== null && !isHovered;
                  return (
                    <circle
                      key={seg.label}
                      cx="70"
                      cy="70"
                      r="54"
                      fill="none"
                      stroke={seg.lightColor}
                      strokeWidth={isHovered ? 20 : 16}
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      onMouseEnter={() => setHoveredSliceIndex(seg.index)}
                      onMouseLeave={() => setHoveredSliceIndex(null)}
                      className="transition-all duration-200 cursor-pointer dark:hidden"
                      style={{ opacity: dimmed ? 0.35 : 1 }}
                    />
                  );
                })}
                {donutSegments.map((seg) => {
                  const isHovered = hoveredSliceIndex === seg.index;
                  const dimmed = hoveredSliceIndex !== null && !isHovered;
                  return (
                    <circle
                      key={`${seg.label}-dark`}
                      cx="70"
                      cy="70"
                      r="54"
                      fill="none"
                      stroke={seg.darkColor}
                      strokeWidth={isHovered ? 20 : 16}
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      onMouseEnter={() => setHoveredSliceIndex(seg.index)}
                      onMouseLeave={() => setHoveredSliceIndex(null)}
                      className="transition-all duration-200 cursor-pointer hidden dark:block"
                      style={{ opacity: dimmed ? 0.35 : 1 }}
                    />
                  );
                })}
              </svg>

              {/* Center Readout */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
                <span className="text-[16px] font-bold tabular-nums text-zinc-950 dark:text-white leading-tight">
                  {activeSlice ? `${activeSlice.percent}%` : totalPieValue}
                </span>
                <span className="text-[10.5px] text-zinc-500 dark:text-zinc-400 truncate max-w-[82px]">
                  {activeSlice
                    ? activeSlice.label
                    : pieMode === 'branches'
                    ? 'Drives'
                    : 'Students'}
                </span>
              </div>
            </div>

            {/* Interactive Legend */}
            <div className="flex-1 w-full space-y-1.5">
              {donutSegments.map((seg) => {
                const isHovered = hoveredSliceIndex === seg.index;
                return (
                  <div
                    key={seg.label}
                    onMouseEnter={() => setHoveredSliceIndex(seg.index)}
                    onMouseLeave={() => setHoveredSliceIndex(null)}
                    className={`flex items-center justify-between gap-2 px-2 py-1 rounded-md text-[12px] transition-colors cursor-pointer ${
                      isHovered
                        ? 'bg-zinc-100 dark:bg-white/[0.06]'
                        : 'hover:bg-zinc-50 dark:hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0 dark:hidden"
                        style={{ backgroundColor: seg.lightColor }}
                      />
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0 hidden dark:block"
                        style={{ backgroundColor: seg.darkColor }}
                      />
                      <span className="truncate text-zinc-700 dark:text-zinc-300 font-medium">
                        {seg.label}
                      </span>
                    </div>
                    <span className="tabular-nums text-zinc-500 dark:text-zinc-400 shrink-0">
                      {seg.value} ({seg.percent}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
