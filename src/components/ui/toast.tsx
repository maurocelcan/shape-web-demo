"use client";

import { useToastStore } from "@/stores/toast-store";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from "lucide-react";

const ICON = {
  success: <CheckCircle2 className="h-4 w-4 text-green-400 shrink-0" />,
  error: <XCircle className="h-4 w-4 text-red-400 shrink-0" />,
  info: <Info className="h-4 w-4 text-[#44C8F5] shrink-0" />,
  warning: <AlertTriangle className="h-4 w-4 text-yellow-400 shrink-0" />,
};

const BORDER = {
  success: "border-green-500/30",
  error: "border-red-500/30",
  info: "border-[#44C8F5]/30",
  warning: "border-yellow-500/30",
};

export function ToastContainer() {
  const { toasts, dismiss } = useToastStore();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "flex items-center gap-3 rounded-xl border bg-[#1C1C1F] px-4 py-3 shadow-xl pointer-events-auto",
            "animate-in slide-in-from-right-4 duration-300",
            BORDER[t.variant]
          )}
        >
          {ICON[t.variant]}
          <span className="text-[13px] text-white">{t.message}</span>
          <button
            onClick={() => dismiss(t.id)}
            className="ml-2 text-[#555570] hover:text-white transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
