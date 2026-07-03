"use client";

import { useState } from "react";
import { useMembersStore } from "@/stores/members-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useRoutineAssignmentsStore } from "@/stores/routine-assignments-store";
import { useRoutinesStore } from "@/stores/routines-store";
import { useToastStore } from "@/stores/toast-store";
import { Modal } from "@/components/ui/modal";
import { FormField, Input, Select } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Routine } from "@/types";

interface Props {
  routine: Routine | null;
  open: boolean;
  onClose: () => void;
}

export function AssignRoutineModal({ routine, open, onClose }: Props) {
  const members = useMembersStore((s) => s.members);
  const { updateMember } = useMembersStore();
  const coaches = useCoachesStore((s) => s.coaches);
  const { addAssignment, getActiveByMember } = useRoutineAssignmentsStore();
  const { updateRoutine } = useRoutinesStore();
  const show = useToastStore((s) => s.show);

  const [search, setSearch] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [coachId, setCoachId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");
  const [conflictMode, setConflictMode] = useState<"replace" | "schedule" | "both" | null>(null);

  const selectedMember = members.find((m) => m.id === selectedMemberId);
  const activeAssignment = selectedMemberId ? getActiveByMember(selectedMemberId) : undefined;
  const hasActiveRoutine = !!activeAssignment;

  const filteredMembers = members.filter((m) => {
    if (m.status !== "active") return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
  });

  const handleClose = () => {
    setSearch(""); setSelectedMemberId(""); setCoachId("");
    setStartDate(""); setEndDate(""); setNotes(""); setConflictMode(null);
    onClose();
  };

  const handleAssign = () => {
    if (!routine || !selectedMemberId) return;

    addAssignment({
      routineId: routine.id,
      memberId: selectedMemberId,
      assignedByCoachId: coachId || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      status: startDate && startDate > new Date().toISOString().split("T")[0] ? "scheduled" : "active",
      notes: notes || undefined,
    });

    updateMember(selectedMemberId, { routineId: routine.id });
    updateRoutine(routine.id, { memberId: selectedMemberId });

    show(`Rutina "${routine.name}" asignada a ${selectedMember?.name ?? "socio"}`, "success");
    handleClose();
  };

  const canAssign = !!selectedMemberId && (!hasActiveRoutine || conflictMode !== null);

  if (!routine) return null;

  return (
    <Modal open={open} onClose={handleClose} title="ASIGNAR RUTINA" description={routine.name} size="md">
      <div className="flex flex-col gap-4">
        {/* Routine info */}
        <div className="rounded-xl bg-[#1C1C1F] px-4 py-3 flex items-center gap-3">
          <div className="flex-1">
            <p className="text-[12px] font-semibold text-white">{routine.name}</p>
            <p className="text-[10px] text-[#555570]">
              {routine.days.length} días · {routine.weeksDuration} semanas
            </p>
          </div>
          <Badge variant={routine.status === "active" ? "success" : "warning"}>
            {routine.status === "active" ? "Activa" : "Borrador"}
          </Badge>
        </div>

        {/* Member search */}
        <FormField label="Socio" required>
          <div className="relative mb-1.5">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#3D3D40]" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setSelectedMemberId(""); setConflictMode(null); }}
              placeholder="Buscar socio..."
              className="h-9 w-full rounded-xl border border-[#303033] bg-[#1C1C1F] pl-9 pr-3 text-[12px] text-white placeholder:text-[#3D3D40] focus:outline-none focus:border-[#9745F5]/50"
            />
          </div>
          {search && !selectedMemberId && (
            <div className="max-h-40 overflow-y-auto rounded-xl border border-[#303033] bg-[#1C1C1F]">
              {filteredMembers.length === 0 ? (
                <p className="py-3 text-center text-[11px] text-[#555570]">Sin resultados</p>
              ) : filteredMembers.slice(0, 8).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => { setSelectedMemberId(m.id); setSearch(m.name); setConflictMode(null); }}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left hover:bg-[#1C1C1F] transition-colors border-b border-[#202022] last:border-0"
                >
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#9745F5]/20 text-[9px] font-bold text-[#9745F5]">
                    {m.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-white truncate">{m.name}</p>
                    <p className="text-[10px] text-[#555570] truncate">{m.email}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
          {selectedMember && (
            <div className="flex items-center gap-2 rounded-xl border border-[#9745F5]/30 bg-[#9745F5]/5 px-4 py-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#9745F5]/20 text-[10px] font-bold text-[#9745F5]">
                {selectedMember.name.charAt(0)}
              </div>
              <div>
                <p className="text-[12px] font-semibold text-white">{selectedMember.name}</p>
                <p className="text-[10px] text-[#555570]">{selectedMember.membershipType}</p>
              </div>
            </div>
          )}
        </FormField>

        {/* Conflict warning */}
        {hasActiveRoutine && selectedMemberId && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 flex flex-col gap-2">
            <p className="text-[11px] text-amber-400">
              Este socio ya tiene una rutina activa. ¿Qué querés hacer?
            </p>
            <div className="flex gap-2">
              {[
                { v: "replace",  l: "Reemplazar activa" },
                { v: "schedule", l: "Programar para después" },
                { v: "both",     l: "Asignar igual" },
              ].map(({ v, l }) => (
                <button key={v} type="button"
                  onClick={() => setConflictMode(v as "replace" | "schedule" | "both")}
                  className={cn(
                    "flex-1 rounded-lg border py-1.5 text-[10px] font-semibold transition-all",
                    conflictMode === v
                      ? "border-amber-500 bg-amber-500/20 text-amber-300"
                      : "border-[#303033] text-[#555570] hover:border-[#3D3D40]"
                  )}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Entrenador asignador">
            <Select value={coachId} onChange={(e) => setCoachId(e.target.value)}>
              <option value="">Sin asignar</option>
              {coaches.filter((c) => c.status === "active").map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </FormField>
          <div />
          <FormField label="Fecha inicio (opcional)">
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </FormField>
          <FormField label="Fecha fin (opcional)">
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </FormField>
        </div>
        <FormField label="Notas (opcional)">
          <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Instrucciones para esta asignación..." />
        </FormField>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={handleClose}>Cancelar</Button>
          <Button variant="secondary" onClick={handleAssign} disabled={!canAssign}>
            Confirmar asignación
          </Button>
        </div>
      </div>
    </Modal>
  );
}
