"use client";

import { useState } from "react";
import Link from "next/link";
import { ActivityFeed } from "@/features/dashboard/activity-feed";
import { MembersBarChart } from "@/features/dashboard/members-bar-chart";
import { QuickActions } from "@/features/dashboard/quick-actions";
import { TopChains } from "@/features/dashboard/top-chains";
import {
  getContextPanel,
  getDashboardChart,
  getDashboardKpis,
  getDashboardScopedData,
  getHeroCopy,
  getRecentActivityForUser,
  type DashboardKpi,
} from "@/features/dashboard/dashboard-data";
import { InsightsSection } from "@/components/insights/insights-section";
import { generateInsightsForUser } from "@/lib/insights/insights-engine";
import { useInsightsData } from "@/lib/insights/use-insights-data";
import { useAuthStore } from "@/stores/auth-store";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonDashboard } from "@/components/loaders/skeleton";
import type { DashboardSeriesMode } from "@/data/mock-dashboard";

function KpiCard({ kpi }: { kpi: DashboardKpi }) {
  const Icon = kpi.icon;
  const content = (
    <div className="flex h-full min-w-0 flex-col gap-3 rounded-xl bg-[#161618] p-4 transition-colors hover:bg-[#1C1C1F] border border-[#28282C]">
      <div className="flex items-start justify-between gap-3">
        <span className="min-w-0 text-[10px] font-semibold uppercase tracking-widest text-[#555570]">{kpi.label}</span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ background: `${kpi.color}20`, color: kpi.color }}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="font-[var(--font-bebas)] text-3xl leading-none text-white tabular-nums sm:text-4xl">{kpi.value}</p>
      {kpi.helper && <p className="text-[11px] text-[#555570]">{kpi.helper}</p>}
    </div>
  );

  return kpi.href ? <Link href={kpi.href}>{content}</Link> : content;
}

export default function DashboardPage() {
  const [chartFilter, setChartFilter] = useState<DashboardSeriesMode>("2026");
  const user = useAuthStore((s) => s.user);
  const insightsData = useInsightsData();
  const { isLoading } = useSectionLoading("dashboard", { delay: 700 });

  if (isLoading) return <SkeletonDashboard />;

  if (!user) return null;

  const scopedData = getDashboardScopedData(user, insightsData);
  const hero = getHeroCopy(user, scopedData);
  const kpis = getDashboardKpis(user, scopedData);
  const chart = getDashboardChart(user, scopedData, chartFilter);
  const contextPanel = getContextPanel(user, scopedData);
  const activity = getRecentActivityForUser(user, scopedData);
  const dashboardInsights = generateInsightsForUser(user, insightsData);

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <section className="relative overflow-hidden rounded-2xl bg-[#111114] px-5 py-5 sm:px-8 sm:py-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#9745F5] opacity-10 blur-3xl" />
        <div className="pointer-events-none absolute right-32 bottom-0 h-32 w-32 rounded-full bg-[#44C8F5] opacity-5 blur-2xl" />
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#555570]">
          {hero.eyebrow}
        </p>
        <h1 className="mt-1 font-[var(--font-bebas)] text-4xl leading-tight tracking-wide text-white sm:text-5xl">
          {hero.title}
        </h1>
        <p className="mt-1 text-[12px] text-[#6B6B8A] sm:text-[13px]">{hero.subtitle}</p>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} kpi={kpi} />
        ))}
      </section>

      <InsightsSection
        insights={dashboardInsights}
        maxItems={4}
        layout="compact"
        hideHeader
        emptyState
      />

      <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 rounded-2xl bg-[#1C1C1F] p-5">
          <MembersBarChart activeFilter={chartFilter} onFilterChange={setChartFilter} chart={chart} />
        </div>
        <aside className="min-w-0 rounded-2xl bg-[#1C1C1F] p-5">
          <QuickActions user={user} />
        </aside>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 rounded-2xl bg-[#1C1C1F] p-5">
          <TopChains panel={contextPanel} />
        </div>
        <aside className="min-w-0 rounded-2xl bg-[#1C1C1F] p-5">
          <ActivityFeed items={activity} />
        </aside>
      </section>

    </div>
  );
}
