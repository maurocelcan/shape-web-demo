"use client";

import { useRouter } from "next/navigation";
import { Drawer, DrawerSection, DrawerField, DrawerKpi } from "@/components/ui/drawer";
import { DotBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Edit, Trash2, Users, ExternalLink } from "lucide-react";
import { useBranchesStore } from "@/stores/branches-store";
import { useMembersStore } from "@/stores/members-store";
import type { Coach } from "@/types";

interface Props {
  coach: Coach | null;
  open: boolean;
  onClose: () => void;
  onEdit: (coach: Coach) => void;
  onDelete: (coach: Coach) => void;
}

export function CoachPreviewDrawer({ coach, open, onClose, onEdit, onDelete }: Props) {
  const router = useRouter();
  const branches = useBranchesStore((s) => s.branches);
  const members = useMembersStore((s) => s.members);

  if (!coach) return null;

  const branchName = branches.find((b) => b.id === coach.branchId)?.name ?? "—";
  const assignedMembers = members.filter((m) => m.coachId === coach.id);

  const kpis = [
    { label: "Alumnos", value: coach.membersCount, color: "text-[#9745F5]" },
    { label: "Sede", value: branchName },
    { label: "Experiencia", value: coach.experience ? `${coach.experience} años` : "—" },
    { label: "Estado", value: <DotBadge status={coach.status} /> },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={coach.name}
      subtitle={coach.specialty}
      actions={
        <div className="flex flex-col gap-2">
          <Button variant="secondary" className="w-full" onClick={() => { onClose(); router.push(`/coaches/${coach.id}`); }}>
            <ExternalLink className="h-3.5 w-3.5" />
            Ver entrenador completo
          </Button>
          <Button variant="primary" className="w-full" onClick={() => onEdit(coach)}>
            <Edit className="h-3.5 w-3.5" />
            Editar entrenador
          </Button>
          <Button variant="danger" size="sm" className="w-full" onClick={() => onDelete(coach)}>
            <Trash2 className="h-3.5 w-3.5" />
            Eliminar
          </Button>
        </div>
      }
    >
      <div className="mb-5 flex items-center gap-4">
        <Avatar name={coach.name} size="lg" />
        <div>
          <p className="font-semibold text-white">{coach.name}</p>
          <p className="text-[12px] text-[#44C8F5]">{coach.specialty}</p>
          <p className="text-[11px] text-[#555570] mt-0.5">{coach.email}</p>
        </div>
      </div>

      <DrawerKpi items={kpis} />

      <DrawerSection title="Perfil profesional">
        <DrawerField label="Especialidad" value={coach.specialty} />
        <DrawerField label="Teléfono" value={coach.phone} />
        <DrawerField label="Sede" value={branchName} />
        <DrawerField label="Fecha de ingreso" value={coach.joinedAt} />
        {coach.experience !== undefined && (
          <DrawerField label="Experiencia" value={`${coach.experience} años`} />
        )}
        {coach.certifications && coach.certifications.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-1">
            {coach.certifications.map((cert) => (
              <span key={cert} className="rounded-full bg-[#28282C] px-2.5 py-1 text-[11px] text-[#8888AA]">
                {cert}
              </span>
            ))}
          </div>
        )}
      </DrawerSection>

      {coach.bio && (
        <DrawerSection title="Bio">
          <p className="text-[12px] text-[#8888AA] leading-relaxed">{coach.bio}</p>
        </DrawerSection>
      )}

      <DrawerSection title={`Alumnos asignados (${assignedMembers.length})`}>
        {assignedMembers.length === 0 ? (
          <p className="text-[12px] text-[#555570]">Sin alumnos asignados</p>
        ) : (
          assignedMembers.slice(0, 5).map((m) => (
            <div key={m.id} className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-3 py-2.5">
              <Users className="h-3.5 w-3.5 text-[#555570] shrink-0" />
              <div>
                <p className="text-[12px] font-semibold text-white">{m.name}</p>
                <p className="text-[10px] text-[#555570]">{m.membershipType}</p>
              </div>
            </div>
          ))
        )}
        {assignedMembers.length > 5 && (
          <p className="text-[11px] text-[#555570]">+{assignedMembers.length - 5} más</p>
        )}
      </DrawerSection>
    </Drawer>
  );
}
