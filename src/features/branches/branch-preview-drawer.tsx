"use client";

import { useRouter } from "next/navigation";
import { Drawer, DrawerSection, DrawerField, DrawerKpi } from "@/components/ui/drawer";
import { DotBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Plus, Users, Dumbbell, Calendar, ExternalLink } from "lucide-react";
import { useChainsStore } from "@/stores/chains-store";
import type { Branch } from "@/types";

interface Props {
  branch: Branch | null;
  open: boolean;
  onClose: () => void;
  onEdit: (branch: Branch) => void;
  onDelete: (branch: Branch) => void;
}

export function BranchPreviewDrawer({ branch, open, onClose, onEdit, onDelete }: Props) {
  const router = useRouter();
  const chains = useChainsStore((s) => s.chains);
  if (!branch) return null;

  const chainName = chains.find((c) => c.id === branch.chainId)?.name ?? "—";
  const occupancy = Math.round((branch.membersCount / branch.capacity) * 100);

  const kpis = [
    { label: "Socios", value: branch.membersCount, color: "text-[#44C8F5]" },
    { label: "Entrenadores", value: branch.coachesCount },
    { label: "Capacidad", value: branch.capacity },
    { label: "Ocupación", value: `${occupancy}%`, color: occupancy > 80 ? "text-red-400" : "text-green-400" },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={branch.name}
      subtitle={chainName}
      actions={
        <div className="flex flex-col gap-2">
          <Button variant="secondary" className="w-full" onClick={() => { onClose(); router.push(`/branches/${branch.id}`); }}>
            <ExternalLink className="h-3.5 w-3.5" />
            Ver sede completa
          </Button>
          <Button variant="primary" className="w-full" onClick={() => onEdit(branch)}>
            <Edit className="h-3.5 w-3.5" />
            Editar sede
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1">
              <Plus className="h-3.5 w-3.5" />
              Nueva clase
            </Button>
            <Button variant="danger" size="sm" className="flex-1" onClick={() => onDelete(branch)}>
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar
            </Button>
          </div>
        </div>
      }
    >
      {/* Status bar */}
      <div className="mb-5 flex items-center justify-between rounded-2xl bg-[#1C1C1F] px-4 py-3">
        <span className="text-[12px] text-[#555570]">Estado</span>
        <DotBadge status={branch.status} />
      </div>

      <DrawerKpi items={kpis} />

      <DrawerSection title="Información general">
        <DrawerField label="Nombre" value={branch.name} />
        <DrawerField label="Cadena" value={chainName} />
        <DrawerField label="Dirección" value={branch.address} />
        <DrawerField label="Ciudad" value={branch.city} />
        <DrawerField label="Teléfono" value={branch.phone} />
        {branch.email && <DrawerField label="Email" value={branch.email} />}
        <DrawerField label="Fecha de creación" value={branch.createdAt} />
      </DrawerSection>

      {branch.openingHours && (
        <DrawerSection title="Operación">
          <DrawerField label="Horario" value={branch.openingHours} />
          {branch.activeDays && (
            <DrawerField
              label="Días activos"
              value={branch.activeDays.join(", ")}
            />
          )}
          {branch.services && branch.services.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1">
              {branch.services.map((s) => (
                <span key={s} className="rounded-full bg-[#28282C] px-2.5 py-1 text-[11px] text-[#8888AA]">
                  {s}
                </span>
              ))}
            </div>
          )}
        </DrawerSection>
      )}

      {branch.salons && branch.salons.length > 0 && (
        <DrawerSection title={`Salones (${branch.salons.length})`}>
          {branch.salons.map((salon) => (
            <div key={salon.id} className="flex items-center justify-between rounded-xl bg-[#1C1C1F] px-4 py-3">
              <div>
                <p className="text-[12px] font-semibold text-white">{salon.name}</p>
                <p className="text-[11px] text-[#555570] capitalize">{salon.type}</p>
              </div>
              <span className="text-[11px] text-[#44C8F5]">{salon.capacity} cupos</span>
            </div>
          ))}
        </DrawerSection>
      )}

      <DrawerSection title="Actividad">
        <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3">
          <Users className="h-4 w-4 text-[#9745F5] shrink-0" />
          <p className="text-[12px] text-[#8888AA]">{branch.membersCount} socios activos</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3">
          <Dumbbell className="h-4 w-4 text-[#44C8F5] shrink-0" />
          <p className="text-[12px] text-[#8888AA]">{branch.coachesCount} entrenadores</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3">
          <Calendar className="h-4 w-4 text-green-400 shrink-0" />
          <p className="text-[12px] text-[#8888AA]">Clases: ver módulo de clases</p>
        </div>
      </DrawerSection>
    </Drawer>
  );
}
