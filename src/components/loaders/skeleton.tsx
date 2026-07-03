import { cn } from "@/lib/utils";

// ─── Base skeleton ────────────────────────────────────────────────────────────

interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}

export function Skeleton({ className, style }: SkeletonProps) {
  return (
    <div
      className={cn("skeleton-shimmer rounded-lg", className)}
      style={style}
      aria-hidden="true"
    />
  );
}

// ─── KPI grid ─────────────────────────────────────────────────────────────────

export function SkeletonKpiGrid({ count = 5 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border border-[#28282C] bg-[#161618] p-4 flex flex-col gap-3">
          <div className="flex items-start justify-between gap-2">
            <Skeleton className="h-2 w-16" />
            <Skeleton className="h-8 w-8 rounded-lg shrink-0" />
          </div>
          <Skeleton className="h-9 w-20" />
          <Skeleton className="h-2 w-12" />
        </div>
      ))}
    </div>
  );
}

// ─── Chart skeleton ───────────────────────────────────────────────────────────

export function SkeletonChart() {
  const bars = [42, 68, 55, 82, 71, 48, 90, 62, 77, 52, 86, 68];
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-3 w-36" />
        <div className="flex gap-1.5">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-7 w-14 rounded-full" />
          ))}
        </div>
      </div>
      <div className="flex items-end gap-[3px] h-44">
        {bars.map((h, i) => (
          <div key={i} className="flex-1 flex items-end">
            <Skeleton
              className="w-full rounded-t-sm"
              style={{ height: `${h}%` }}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between px-0.5">
        {["E", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"].map((m, i) => (
          <Skeleton key={i} className="h-2 w-3" />
        ))}
      </div>
    </div>
  );
}

// ─── List rows skeleton ───────────────────────────────────────────────────────

