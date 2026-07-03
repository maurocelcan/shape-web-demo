"use client";

import React, { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Branch, Coach } from "@/types";

export interface MemberAdvancedFilters {
  fitnessGoal: string;
  level: string;
  membershipType: string;
  gender: string;
  branchId: string;
  coachId: string;
  routineStatus: string;
}

export const defaultAdvancedFilters: MemberAdvancedFilters = {
  fitnessGoal: "", level: "", membershipType: "",
  gender: "", branchId: "", coachId: "", routineStatus: "",
};

export const GOAL_LABELS: Record<string, string> = {
  hypertrophy: "Hipertrofia",
  muscle_gain: "Ganar músculo",
  weight_loss: "Pérdida de peso",
  strength: "Fuerza",
  endurance: "Resistencia",
  mobility: "Movilidad",
  rehabilitation: "Rehabilitación",
  wellness: "Bienestar general",
  performance: "Rendimiento",
  maintenance: "Mantenimiento",
  other: "Otro",
};

export const LEVEL_LABELS: Record<string, string> = {
  beginner: "Básico",
  intermediate: "Intermedio",
  advanced: "Avanzado",
};

const GENDER_LABELS: Record<string, string> = {
  male: "Masculino", female: "Femenino", other: "Otro",
};

interface Props {
  filters: MemberAdvancedFilters;
  onChange: (f: MemberAdvancedFilters) => void;
  onClear: () => void;
  branches: Branch[];
  coaches: Coach[];
  membershipTypes: string[];
}

export function AdvancedFilterPanel({ filters, onChange, onClear, branches, coaches, membershipTypes }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const activeCount = Object.values(filters).filter(Boolean).length;

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const set = (key: keyof MemberAdvancedFilters, value: string) =>
    onChange({ ...filters, [key]: value });

  const select = (key: keyof MemberAdvancedFilters, value: React.ReactNode) => (
    <select
      value={filters[key]}
      onChange={(e) => set(key, e.target.value)}
      className="h-8 w-full rounded-lg border border-[#303033] bg-[#1C1C1F] px-2.5 text-[12px] text-[#F0F0F5] focus:outline-none focus:border-[#9745F5]/50 transition-colors"
    >
      {value}
    </select>
  );

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex h-9 items-center gap-1.5 rounded-xl border px-3 text-[12px] font-medium transition-colors",
          open || activeCount > 0
            ? "border-[#9745F5]/50 bg-[#9745F5]/10 text-[#9745F5]"
            : "border-[#303033] bg-[#161618] text-[#8888AA] hover:text-white hover:border-[#555570]"
        )}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        Filtros
        {activeCount > 0 && (
          <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9745F5] px-1 text-[10px] font-bold text-white">
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-30 mt-1.5 w-72 rounded-2xl border border-[#28282C] bg-[#161618] p-4 shadow-2xl">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Filtros avanzados</p>
            {activeCount > 0 && (
              <button onClick={() => { onClear(); }} className="text-[11px] text-[#9745F5] hover:underline">
                Limpiar todos
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            {/* Objetivo */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-medium text-[#555570] uppercase tracking-wide">Objetivo</label>
              {select("fitnessGoal",
                <>
                  <option value="">Todos</option>
                  {Object.entries(GOAL_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </>
              )}
            </div>

            {/* Nivel */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-medium text-[#555570] uppercase tracking-wide">Nivel</label>
              {select("level",
                <>
                  <option value="">Todos</option>
                  <option value="beginner">Básico</option>
                  <option value="intermediate">Intermedio</option>
                  <option value="advanced">Avanzado</option>
                </>
              )}
            </div>

            {/* Plan */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-medium text-[#555570] uppercase tracking-wide">Plan</label>
              {select("membershipType",
                <>
                  <option value="">Todos</option>
                  {membershipTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                </>
              )}
            </div>

            {/* Género */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-medium text-[#555570] uppercase tracking-wide">Género</label>
              {select("gender",
                <>
                  <option value="">Todos</option>
                  {Object.entries(GENDER_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </>
              )}
            </div>

            {/* Sede */}
            {branches.length > 1 && (
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-medium text-[#555570] uppercase tracking-wide">Sede</label>
                {select("branchId",
                  <>
                    <option value="">Todas</option>
                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </>
                )}
              </div>
            )}

            {/* Entrenador */}
            {coaches.length > 0 && (
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-medium text-[#555570] uppercase tracking-wide">Entrenador</label>
                {select("coachId",
                  <>
                    <option value="">Todos</option>
                    {coaches.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </>
                )}
              </div>
            )}

            {/* Rutina */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-medium text-[#555570] uppercase tracking-wide">Rutina asignada</label>
              {select("routineStatus",
                <>
                  <option value="">Indiferente</option>
                  <option value="with">Con rutina</option>
                  <option value="without">Sin rutina</option>
                </>
              )}
            </div>
          </div>

          <button
            onClick={() => setOpen(false)}
            className="mt-4 w-full rounded-xl border border-[#303033] py-2 text-[12px] font-medium text-[#8888AA] hover:text-white hover:border-[#555570] transition-colors"
          >
            Cerrar
          </button>
        </div>
      )}
    </div>
  );
}

// ── Filter chips ─────────────────────────────────────────────────────────────

interface ChipsProps {
  filters: MemberAdvancedFilters;
  onRemove: (key: keyof MemberAdvancedFilters) => void;
  branches: Branch[];
  coaches: Coach[];
}

export function ActiveFilterChips({ filters, onRemove, branches, coaches }: ChipsProps) {
  const chips: { key: keyof MemberAdvancedFilters; label: string }[] = [];

  if (filters.fitnessGoal) chips.push({ key: "fitnessGoal", label: `Objetivo: ${GOAL_LABELS[filters.fitnessGoal] ?? filters.fitnessGoal}` });
  if (filters.level) chips.push({ key: "level", label: `Nivel: ${LEVEL_LABELS[filters.level] ?? filters.level}` });
  if (filters.membershipType) chips.push({ key: "membershipType", label: `Plan: ${filters.membershipType}` });
  if (filters.gender) chips.push({ key: "gender", label: filters.gender === "male" ? "Masculino" : filters.gender === "female" ? "Femenino" : "Otro género" });
  if (filters.branchId) {
    const b = branches.find((br) => br.id === filters.branchId);
    chips.push({ key: "branchId", label: `Sede: ${b?.name ?? filters.branchId}` });
  }
  if (filters.coachId) {
    const c = coaches.find((co) => co.id === filters.coachId);
    chips.push({ key: "coachId", label: `Entrenador: ${c?.name ?? filters.coachId}` });
  }
  if (filters.routineStatus) chips.push({ key: "routineStatus", label: filters.routineStatus === "with" ? "Con rutina" : "Sin rutina" });

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {chips.map((chip) => (
        <span
          key={chip.key}
          className="flex items-center gap-1 rounded-full border border-[#9745F5]/30 bg-[#9745F5]/10 px-2.5 py-0.5 text-[11px] text-[#9745F5]"
        >
          {chip.label}
          <button onClick={() => onRemove(chip.key)} className="ml-0.5 hover:text-white transition-colors">
            <X className="h-2.5 w-2.5" />
          </button>
        </span>
      ))}
    </div>
  );
}
