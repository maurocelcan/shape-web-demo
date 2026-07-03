"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSystemUsersStore } from "@/stores/system-users-store";
import { useChainsStore } from "@/stores/chains-store";
import { useBranchesStore } from "@/stores/branches-store";
import { Button } from "@/components/ui/button";
import { DotBadge, Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { CreateUserWizard } from "@/features/users/create-user-wizard";
import { cn } from "@/lib/utils";
import { ArrowLeft, Edit, ShieldCheck, Mail } from "lucide-react";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonDetailPage } from "@/components/loaders/skeleton";

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin", ADMIN: "Administrador",
  COACH: "Entrenador", STAFF: "Staff", FINANCE: "Finanzas",
};

const ROLE_VARIANT: Record<string, "secondary" | "primary" | "default" | "warning"> = {
  SUPER_ADMIN: "secondary", ADMIN: "primary", COACH: "default", STAFF: "default", FINANCE: "warning",
};

const SCOPE_LABELS: Record<string, string> = {
  global: "Global — todas las cadenas", chain: "Cadena específica", branch: "Sede específica",
};

export default function UserDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [editOpen, setEditOpen] = useState(false);

  const user = useSystemUsersStore((s) => s.users.find((u) => u.id === id));
  const chains = useChainsStore((s) => s.chains);
  const branches = useBranchesStore((s) => s.branches);
  const { isLoading } = useSectionLoading("userDetail");

  if (isLoading) return <SkeletonDetailPage />;

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-[#555570]">Usuario no encontrado.</p>
        <Button variant="outline" onClick={() => router.back()}>Volver</Button>
      </div>
    );
  }

  const chainName = user.chainId ? chains.find((c) => c.id === user.chainId)?.name ?? user.chainId : "—";
  const branchName = user.branchId ? branches.find((b) => b.id === user.branchId)?.name ?? user.branchId : "—";

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button onClick={() => router.back()}
          className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg border border-[#303033] text-[#555570] hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex flex-1 items-center gap-4">
          <Avatar name={user.name} size="lg" />
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="font-[var(--font-bebas)] text-4xl tracking-wide text-white leading-none">{user.name}</h1>
              <DotBadge status={user.status} />
            </div>
            <p className="text-[13px] text-[#6B6B8A] mt-1">{user.email}</p>
            <div className="mt-2 flex gap-2">
              <Badge variant={ROLE_VARIANT[user.role] ?? "default"}>{ROLE_LABELS[user.role] ?? user.role}</Badge>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Mail className="h-3.5 w-3.5" />
              Reenviar invitación
            </Button>
            <Button variant="primary" size="sm" onClick={() => setEditOpen(true)}>
              <Edit className="h-3.5 w-3.5" />
              Editar
            </Button>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Rol", value: ROLE_LABELS[user.role] ?? user.role, color: "text-[#9745F5]" },
          { label: "Alcance", value: user.scope, color: "text-[#44C8F5]" },
          { label: "Estado", value: user.status, color: user.status === "active" ? "text-green-400" : user.status === "pending" ? "text-yellow-400" : "text-[#555570]" },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl bg-[#161618] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-3">{kpi.label}</p>
            <p className={cn("font-[var(--font-bebas)] text-2xl leading-none capitalize", kpi.color)}>{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Permisos */}
        <div className="rounded-2xl bg-[#161618] p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-4">Acceso y permisos</p>
          <div className="flex items-center gap-3 rounded-xl bg-[#1C1C1F] px-4 py-3 mb-3">
            <ShieldCheck className="h-5 w-5 text-[#9745F5] shrink-0" />
            <div>
              <p className="text-[13px] font-semibold text-white">{ROLE_LABELS[user.role] ?? user.role}</p>
              <p className="text-[11px] text-[#555570]">{SCOPE_LABELS[user.scope] ?? user.scope}</p>
            </div>
          </div>
          {[
            { label: "Email", value: user.email },
            user.phone ? { label: "Teléfono", value: user.phone } : null,
            user.scope === "chain" || user.scope === "branch" ? { label: "Cadena", value: chainName } : null,
            user.scope === "branch" ? { label: "Sede", value: branchName } : null,
            { label: "Invitado el", value: user.invitedAt ?? "—" },
            user.lastAccess ? {
              label: "Último acceso",
              value: new Date(user.lastAccess).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" })
            } : null,
          ].filter(Boolean).map((f) => (
            <div key={f!.label} className="flex justify-between border-b border-[#28282C] py-2.5 last:border-0">
              <span className="text-[12px] text-[#555570]">{f!.label}</span>
              <span className="text-[12px] font-medium text-white">{f!.value}</span>
            </div>
          ))}
        </div>

        {/* Entidad asociada */}
        <div className="rounded-2xl bg-[#161618] p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-4">Entidad asociada</p>
          {user.scope === "global" && (
            <div className="rounded-xl bg-[#1C1C1F] px-4 py-4 text-center">
              <p className="text-[12px] text-[#8888AA]">Este usuario tiene acceso global a todas las cadenas y sedes.</p>
            </div>
          )}
          {user.scope === "chain" && (
            <div className="flex items-center gap-3 rounded-xl bg-[#1C1C1F] px-4 py-3 cursor-pointer hover:bg-[#1A1A1D]"
              onClick={() => user.chainId && router.push(`/chains/${user.chainId}`)}>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#9745F5]/10 text-[#9745F5] text-xs font-bold">
                {chainName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-[12px] font-semibold text-white">{chainName}</p>
                <p className="text-[10px] text-[#555570]">Cadena asignada</p>
              </div>
            </div>
          )}
          {user.scope === "branch" && (
            <div className="flex items-center gap-3 rounded-xl bg-[#1C1C1F] px-4 py-3 cursor-pointer hover:bg-[#1A1A1D]"
              onClick={() => user.branchId && router.push(`/branches/${user.branchId}`)}>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#44C8F5]/10 text-[#44C8F5] text-xs font-bold">
                {branchName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-[12px] font-semibold text-white">{branchName}</p>
                <p className="text-[10px] text-[#555570]">Sede asignada</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <CreateUserWizard mode="edit" initialData={user} open={editOpen} onClose={() => setEditOpen(false)} />
    </div>
  );
}
