"use client";

import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

interface RelationActionModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  entityLabel: string;
  createLabel: string;
  assignLabel: string;
  onCreate: () => void;
  onAssign: () => void;
}

export function RelationActionModal({
  open,
  onClose,
  title,
  entityLabel,
  createLabel,
  assignLabel,
  onCreate,
  onAssign,
}: RelationActionModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} description={entityLabel} size="sm">
      <div className="grid gap-3">
        <button
          type="button"
          onClick={onCreate}
          className="rounded-2xl border border-[#303033] bg-[#161618] px-4 py-4 text-left transition-colors hover:border-[#9745F5]/50 hover:bg-[#1C1C1F]"
        >
          <p className="text-[13px] font-semibold text-white">{createLabel}</p>
          <p className="mt-1 text-[11px] text-[#555570]">Crear un registro nuevo y asociarlo al contexto actual.</p>
        </button>
        <button
          type="button"
          onClick={onAssign}
          className="rounded-2xl border border-[#303033] bg-[#161618] px-4 py-4 text-left transition-colors hover:border-[#44C8F5]/50 hover:bg-[#1C1C1F]"
        >
          <p className="text-[13px] font-semibold text-white">{assignLabel}</p>
          <p className="mt-1 text-[11px] text-[#555570]">Buscar un registro existente y vincularlo a este contexto.</p>
        </button>
        <div className="flex justify-end pt-2">
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        </div>
      </div>
    </Modal>
  );
}
