"use client";

import { useState } from "react";
import { Search, X, CheckCircle2, AlertTriangle, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { useRoutinesStore } from "@/stores/routines-store";
import { useMembersStore } from "@/stores/members-store";
import { useRoutineAssignmentsStore } from "@/stores/routine-assignments-store";
import { useAuthStore } from "@/stores/auth-store";
import { useToastStore } from "@/stores/toast-store";
import { cn } from "@/lib/utils";
import type { Member } from "@/types";

const OBJECTIVE_LABELS: Record<string, string> = {
  strength: "Fuerza", hypertrophy: "Hipertrofia", cardio: "Cardio",
  mobility: "Movilidad", endurance: "Resistencia", general: "General",
};

const LEVEL_LABELS: Record<string, string> = {
  beginner: "Básico", intermediate: "Intermedio", advanced: "Avanzado",
};

interface Props {
  open: boolean;
  onClose: () => void;
  targetMembers: Member[];
}

type BulkMode = "all" | "without_only";

export function BulkAssignRoutineModal({ open, onClose, targetMembers }: Props) {
  const routines = useRoutinesStore((s) => s.routines);
  const { bulkUpdateRoutine } = useMembersStore();
  const { addAssignment } = useRoutineAssignmentsStore();
  const user = useAuthStore((s) => s.user);
  const show = useToastStore((s) => s.show);

  const [routineSearch, setRoutineSearch] = useState("");
  const [filterObjective, setFilterObjective] = useState("");
  const [filterLevel, setFilterLevel] = useState("");
  const [selectedRoutineId, setSelectedRoutineId] = useState("");
  const [mode, setMode] = useState<BulkMode>("all");
  const [step, setStep] = useState<"select" | "confirm">("select");

  if (!open) return null;

  const activeRoutines = routines.filter((r) => r.status === "active");

  const filteredRoutines = activeRoutines.filter((r) => {
    if (routineSearch) {
      const q = routineSearch.toLowerCase();
      if (!r.name.toLowerCase().includes(q) && !(OBJECTIVE_LABELS[r.objective] ?? "").toLowerCase().includes(q)) return false;
    }
    if (filterObjective && r.objective !== filterObjective) return false;
    if (filterLevel && r.level !== filterLevel) return false;
    return true;
  });

  const selectedRoutine = routines.find((r) => r.id === selectedRoutineId);

  // Breakdown
  const withRoutine = targetMembers.filter((m) => !!m.routineId);
  const withoutRoutine = targetMembers.filter((m) => !m.routineId);
  const effectiveTargets = mode === "without_only" ? withoutRoutine : targetMembers;

  const handleClose = () => {
    setRoutineSearch(""); setFilterObjective(""); setFilterLevel("");
    setSelectedRoutineId(""); setMode("all"); setStep("select");
    onClose();
  };

  const handleConfirm = () => {
    if (!selectedRoutineId || effectiveTargets.length === 0) return;
    const memberIds = effectiveTargets.map((m) => m.id);
    bulkUpdateRoutine(memberIds, selectedRoutineId);
    memberIds.forEach((memberId) => {
      addAssignment({
        routineId: selectedRoutineId,
        memberId,
        status: "active",
        assignedByCoachId: user?.scope.type === "coach" ? user.scope.coachId : undefined,
      });
    });
    show(`Rutina asignada a ${effectiveTargets.length} socios`, "success");
    handleClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={handleClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg rounded-2xl border border-[#28282C] bg-[#161618] flex flex-col overflow-hidden"
        style={{ maxHeight: "88vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#28282C] px-5 py-4">
          <div>
            <p className="text-[13px] font-bold text-white">Asignar rutina a socios filtrados</p>
            <p className="text-[11px] text-[#555570]">
              {targetMembers.length} socios seleccionados · {withoutRoutine.length} sin rutina · {withRoutine.length} con rutina
            </p>
          </div>
          <button onClick={handleClose} className="text-[#555570] hover:text-white transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        {step === "select" && (
          <>
            {/* Search + filters */}
            <div className="border-b border-[#28282C] px-4 py-3 flex flex-col gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#3D3D40]" />
                <input
                  value={routineSearch}
                  onChange={(e) => setRoutineSearch(e.target.value)}
                  placeholder="Buscar rutina..."
                  className="h-9 w-full rounded-xl border border-[#303033] bg-[#1C1C1F] pl-9 pr-3 text-[12px] text-white placeholder:text-[#3D3D40] focus:outline-none focus:border-[#9745F5]/50"
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <select value={filterObjective} onChange={(e) => setFilterObjective(e.target.value)}
                  className="flex-1 h-8 rounded-lg border border-[#303033] bg-[#1C1C1F] px-2 text-[11px] text-[#8888AA] focus:outline-none">
                  <option value="">Objetivo</option>
                  {Object.entries(OBJECTIVE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)}
                  className="flex-1 h-8 rounded-lg border border-[#303033] bg-[#1C1C1F] px-2 text-[11px] text-[#8888AA] focus:outline-none">
                  <option value="">Nivel</option>
                  {Object.entries(LEVEL_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
            </div>

            {/* Routine list */}
            <div className="flex-1 overflow-y-auto">
              {filteredRoutines.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-[12px] text-[#555570]">Sin rutinas que coincidan.</p>
                </div>
              ) : filteredRoutines.map((r) => {
                const isSelected = selectedRoutineId === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => setSelectedRoutineId(isSelected ? "" : r.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-5 py-3.5 border-b border-[#202022] last:border-0 text-left transition-colors",
                      isSelected ? "bg-[#9745F5]/10" : "hover:bg-[#1C1C1F]"
                    )}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#9745F5]/10">
                      <span className="text-[10px] font-bold text-[#9745F5]">
                        {r.daysPerWeek}d
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-white truncate">{r.name}</p>
                      <p className="text-[11px] text-[#555570]">
                        {OBJECTIVE_LABELS[r.objective] ?? r.objective} · {LEVEL_LABELS[r.level] ?? r.level} · {r.weeksDuration}s
                      </p>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="h-4 w-4 text-[#9745F5] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Footer: continue to confirm */}
            {selectedRoutineId && (
              <div className="border-t border-[#28282C] px-4 py-4">
                <Button variant="primary" size="sm" className="w-full" onClick={() => setStep("confirm")}>
                  Continuar con "{selectedRoutine?.name}"
                </Button>
              </div>
            )}
          </>
        )}

        {step === "confirm" && selectedRoutine && (
          <div className="flex flex-col gap-5 p-5 overflow-y-auto">
            {/* Routine selected */}
            <div className="flex items-center gap-3 rounded-xl bg-[#1C1C1F] border border-[#9745F5]/20 p-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#9745F5]/10">
                <span className="text-[11px] font-bold text-[#9745F5]">{selectedRoutine.daysPerWeek}d</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-white truncate">{selectedRoutine.name}</p>
                <p className="text-[11px] text-[#555570]">
                  {OBJECTIVE_LABELS[selectedRoutine.objective] ?? selectedRoutine.objective} · {LEVEL_LABELS[selectedRoutine.level] ?? selectedRoutine.level}
                </p>
              </div>
              <button onClick={() => setStep("select")} className="text-[11px] text-[#9745F5] hover:underline shrink-0">
                Cambiar
              </button>
            </div>

            {/* Breakdown */}
            <div className="flex flex-col gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Socios afectados</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-[#1C1C1F] p-3 text-center">
                  <p className="text-2xl font-[var(--font-bebas)] text-white">{withoutRoutine.length}</p>
                  <p className="text-[10px] text-[#555570]">Sin rutina actual</p>
                </div>
                <div className="rounded-xl bg-[#1C1C1F] p-3 text-center">
                  <p className="text-2xl font-[var(--font-bebas)] text-yellow-400">{withRoutine.length}</p>
                  <p className="text-[10px] text-[#555570]">Ya tienen rutina</p>
                </div>
              </div>
            </div>

            {/* Warning if any have existing routine */}
            {withRoutine.length > 0 && (
              <div className="flex items-start gap-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 p-3.5">
                <AlertTriangle className="h-4 w-4 text-yellow-400 shrink-0 mt-0.5" />
                <p className="text-[12px] text-yellow-300">
                  {withRoutine.length} {withRoutine.length === 1 ? "socio ya tiene" : "socios ya tienen"} una rutina asignada.
                  Si elegís "Asignar a todos", se reemplazará su rutina actual.
                </p>
              </div>
            )}

            {/* Mode toggle */}
            {withRoutine.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">¿A quiénes asignar?</p>
                <div className="flex flex-col gap-1.5">
                  {(["all", "without_only"] as BulkMode[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMode(m)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border p-3 text-left transition-colors",
                        mode === m
                          ? "border-[#9745F5]/50 bg-[#9745F5]/10"
                          : "border-[#28282C] bg-[#1C1C1F] hover:border-[#555570]"
                      )}
                    >
                      <div className={cn(
                        "h-3.5 w-3.5 rounded-full border-2 shrink-0",
                        mode === m ? "border-[#9745F5] bg-[#9745F5]" : "border-[#3D3D40]"
                      )} />
                      <div>
                        <p className={cn("text-[12px] font-semibold", mode === m ? "text-white" : "text-[#8888AA]")}>
                          {m === "all" ? "Asignar a todos" : "Solo a quienes no tienen rutina"}
                        </p>
                        <p className="text-[11px] text-[#555570]">
                          {m === "all"
                            ? `${targetMembers.length} socios — reemplaza rutinas existentes`
                            : `${withoutRoutine.length} socios — mantiene las rutinas actuales`}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Member list preview */}
            {effectiveTargets.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">
                  {effectiveTargets.length} {effectiveTargets.length === 1 ? "socio" : "socios"} recibirán esta rutina
                </p>
                <div className="max-h-32 overflow-y-auto rounded-xl bg-[#1C1C1F] divide-y divide-[#28282C]/60">
                  {effectiveTargets.map((m) => (
                    <div key={m.id} className="flex items-center gap-2.5 px-3 py-2">
                      <Avatar name={m.name} size="sm" />
                      <p className="text-[12px] text-white flex-1 truncate">{m.name}</p>
                      {m.routineId && (
                        <span className="text-[10px] text-yellow-400 shrink-0">Reemplaza</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {effectiveTargets.length === 0 && (
              <div className="flex items-center gap-3 rounded-xl bg-[#1C1C1F] p-4">
                <Users className="h-4 w-4 text-[#555570]" />
                <p className="text-[12px] text-[#555570]">Todos los socios ya tienen una rutina asignada.</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => setStep("select")}>Atrás</Button>
              <Button
                variant="primary" size="sm" className="flex-1"
                onClick={handleConfirm}
                disabled={effectiveTargets.length === 0}
              >
                Confirmar asignación
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
