"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import type { RoleType } from "@/types";

const ROLE_COPY: Record<RoleType, string> = {
  shape_super_admin: "Cargando gestión global",
  chain_admin: "Cargando tu cadena",
  branch_admin: "Cargando tu sede",
  coach: "Cargando tus alumnos",
  finance_staff: "Cargando finanzas",
};

interface AppEntryLoaderProps {
  onComplete?: () => void;
  duration?: number;
  role?: RoleType;
}

export function AppEntryLoader({
  onComplete,
  duration = 2100,
  role,
}: AppEntryLoaderProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      onComplete?.();
    }, duration);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [duration, onComplete]);

  return (
    <div className="entry-loader" aria-hidden="true" role="presentation">
      {/* Radial bg */}
      <div className="entry-bg-radial" />

      {/* Radial glow behind logo */}
      <div className="entry-glow-ring" />

      {/* Light streak */}
      <div className="entry-streak" />

      {/* Logo + copy */}
      <div className="entry-logo-wrap">
        <Image
          src="/shape-isotipo.png"
          alt=""
          width={88}
          height={88}
          priority
          className="entry-logo-img"
        />
        {role && (
          <p className="entry-copy-text">{ROLE_COPY[role]}</p>
        )}
      </div>
    </div>
  );
}
