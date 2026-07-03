"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Drawer, DrawerSection, DrawerField, DrawerKpi } from "@/components/ui/drawer";
import { DotBadge, Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Copy, Users, ChevronDown, ChevronRight, ExternalLink } from "lucide-react";
import { useCoachesStore } from "@/stores/coaches-store";
import { useRoutinesStore } from "@/stores/routines-store";
import { useToastStore } from "@/stores/toast-store";
import type { Routine, RoutineDay } from "@/types";
import { cn } from "@/lib/utils";

const OBJECTIVE_LABELS: Record<string, string> = {
  strength: "Fuerza",
  hypertrophy: "Hipertrofia",
  cardio: "Cardio",
  mobility: "Movilidad",
  endurance: "Resistencia",
  general: "General",
};

const LEVEL_LABELS: Record<string, string> = {
  beginner: "Inicial",
  intermediate: "Intermedio",
  advanced: "Avanzado",
};

const STATUS_VARIANT: Record<string, "success" | "warning" | "muted"> = {
  active: "success",
  draft: "warning",
  archived: "muted",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Activa",
  draft: "Borrador",
  archived: "Archivada",
};

function DayAccordion({ day }: { day: RoutineDay }) {
  const [open, setOpen] = useState(false);
  const totalSets = day.exercises.reduce((acc, e) => acc + e.sets, 0);

  return (
    <div className="rounded-xl bg-[#1C1C1F] overflow-hidden">
      <button
        className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-[#1A1A1D] transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="flex items-center gap-2.5">
          {open ? <ChevronDown className="h-3.5 w-3.5 text-[#555570]" /> : <ChevronRight className="h-3.5 w-3.5 text-[#555570]" />}
          <p className="text-[12px] font-semibold text-white">{day.name}</p>
        </div>
        <span className="text-[11px] text-[#555570]">{day.exercises.length} ejercicios · {totalSets} series</span>
      </button>
      {open && (
        <div className="border-t border-[#202022] px-4 pb-3">
          {day.exercises.map((ex, i) => (
            <div key={ex.id} className={cn("flex items-start gap-3 py-2.5", i > 0 && "border-t border-[#202022]")}>
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#9745F5]/15 text-[10px] font-bold text-[#9745F5]">
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-semibold text-white truncate">{ex.name}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-[10px] text-[#555570]">{ex.sets} series × {ex.reps}</span>
                  <span className="text-[10px] text-[#555570]">Desc: {ex.rest}s</span>
                  {ex.weight && <span className="text-[10px] text-[#44C8F5]">{ex.weight}</span>}
                </div>
                {ex.notes && <p className="text-[10px] text-[#3D3D40] mt-0.5 italic">{ex.notes}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface Props {
  routine: Routine | null;
  open: boolean;
  onClose: () => void;
  onEdit: (routine: Routine) => void;
  onDelete: (routine: Routine) => void;
  onAssign: (routine: Routine) => void;
}

export function RoutinePreviewDrawer({ routine, open, onClose, onEdit, onDelete, onAssign }: Props) {
  const router = useRouter();
  const coaches = useCoachesStore((s) => s.coaches);
  const { duplicateRoutine } = useRoutinesStore();
  const show = useToastStore((s) => s.show);

  if (!routine) return null;

  const coachName = coaches.find((c) => c.id === routine.coachId)?.name ?? "—";
  const totalExercises = routine.days.reduce((acc, d) => acc + d.exercises.length, 0);

  const kpis = [
    { label: "Días", value: routine.days.length, color: "text-[#44C8F5]" },
    { label: "Ejercicios", value: totalExercises, color: "text-[#9745F5]" },
    { label: "Duración", value: `${routine.weeksDuration} sem` },
    { label: "Nivel", value: LEVEL_LABELS[routine.level] ?? routine.level },
  ];

  const handleDuplicate = () => {
    duplicateRoutine(routine.id);
    show("Rutina duplicada correctamente");
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={routine.name}
      subtitle={`${OBJECTIVE_LABELS[routine.objective] ?? routine.objective} · ${coachName}`}
      width="lg"
      actions={
        <div className="flex flex-col gap-2">
          <Button variant="secondary" className="w-full" onClick={() => { onClose(); router.push(`/routines/${routine.id}`); }}>
            <ExternalLink className="h-3.5 w-3.5" />
            Ver rutina completa
          </Button>
          <Button variant="primary" className="w-full" onClick={() => onAssign(routine)}>
            <Users className="h-3.5 w-3.5" />
            Asignar a socio
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={() => onEdit(routine)}>
              <Edit className="h-3.5 w-3.5" />
              Editar
            </Button>
            <Button variant="outline" size="sm" className="flex-1" onClick={handleDuplicate}>
              <Copy className="h-3.5 w-3.5" />
              Duplicar
            </Button>
          </div>
          <Button variant="danger" size="sm" className="w-full" onClick={() => onDelete(routine)}>
            <Trash2 className="h-3.5 w-3.5" />
            Eliminar
          </Button>
        </div>
      }
    >
      {/* Header info */}
      <div className="mb-5 flex items-center justify-between rounded-2xl bg-[#1C1C1F] px-4 py-4">
        <div>
          <p className="text-[11px] text-[#555570]">Objetivo</p>
          <p className="text-[13px] font-semibold text-white">{OBJECTIVE_LABELS[routine.objective] ?? routine.objective}</p>
        </div>
        <Badge variant={STATUS_VARIANT[routine.status] ?? "default"}>
          {STATUS_LABELS[routine.status] ?? routine.status}
        </Badge>
      </div>

      <DrawerKpi items={kpis} />

      <DrawerSection title="Información">
        <DrawerField label="Nombre" value={routine.name} />
        <DrawerField label="Entrenador" value={coachName} />
        <DrawerField label="Duración" value={`${routine.weeksDuration} semanas`} />
        <DrawerField label="Días por semana" value={routine.daysPerWeek} />
        {routine.memberId && <DrawerField label="Asignada a" value={`Socio ${routine.memberId}`} />}
        <DrawerField label="Última actualización" value={routine.updatedAt} />
      </DrawerSection>

      {routine.description && (
        <DrawerSection title="Descripción">
          <p className="text-[12px] text-[#8888AA] leading-relaxed">{routine.description}</p>
        </DrawerSection>
      )}

      <DrawerSection title={`Días de entrenamiento (${routine.days.length})`}>
        {routine.days.length === 0 ? (
          <p className="text-[12px] text-[#555570]">Sin días configurados</p>
        ) : (
          <div className="flex flex-col gap-2">
            {routine.days
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((day) => (
                <DayAccordion key={day.id} day={day} />
              ))}
          </div>
        )}
      </DrawerSection>
    </Drawer>
  );
}
