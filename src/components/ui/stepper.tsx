import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface StepperProps {
  steps: string[];
  current: number;
  className?: string;
}

export function Stepper({ steps, current, className }: StepperProps) {
  return (
    <div className={cn("flex items-center gap-0", className)}>
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={label} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold transition-all",
                  done && "bg-[#9745F5] text-white",
                  active && "bg-[#9745F5]/20 border border-[#9745F5] text-[#9745F5]",
                  !done && !active && "bg-[#28282C] text-[#555570]"
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span
                className={cn(
                  "text-[9px] font-semibold uppercase tracking-wide whitespace-nowrap",
                  active ? "text-[#9745F5]" : done ? "text-[#555570]" : "text-[#3D3D40]"
                )}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "h-px flex-1 mx-2 mb-4 transition-all",
                  done ? "bg-[#9745F5]/40" : "bg-[#28282C]"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
