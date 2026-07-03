import { cn } from "@/lib/utils";

interface Stat {
  value: string | number;
  label: string;
}

interface SectionHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  stats?: Stat[];
  action?: React.ReactNode;
  className?: string;
}

export function SectionHero({ eyebrow, title, description, stats, action, className }: SectionHeroProps) {
  return (
    <div className={cn(
      "relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#151518] via-[#111114] to-[#0C0C0F]",
      "px-5 py-5 sm:px-8 sm:py-7",
      className
    )}>
      {/* Glows */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#9745F5] opacity-10 blur-3xl" />
      <div className="pointer-events-none absolute right-40 bottom-0 h-24 w-24 rounded-full bg-[#44C8F5] opacity-5 blur-2xl" />

      <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: title + stats */}
        <div className="flex min-w-0 flex-wrap items-end gap-x-8 gap-y-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.25em] text-[#555570]">
              {eyebrow}
            </p>
            <h1 className="mt-0.5 font-[var(--font-bebas)] text-4xl sm:text-5xl tracking-wide text-white leading-none">
              {title}
            </h1>
            {description && (
              <p className="mt-1 text-[12px] sm:text-[13px] text-[#6B6B8A]">{description}</p>
            )}
          </div>

          {stats && stats.length > 0 && (
            <div className="mb-0.5 flex flex-wrap items-end gap-5 sm:gap-8">
              {stats.map((s, i) => (
                <div key={i}>
                  <p className="font-[var(--font-bebas)] text-2xl sm:text-3xl leading-none text-[#9745F5]">
                    {s.value}
                  </p>
                  <p className="mt-0.5 text-[9px] font-semibold tracking-[0.2em] text-[#555570]">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: action */}
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
