"use client";

import { useRouter } from "next/navigation";
import { Drawer, DrawerSection, DrawerField, DrawerKpi } from "@/components/ui/drawer";
import { DotBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Copy, Clock, Users, ExternalLink } from "lucide-react";
import { useCoachesStore } from "@/stores/coaches-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useClassesStore } from "@/stores/classes-store";
import { useRoomsStore } from "@/stores/rooms-store";
import { useToastStore } from "@/stores/toast-store";
import type { GymClass } from "@/types";

const CLASS_TYPE_LABELS: Record<string, string> = {
  functional: "Funcional",
  spinning: "Spinning",
  musculacion: "Musculación",
  yoga: "Yoga",
  pilates: "Pilates",
  boxeo: "Boxeo",
  hiit: "HIIT",
  crossfit: "CrossFit",
  otro: "Otro",
};

const LEVEL_LABELS: Record<string, string> = {
  beginner: "Inicial",
  intermediate: "Intermedio",
  advanced: "Avanzado",
};

interface Props {
  gymClass: GymClass | null;
  open: boolean;
  onClose: () => void;
  onEdit: (c: GymClass) => void;
  onDelete: (c: GymClass) => void;
}

export function ClassPreviewDrawer({ gymClass, open, onClose, onEdit, onDelete }: Props) {
  const router = useRouter();
  const coaches = useCoachesStore((s) => s.coaches);
  const branches = useBranchesStore((s) => s.branches);
  const rooms = useRoomsStore((s) => s.rooms);
  const { updateClass } = useClassesStore();
  const show = useToastStore((s) => s.show);

  if (!gymClass) return null;

  const coachName = coaches.find((c) => c.id === gymClass.coachId)?.name ?? "Sin instructor";
  const branchName = branches.find((b) => b.id === gymClass.branchId)?.name ?? "Sin sede";
  const roomName = rooms.find((r) => r.id === gymClass.salonId)?.name ?? "Sin salón";
  const pct = Math.round((gymClass.enrolled / gymClass.capacity) * 100);
  const hasSchedule = !!gymClass.scheduledAt && gymClass.status !== "draft";
  const scheduledDate = hasSchedule ? new Date(gymClass.scheduledAt) : null;

  const kpis = [
    { label: "Cupos", value: `${gymClass.enrolled}/${gymClass.capacity}`, color: pct >= 90 ? "text-red-400" : "text-[#44C8F5]" },
    { label: "Duración", value: `${gymClass.durationMinutes} min` },
    { label: "Ocupación", value: `${pct}%`, color: pct >= 90 ? "text-red-400" : "text-green-400" },
    { label: "Estado", value: <DotBadge status={gymClass.status} /> },
  ];

  const handleCancel = () => {
    updateClass(gymClass.id, { status: "cancelled" });
    show("Clase cancelada");
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={gymClass.name}
      subtitle={coachName}
      actions={
        <div className="flex flex-col gap-2">
          <Button variant="secondary" className="w-full" onClick={() => { onClose(); router.push(`/classes/${gymClass.id}`); }}>
            <ExternalLink className="h-3.5 w-3.5" />
            Ver clase completa
          </Button>
          <Button variant="primary" className="w-full" onClick={() => onEdit(gymClass)}>
            <Edit className="h-3.5 w-3.5" />
            Editar clase
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1">
              <Copy className="h-3.5 w-3.5" />
              Duplicar
            </Button>
            <Button variant="danger" size="sm" className="flex-1" onClick={() => onDelete(gymClass)}>
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar
            </Button>
          </div>
          {gymClass.status === "scheduled" && (
            <Button variant="ghost" size="sm" className="w-full text-red-400" onClick={handleCancel}>
              Cancelar clase
            </Button>
          )}
        </div>
      }
    >
      <div className="mb-5 flex items-center justify-between rounded-2xl bg-[#1C1C1F] px-4 py-4">
        <div>
          <p className="text-[12px] text-[#555570]">Fecha y hora</p>
          {scheduledDate ? (
            <>
              <p className="text-[13px] font-semibold text-white">
                {scheduledDate.toLocaleDateString("es-AR", { day: "2-digit", month: "long", year: "numeric" })}
              </p>
              <p className="text-[11px] text-[#44C8F5]">
                {scheduledDate.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </>
          ) : (
            <>
              <p className="text-[13px] font-semibold text-white">Sin programar</p>
              <p className="text-[11px] text-[#B985FF]">Clase general / borrador</p>
            </>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-[12px] text-[#8888AA]">
          <Clock className="h-3.5 w-3.5" />
          {gymClass.durationMinutes} min
        </div>
      </div>

      <DrawerKpi items={kpis} />

      <DrawerSection title="Información de la clase">
        <DrawerField label="Nombre" value={gymClass.name} />
        {gymClass.type && <DrawerField label="Tipo" value={CLASS_TYPE_LABELS[gymClass.type] ?? gymClass.type} />}
        {gymClass.level && <DrawerField label="Nivel" value={LEVEL_LABELS[gymClass.level] ?? gymClass.level} />}
        <DrawerField label="Instructor" value={coachName} />
        <DrawerField label="Sede" value={branchName} />
        <DrawerField label="Salón" value={roomName} />
        {gymClass.waitlist !== undefined && (
          <DrawerField label="Lista de espera" value={gymClass.waitlist ? "Habilitada" : "Deshabilitada"} />
        )}
        {gymClass.requiresBooking !== undefined && (
          <DrawerField label="Requiere reserva" value={gymClass.requiresBooking ? "Sí" : "No"} />
        )}
      </DrawerSection>

      {gymClass.description && (
        <DrawerSection title="Descripción">
          <p className="text-[12px] text-[#8888AA] leading-relaxed">{gymClass.description}</p>
        </DrawerSection>
      )}

      <DrawerSection title="Capacidad">
        <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3">
          <Users className="h-4 w-4 text-[#9745F5] shrink-0" />
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[12px] text-[#8888AA]">Ocupación</span>
              <span className="text-[12px] font-semibold text-white">{gymClass.enrolled}/{gymClass.capacity}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#28282C]">
              <div
                className={`h-1.5 rounded-full transition-all ${pct >= 90 ? "bg-red-400" : pct >= 70 ? "bg-yellow-400" : "bg-[#44C8F5]"}`}
                style={{ width: `${Math.min(pct, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </DrawerSection>
    </Drawer>
  );
}
