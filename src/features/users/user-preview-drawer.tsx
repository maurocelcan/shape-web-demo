"use client";

import { useRouter } from "next/navigation";
import { Drawer, DrawerSection, DrawerField } from "@/components/ui/drawer";
import { DotBadge, Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Edit, Trash2, Mail, ShieldCheck, ExternalLink } from "lucide-react";
import { useChainsStore } from "@/stores/chains-store";
import { useBranchesStore } from "@/stores/branches-store";
import type { SystemUser } from "@/types";

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Administrador",
  COACH: "Entrenador",
  STAFF: "Staff",
  FINANCE: "Finanzas",
};

const ROLE_VARIANT: Record<string, "secondary" | "primary" | "default" | "warning"> = {
  SUPER_ADMIN: "secondary",
  ADMIN: "primary",
  COACH: "default",
  STAFF: "default",
  FINANCE: "warning",
};

const SCOPE_LABELS: Record<string, string> = {
  global: "Global — todas las cadenas",
  chain: "Cadena específica",
  branch: "Sede específica",
};

const STATUS_DOT: Record<string, string> = {
  active: "active",
  inactive: "inactive",
  pending: "pending",
};

interface Props {
  user: SystemUser | null;
  open: boolean;
  onClose: () => void;
  onEdit: (u: SystemUser) => void;
  onDelete: (u: SystemUser) => void;
}

export function UserPreviewDrawer({ user, open, onClose, onEdit, onDelete }: Props) {
  const router = useRouter();
  const chains = useChainsStore((s) => s.chains);
  const branches = useBranchesStore((s) => s.branches);

  if (!user) return null;

  const chainName = user.chainId ? chains.find((c) => c.id === user.chainId)?.name ?? user.chainId : "—";
  const branchName = user.branchId ? branches.find((b) => b.id === user.branchId)?.name ?? user.branchId : "—";

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={user.name}
      subtitle={user.email}
      actions={
        <div className="flex flex-col gap-2">
          <Button variant="secondary" className="w-full" onClick={() => { onClose(); router.push(`/users/${user.id}`); }}>
            <ExternalLink className="h-3.5 w-3.5" />
            Ver usuario completo
          </Button>
          <Button variant="primary" className="w-full" onClick={() => onEdit(user)}>
            <Edit className="h-3.5 w-3.5" />
            Editar usuario
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1">
              <Mail className="h-3.5 w-3.5" />
              Reenviar invitación
            </Button>
            <Button variant="danger" size="sm" className="flex-1" onClick={() => onDelete(user)}>
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar
            </Button>
          </div>
        </div>
      }
    >
      <div className="mb-5 flex items-center gap-4">
        <Avatar name={user.name} size="lg" />
        <div>
          <p className="font-semibold text-white">{user.name}</p>
          <div className="mt-1.5 flex gap-1.5">
            <Badge variant={ROLE_VARIANT[user.role] ?? "default"}>{ROLE_LABELS[user.role] ?? user.role}</Badge>
            <DotBadge status={STATUS_DOT[user.status] ?? "inactive"} />
          </div>
        </div>
      </div>

      <DrawerSection title="Acceso y permisos">
        <div className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3 mb-2">
          <ShieldCheck className="h-4 w-4 text-[#9745F5] shrink-0" />
          <div>
            <p className="text-[12px] font-semibold text-white">{ROLE_LABELS[user.role] ?? user.role}</p>
            <p className="text-[11px] text-[#555570]">{SCOPE_LABELS[user.scope] ?? user.scope}</p>
          </div>
        </div>
        {user.scope === "chain" && <DrawerField label="Cadena" value={chainName} />}
        {user.scope === "branch" && <DrawerField label="Cadena" value={chainName} />}
        {user.scope === "branch" && <DrawerField label="Sede" value={branchName} />}
      </DrawerSection>

      <DrawerSection title="Datos personales">
        <DrawerField label="Email" value={user.email} />
        {user.phone && <DrawerField label="Teléfono" value={user.phone} />}
        <DrawerField label="Estado" value={<DotBadge status={STATUS_DOT[user.status]} />} />
        <DrawerField label="Invitado el" value={user.invitedAt ?? "—"} />
        {user.lastAccess && (
          <DrawerField
            label="Último acceso"
            value={new Date(user.lastAccess).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" })}
          />
        )}
      </DrawerSection>
    </Drawer>
  );
}
