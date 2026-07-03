"use client";

import { cn } from "@/lib/utils";

export interface FilterTab {
  value: string;
  label: string;
}

interface FilterTabsProps {
  tabs: FilterTab[];
  value: string;
  onChange: (v: string) => void;
  className?: string;
}

export function FilterTabs({ tabs, value, onChange, className }: FilterTabsProps) {
  return (
    <div className={cn("min-w-0 overflow-x-auto", className)}>
      <div className="flex items-center gap-1 min-w-max">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => onChange(tab.value)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap",
              value === tab.value
                ? "bg-[#9745F5]/20 text-[#9745F5]"
                : "text-[#555570] hover:bg-[#1C1C1F] hover:text-[#8888AA]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
