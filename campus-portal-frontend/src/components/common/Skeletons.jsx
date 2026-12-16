export function CardGridSkeleton({ count = 4, columns = 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' }) {
  return (
    <div className={`grid grid-cols-1 ${columns} gap-4`}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="syncra-card overflow-hidden animate-pulse">
          <div className="h-24 bg-[#F2F1ED] dark:bg-[#242119]" />
          <div className="p-3.5 space-y-2.5">
            <div className="h-4 w-3/4 rounded bg-[#E6E4DC] dark:bg-[#2F2B22]" />
            <div className="h-3 w-full rounded bg-[#F2F1ED] dark:bg-[#242119]" />
            <div className="h-3 w-2/3 rounded bg-[#F2F1ED] dark:bg-[#242119]" />
            <div className="pt-2 flex gap-2">
              <div className="h-8 flex-1 rounded-full bg-[#E6E4DC] dark:bg-[#2F2B22]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListRowsSkeleton({ count = 4 }) {
  return (
    <div className="divide-y divide-slate-100 animate-pulse">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="px-5 py-3.5 flex items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="h-3.5 w-1/2 rounded bg-[#E6E4DC] dark:bg-[#2F2B22]" />
            <div className="h-3 w-1/3 rounded bg-[#F2F1ED] dark:bg-[#242119]" />
          </div>
          <div className="h-5 w-16 rounded-full bg-[#F2F1ED] dark:bg-[#242119]" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="syncra-card py-12 px-6 flex flex-col items-center justify-center text-center">
      {Icon && (
        <div className="w-11 h-11 rounded-xl bg-[#F2F1ED] dark:bg-[#242119] border border-[#E6E4DC] dark:border-[#2F2B22] flex items-center justify-center text-[#8A8880] dark:text-[#8E8C86] mb-3">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <p className="text-[14px] font-semibold text-[#26251E] dark:text-[#EDECEC]">{title}</p>
      {description && (
        <p className="text-[12.5px] text-[#8A8880] dark:text-[#8E8C86] mt-1 max-w-sm">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
