"use client";

import { useRouter } from "next/navigation";
import { ShieldX } from "lucide-react";

interface Props {
  message?: string;
}

export function AccessDenied({ message = "No tenés acceso a este recurso." }: Props) {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center py-24 gap-5">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10">
        <ShieldX className="h-8 w-8 text-red-400" />
      </div>
      <div className="text-center">
        <p className="text-[16px] font-semibold text-white">Acceso restringido</p>
        <p className="text-[13px] text-[#555570] mt-1">{message}</p>
      </div>
      <button
        onClick={() => router.replace("/dashboard")}
        className="rounded-xl border border-[#303033] px-4 py-2 text-[12px] font-semibold text-[#8888AA] hover:border-[#9745F5]/40 hover:text-white transition-colors"
      >
        Volver al inicio
      </button>
    </div>
  );
}
