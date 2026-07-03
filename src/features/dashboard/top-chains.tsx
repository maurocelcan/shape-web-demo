import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ContextPanel } from "./dashboard-data";

interface ContextPanelProps {
  panel: ContextPanel;
}

export function TopChains({ panel }: ContextPanelProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-[var(--font-bebas)] text-xl tracking-wide text-white">
          {panel.title}
        </h3>
        <Link href={panel.ctaHref} className="flex items-center gap-1 text-[11px] text-[#9745F5] transition-colors hover:text-[#B57BFF]">
          {panel.ctaLabel} <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="flex flex-col gap-1">
        {panel.items.length === 0 ? (
          <div className="rounded-xl bg-[#1C1C1F] px-4 py-8 text-center">
            <p className="text-[12px] text-[#555570]">Sin datos para este bloque.</p>
          </div>
        ) : panel.items.map((item, i) => (
          <Link
            key={item.id}
            href={item.href}
            className="flex min-w-0 items-center gap-3 rounded-xl bg-[#161618] border border-[#28282C] px-4 py-3 transition-colors hover:bg-[#1C1C1F] hover:border-[#303033]"
          >
            <span className="w-5 shrink-0 text-center text-[11px] font-bold text-[#3E3E42]">
              {i + 1}
            </span>
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
              style={{ background: `${item.color}33`, color: item.color }}
            >
              {item.title.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-white">{item.title}</p>
              <p className="truncate text-[11px] text-[#555570]">{item.description}</p>
            </div>
            <div className="hidden text-right sm:block">
              <p className="text-[12px] font-semibold text-white">{item.value}</p>
              <p className="text-[10px] text-[#555570]">{item.meta}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
