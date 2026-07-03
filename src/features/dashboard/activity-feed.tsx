import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { RecentActivity } from "./dashboard-data";

interface ActivityFeedProps {
  items: RecentActivity[];
}

export function ActivityFeed({ items }: ActivityFeedProps) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-[var(--font-bebas)] text-xl tracking-wide text-white">
        ACTIVIDAD RECIENTE
      </h3>

      <div className="flex flex-col gap-2">
        {items.length === 0 ? (
          <div className="rounded-xl bg-[#1C1C1F] px-4 py-8 text-center">
            <p className="text-[12px] text-[#555570]">Sin actividad reciente en tu scope.</p>
          </div>
        ) : items.map((item) => {
          const content = (
            <>
              <div
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                style={{ background: `${item.color}33`, color: item.color }}
              >
                {item.initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] text-[#B0B0CC]">
                  <span className="font-semibold text-white">{item.title}</span>{" "}
                  {item.description}
                </p>
                <p className="text-[10px] text-[#3E3E42]">{item.timestamp}</p>
              </div>
            </>
          );

          return item.href ? (
            <Link key={item.id} href={item.href} className="flex items-start gap-3 rounded-lg py-1 transition-colors hover:bg-[#1C1C1F]">
              {content}
            </Link>
          ) : (
            <div key={item.id} className="flex items-start gap-3 py-1">
              {content}
            </div>
          );
        })}
      </div>

      <Link href="/analytics" className="flex items-center justify-center gap-1 rounded-lg border border-[#28282C] py-2 text-[11px] text-[#555570] transition-colors hover:border-[#303033] hover:text-[#8888AA]">
        VER HISTORIAL COMPLETO <ArrowRight className="h-3 w-3" />
      </Link>
    </div>
  );
}
