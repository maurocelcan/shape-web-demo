"use client";

import { useRouter } from "next/navigation";
import { Drawer, DrawerSection, DrawerField, DrawerKpi } from "@/components/ui/drawer";
import { DotBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Users, Dumbbell, Edit, Trash2, Plus, ExternalLink } from "lucide-react";
import type { ChainEntry } from "@/data/mock-chains";

interface Props {
  chain: ChainEntry | null;
  open: boolean;
  onClose: () => void;
  onEdit: (chain: ChainEntry) => void;
  onDelete: (chain: ChainEntry) => void;
}

export function ChainPreviewDrawer({ chain, open, onClose, onEdit, onDelete }: Props) {
  const router = useRouter();
  if (!chain) return null;

  const kpis = [
    { label: "Sedes", value: chain.sedes, color: "text-[#44C8F5]" },
    { label: "Socios", value: chain.totalMembers >= 1000 ? `${(chain.totalMembers / 1000).toFixed(1)}k` : chain.totalMembers },
    { label: "Ingresos", value: chain.ingresos, color: "text-[#9745F5]" },
    { label: "Estado", value: <DotBadge status={chain.status} /> },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={chain.name}
      subtitle={chain.subtitle}
      actions={
        <div className="flex flex-col gap-2">
          <Button variant="secondary" className="w-full" onClick={() => { onClose(); router.push(`/chains/${chain.id}`); }}>
            <ExternalLink className="h-3.5 w-3.5" />
            Ver cadena completa
          </Button>
          <Button variant="primary" className="w-full" onClick={() => onEdit(chain)}>
            <Edit className="h-3.5 w-3.5" />
            Editar cadena
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1">
              <Plus className="h-3.5 w-3.5" />
              Crear sede
            </Button>
            <Button
              variant="danger"
              size="sm"
              className="flex-1"
              onClick={() => onDelete(chain)}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar
            </Button>
          </div>
        </div>
      }
    >
      {/* Color header */}
      <div
        className="mb-5 flex h-16 w-full items-center justify-center rounded-2xl"
        style={{ background: chain.color + "18" }}
      >
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold"
          style={{ background: chain.color + "33", color: chain.color }}
        >
          {chain.initials}
        </div>
      </div>

      {/* KPIs */}
      <DrawerKpi items={kpis} />

      {/* Details */}
      <DrawerSection title="Información general">
        <DrawerField label="Nombre" value={chain.name} />
        <DrawerField label="Categoría" value={chain.subtitle} />
        <DrawerField label="Estado" value={<DotBadge status={chain.status} />} />
        <DrawerField label="Ingresos estimados" value={chain.ingresos} />
      </DrawerSection>

      <DrawerSection title="Red de sedes">
        <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3">
          <MapPin className="h-4 w-4 text-[#44C8F5] shrink-0" />
          <div>
            <p className="text-[12px] font-semibold text-white">{chain.sedes} sedes activas</p>
            <p className="text-[11px] text-[#555570]">Distribuidas en la red</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3">
          <Users className="h-4 w-4 text-[#9745F5] shrink-0" />
          <div>
            <p className="text-[12px] font-semibold text-white">{chain.totalMembers.toLocaleString()} socios</p>
            <p className="text-[11px] text-[#555570]">Total de membresías activas</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3">
          <Dumbbell className="h-4 w-4 text-green-400 shrink-0" />
          <div>
            <p className="text-[12px] font-semibold text-white">Entrenadores</p>
            <p className="text-[11px] text-[#555570]">Ver en gestión de coaches</p>
          </div>
        </div>
      </DrawerSection>
    </Drawer>
  );
}
