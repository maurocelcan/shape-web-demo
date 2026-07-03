"use client";

import { useRouter } from "next/navigation";
import { Drawer, DrawerSection, DrawerField, DrawerKpi } from "@/components/ui/drawer";
import { DotBadge, Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Edit, Trash2, Dumbbell, CreditCard, ExternalLink } from "lucide-react";
import { useBranchesStore } from "@/stores/branches-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useRoutinesStore } from "@/stores/routines-store";
import type { Member } from "@/types";

const GOAL_LABELS: Record<string, string> = {
  maintenance: "Mantenimiento",
  muscle_gain: "Ganar músculo",
  weight_loss: "Perder peso",
  performance: "Rendimiento",
  other: "Otro",
};

const PLAN_VARIANT: Record<string, "secondary" | "primary" | "default"> = {
  VIP: "secondary",
  Premium: "primary",
  Standard: "default",
};

interface Props {
  member: Member | null;
  open: boolean;
  onClose: () => void;
  onEdit: (member: Member) => void;
  onDelete: (member: Member) => void;
  onAssignRoutine?: (member: Member) => void;
}

export function MemberPreviewDrawer({ member, open, onClose, onEdit, onDelete, onAssignRoutine }: Props) {
  const router = useRouter();
  const branches = useBranchesStore((s) => s.branches);
  const coaches = useCoachesStore((s) => s.coaches);
  const routines = useRoutinesStore((s) => s.routines);

  if (!member) return null;

  const branchName = branches.find((b) => b.id === member.branchId)?.name ?? "—";
  const coachName = coaches.find((c) => c.id === member.coachId)?.name ?? "Sin asignar";
  const routine = routines.find((r) => r.id === member.routineId);

  const kpis = [
    { label: "Plan", value: member.membershipType, color: "text-[#9745F5]" },
    { label: "Sede", value: branchName },
    { label: "Coach", value: coachName },
    { label: "Estado", value: <DotBadge status={member.status} /> },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={member.name}
      subtitle={member.email}
      actions={
        <div className="flex flex-col gap-2">
          <Button variant="secondary" className="w-full" onClick={() => { onClose(); router.push(`/members/${member.id}`); }}>
            <ExternalLink className="h-3.5 w-3.5" />
            Ver socio completo
          </Button>
          <Button variant="primary" className="w-full" onClick={() => onEdit(member)}>
            <Edit className="h-3.5 w-3.5" />
            Editar socio
          </Button>
          <div className="flex gap-2">
            {onAssignRoutine && (
              <Button variant="outline" size="sm" className="flex-1" onClick={() => onAssignRoutine(member)}>
                <Dumbbell className="h-3.5 w-3.5" />
                {routine ? "Cambiar rutina" : "Asignar rutina"}
              </Button>
            )}
            <Button variant="danger" size="sm" className="flex-1" onClick={() => onDelete(member)}>
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar
            </Button>
          </div>
        </div>
      }
    >
      <div className="mb-5 flex items-center gap-4">
        <Avatar name={member.name} size="lg" />
        <div>
          <p className="font-semibold text-white">{member.name}</p>
          <p className="text-[12px] text-[#555570]">{member.email}</p>
          <div className="mt-1.5 flex gap-1.5">
            <Badge variant={PLAN_VARIANT[member.membershipType] ?? "default"}>{member.membershipType}</Badge>
            <DotBadge status={member.status} />
          </div>
        </div>
      </div>

      <DrawerKpi items={kpis} />

      <DrawerSection title="Datos personales">
        <DrawerField label="Teléfono" value={member.phone} />
        {member.birthDate && <DrawerField label="Fecha de nacimiento" value={member.birthDate} />}
        {member.gender && <DrawerField label="Género" value={member.gender} />}
        <DrawerField label="Fecha de ingreso" value={member.joinedAt} />
        <DrawerField label="Última visita" value={member.lastVisit ?? "—"} />
      </DrawerSection>

      <DrawerSection title="Fitness">
        {member.fitnessGoal && (
          <DrawerField label="Objetivo" value={GOAL_LABELS[member.fitnessGoal] ?? member.fitnessGoal} />
        )}
        {routine ? (
          <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3">
            <Dumbbell className="h-4 w-4 text-[#9745F5] shrink-0" />
            <div>
              <p className="text-[12px] font-semibold text-white">{routine.name}</p>
              <p className="text-[11px] text-[#555570]">{routine.days.length} días · {routine.weeksDuration} semanas</p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-[#1C1C1F] px-4 py-3 text-[12px] text-[#555570]">
            Sin rutina asignada
          </div>
        )}
      </DrawerSection>

      <DrawerSection title="Pagos">
        <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3">
          <CreditCard className="h-4 w-4 text-[#44C8F5] shrink-0" />
          <p className="text-[12px] text-[#8888AA]">Ver historial en módulo de pagos</p>
        </div>
      </DrawerSection>
    </Drawer>
  );
}
