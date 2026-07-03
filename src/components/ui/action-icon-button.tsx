"use client";

import { Pencil, Trash2, Eye, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "edit" | "delete" | "view" | "more";

interface ActionIconButtonProps {
  variant: Variant;
  onClick?: () => void;
  title?: string;
  className?: string;
}

const icons: Record<Variant, React.ComponentType<{ className?: string }>> = {
  edit: Pencil,
  delete: Trash2,
  view: Eye,
  more: MoreHorizontal,
};

const colors: Record<Variant, string> = {
  edit: "hover:bg-[#9745F5]/10 hover:text-[#9745F5]",
  delete: "hover:bg-red-500/10 hover:text-red-400",
  view: "hover:bg-[#44C8F5]/10 hover:text-[#44C8F5]",
  more: "hover:bg-[#28282C] hover:text-white",
};

export function ActionIconButton({ variant, onClick, title, className }: ActionIconButtonProps) {
  const Icon = icons[variant];
  return (
    <button
      onClick={onClick}
      title={title}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-lg text-[#3E3E42] transition-colors",
        colors[variant],
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}

export function RowActions({ onEdit, onDelete, onView }: {
  onEdit?: () => void;
  onDelete?: () => void;
  onView?: () => void;
}) {
  return (
    <div
      className="flex items-center justify-end gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      {onView && <ActionIconButton variant="view" onClick={onView} title="Ver detalle" />}
      {onEdit && <ActionIconButton variant="edit" onClick={onEdit} title="Editar" />}
      {onDelete && <ActionIconButton variant="delete" onClick={onDelete} title="Eliminar" />}
    </div>
  );
}
