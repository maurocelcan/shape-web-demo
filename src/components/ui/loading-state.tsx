import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingStateProps {
  label?: string;
  className?: string;
}

export function LoadingState({ label = "Cargando...", className }: LoadingStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-16 text-[--text-secondary]",
        className
      )}
    >
      <Loader2 className="h-8 w-8 animate-spin text-[#44C8F5]" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