export function SkeletonList({ rows = 6 }: { rows?: number }) {
  return (
    <div className="flex flex-col" aria-hidden="true">
      {/* header row */}
      <div className="flex items-center gap-4 border-b border-[#28282C] px-4 py-2.5">
        {[100, 70, 70, 60, 48].map((w, i) => (
          <Skeleton key={i} className="h-2" style={{ width: w }} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 border-b border-[#28282C]/40 px-4 py-3.5"
        >
          <Skeleton className="h-8 w-8 rounded-full shrink-0" />
          <div className="flex flex-col gap-1.5 flex-1 min-w-0">
            <Skeleton className="h-2.5 w-28" />
            <Skeleton className="h-2 w-20" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full hidden sm:block" />
          <Skeleton className="h-2 w-24 hidden md:block" />
          <Skeleton className="h-5 w-14 rounded-full hidden lg:block" />
          <div className="flex gap-1 ml-auto shrink-0">
            <Skeleton className="h-7 w-7 rounded-lg" />
            <Skeleton className="h-7 w-7 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Insight cards skeleton ───────────────────────────────────────────────────

export function SkeletonInsightGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col gap-3 rounded-2xl border border-[#28282C] bg-[#161618] p-4"
          aria-hidden="true"
        >
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-8 w-8 rounded-xl shrink-0" />
            <Skeleton className="h-2 w-18" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-2 w-3/4" />
          </div>
          <Skeleton className="h-11 w-full rounded-xl" />
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-7 w-24 rounded-lg" />
            <Skeleton className="h-7 w-7 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Full dashboard skeleton ──────────────────────────────────────────────────

export function SkeletonDashboard() {
  return (
    <div className="flex flex-col gap-5" aria-hidden="true">
      {/* Hero */}
      <div className="rounded-2xl bg-[#111114] px-5 py-5 sm:px-8 sm:py-7">
        <Skeleton className="mb-2 h-2 w-28" />
        <Skeleton className="mb-2 h-10 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>

      {/* KPIs */}
      <SkeletonKpiGrid count={5} />

      {/* Insights section */}
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3 w-40" />
        <SkeletonInsightGrid count={4} />
      </div>

      {/* Chart + QuickActions */}
      <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-2xl border border-[#28282C] bg-[#161618] p-5">
          <SkeletonChart />
        </div>
        <div className="rounded-2xl border border-[#28282C] bg-[#161618] p-5">
          <Skeleton className="mb-4 h-3 w-32" />
          <div className="grid grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-[82px] rounded-xl" />
            ))}
          </div>
        </div>
      </section>

      {/* TopChains + Activity */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-2xl border border-[#28282C] bg-[#161618] p-5 flex flex-col gap-2">
          <Skeleton className="mb-2 h-3 w-36" />
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
        <div className="rounded-2xl border border-[#28282C] bg-[#161618] p-5 flex flex-col gap-0">
          <Skeleton className="mb-3 h-3 w-28" />
          {[1, 2, 3, 5, 6].map((i) => (
            <div key={i} className="flex items-start gap-3 border-b border-[#28282C]/40 py-2.5">
              <Skeleton className="h-7 w-7 rounded-full shrink-0" />
              <div className="flex flex-col gap-1.5 flex-1">
                <Skeleton className="h-2.5 w-3/4" />
                <Skeleton className="h-2 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ─── List page skeleton (members, chains, etc.) ───────────────────────────────

export function SkeletonListPage({ rows = 6 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-5" aria-hidden="true">
      {/* SectionHero */}
      <div className="rounded-2xl border border-[#28282C] bg-[#161618] px-5 py-5 sm:px-8 sm:py-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-44" />
            <Skeleton className="h-2.5 w-32" />
          </div>
          <Skeleton className="h-9 w-32 rounded-xl shrink-0" />
        </div>
        <div className="mt-4 flex gap-2 flex-wrap">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-7 w-20 rounded-full" />
          ))}
        </div>
      </div>

      {/* Search + filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <Skeleton className="h-9 w-48 rounded-xl" />
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-9 w-20 rounded-xl" />
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#28282C] bg-[#161618] overflow-hidden">
        <SkeletonList rows={rows} />
      </div>
    </div>
  );
}

// ─── Detail page skeleton (member, chain, branch, etc.) ──────────────────────

export function SkeletonDetailPage() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Skeleton className="mt-1 h-8 w-8 rounded-lg shrink-0" />
        <div className="flex items-start gap-4 flex-1">
          <Skeleton className="h-14 w-14 rounded-2xl shrink-0" />
          <div className="flex flex-col gap-2 flex-1">
            <Skeleton className="h-9 w-52" />
            <Skeleton className="h-3 w-36" />
          </div>
          <Skeleton className="h-9 w-24 rounded-xl shrink-0" />
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-2xl border border-[#28282C] bg-[#161618] p-5">
            <Skeleton className="mb-3 h-2 w-16" />
            <Skeleton className="h-8 w-24" />
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-9 w-24 rounded-xl" />
        ))}
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#28282C] bg-[#161618] p-5 flex flex-col gap-3">
          <Skeleton className="mb-1 h-2 w-32" />
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex justify-between border-b border-[#28282C]/40 pb-2.5">
              <Skeleton className="h-2.5 w-24" />
              <Skeleton className="h-2.5 w-20" />
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-[#28282C] bg-[#161618] p-5 flex flex-col gap-3">
          <Skeleton className="mb-1 h-2 w-24" />
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Analytics page skeleton ──────────────────────────────────────────────────

export function SkeletonAnalyticsPage() {
  return (
    <div className="flex flex-col gap-5" aria-hidden="true">
      {/* Hero */}
      <div className="rounded-2xl bg-gradient-to-br from-[#151518] via-[#111114] to-[#0C0C0F] px-8 py-7 flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-2.5 w-28" />
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-2.5 w-72" />
        </div>
        <Skeleton className="h-9 w-36 rounded-xl shrink-0" />
      </div>

      {/* Period filters + context pills */}
      <div className="flex items-center gap-2 flex-wrap">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-8 w-24 rounded-lg" />
        ))}
        <Skeleton className="h-8 w-28 rounded-lg" />
        <Skeleton className="h-8 w-32 rounded-lg" />
      </div>

      {/* KPI grid — 4 cols × 2 rows */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-[#28282C] bg-[#161618] p-4 flex flex-col gap-2">
            <Skeleton className="h-2 w-20" />
            <Skeleton className="h-8 w-28 mt-1" />
            <Skeleton className="h-2.5 w-24" />
          </div>
        ))}
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 border-b border-[#28282C] pb-0">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="h-6 w-20 rounded-sm" />
        ))}
      </div>

      {/* Main charts row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {[1, 2].map((i) => (
          <div key={i} className="rounded-2xl border border-[#28282C] bg-[#161618] p-5">
            <Skeleton className="h-5 w-40 mb-1" />
            <Skeleton className="h-3 w-28 mb-4" />
            <Skeleton className="h-44 w-full rounded-xl" />
          </div>
        ))}
      </div>

      {/* Donut / distribution row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl border border-[#28282C] bg-[#161618] p-5">
            <Skeleton className="h-4 w-36 mb-1" />
            <Skeleton className="h-2.5 w-44 mb-4" />
            <div className="flex items-center gap-4">
              <Skeleton className="h-28 w-28 rounded-full shrink-0" />
              <div className="flex flex-col gap-2 flex-1">
                {[1, 2, 3].map((j) => (
                  <div key={j} className="flex items-center gap-2">
                    <Skeleton className="h-2 w-2 rounded-full shrink-0" />
                    <Skeleton className="h-2.5 flex-1" />
                    <Skeleton className="h-2.5 w-6" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
