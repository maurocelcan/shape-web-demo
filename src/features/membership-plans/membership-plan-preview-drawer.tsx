"use client";

import { useRouter } from "next/navigation";
import { useMembershipPlansStore } from "@/stores/membership-plans-store";
import { useMembersStore } from "@/stores/members-store";
import { useChainsStore } from "@/stores/chains-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useToastStore } from "@/stores/toast-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Ticket, ExternalLink, Trash2, PowerOff, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MembershipPlan, BillingPeriod } from "@/types";

const BILLING_LABELS: Record<BillingPeriod, string> = {
  monthly: "Mensual",
  quarterly: "Trimestral",
  biannual: "Semestral",
  annual: "Anual",
  single_class: "Clase única",
  daily_pass: "Pase diario",
};

const STATUS_VARIANT: Record<string, "success" | "warning" | "default"> = {
  active: "success",
  draft: "warning",
  inactive: "default",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Activo",
  draft: "Borrador",
  inactive: "Inactivo",
};

interface Props {
  plan: MembershipPlan | null;
  open: boolean;
  onClose: () => void;
}

export function MembershipPlanPreviewDrawer({ plan, open, onClose }: Props) {
  const router = useRouter();
  const { updatePlan, deletePlan } = useMembershipPlansStore();
  const members = useMembersStore((s) => s.members);
  const chains = useChainsStore((s) => s.chains);
  const branches = useBranchesStore((s) => s.branches);
  const show = useToastStore((s) => s.show);

  if (!plan) return null;

  const chain = chains.find((c) => c.id === plan.chainId);
  const branch = plan.branchId ? branches.find((b) => b.id === plan.branchId) : null;
  const planMembers = members.filter((m) => m.membershipType === plan.name && m.status === "active");

  const handleDeactivate = () => {
    updatePlan(plan.id, { status: plan.status === "active" ? "inactive" : "active" });
    show(plan.status === "active" ? `Plan "${plan.name}" desactivado` : `Plan "${plan.name}" activado`);
    onClose();
  };

  const handleDelete = () => {
    deletePlan(plan.id);
    show(`Plan "${plan.name}" eliminado`);
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity",
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />
      {/* Drawer */}
      <aside
        className={cn(
          "fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col bg-[#161618] border-l border-[#28282C] transition-transform duration-300",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-5 py-4 border-b border-[#28282C]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#9745F5]/10">
              <Ticket className="h-5 w-5 text-[#9745F5]" />
            </div>
            <div>
              <p className="text-[13px] font-bold text-white leading-tight">{plan.name}</p>
              <Badge variant={STATUS_VARIANT[plan.status] ?? "default"} className="mt-0.5">
                {STATUS_LABELS[plan.status] ?? plan.status}
              </Badge>
            </div>
          </div>
          <button onClick={onClose} className="text-[#555570] hover:text-white transition-colors mt-1">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-5">
          {/* Precio */}
          <div className="rounded-xl bg-[#1C1C1F] p-4">
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-2">Precio</p>
            <p className="text-[28px] font-bold text-white leading-none">
              {plan.currency} {plan.price.toLocaleString("es-AR")}
            </p>
            <p className="text-[12px] text-[#555570] mt-1">{BILLING_LABELS[plan.billingPeriod]}</p>
          </div>

          {/* Datos */}
          <div className="rounded-xl bg-[#1C1C1F] p-4 flex flex-col gap-2.5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-1">Datos</p>
            <Row label="Cadena" value={chain?.name ?? plan.chainId} />
            {branch && <Row label="Sede" value={branch.name} />}
            {!branch && <Row label="Alcance" value="Todas las sedes de la cadena" />}
            <Row label="Período" value={BILLING_LABELS[plan.billingPeriod]} />
            <Row label="Moneda" value={plan.currency} />
            <Row label="Creado" value={plan.createdAt} />
            {plan.description && (
              <div>
                <p className="text-[11px] text-[#555570] mt-1">{plan.description}</p>
              </div>
            )}
          </div>

          {/* Beneficios */}
          {plan.benefits && plan.benefits.length > 0 && (
            <div className="rounded-xl bg-[#1C1C1F] p-4">
              <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-2">Beneficios</p>
              <div className="flex flex-wrap gap-1.5">
                {plan.benefits.map((b) => (
                  <span key={b} className="rounded-lg bg-[#9745F5]/10 px-2.5 py-1 text-[11px] text-[#9745F5] font-medium">
                    {b}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Socios activos */}
          <div className="rounded-xl bg-[#1C1C1F] p-4">
            <div className="flex items-center gap-2 mb-2">
              <Users className="h-3.5 w-3.5 text-[#555570]" />
              <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570]">
                Socios asociados ({planMembers.length})
              </p>
            </div>
            {planMembers.length === 0 ? (
              <p className="text-[11px] text-[#3D3D40]">Ningún socio activo con este plan.</p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {planMembers.slice(0, 5).map((m) => (
                  <div key={m.id} className="flex items-center gap-2 rounded-lg bg-[#1A1A1D] px-3 py-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#9745F5]/20 text-[9px] font-bold text-[#9745F5]">
                      {m.name.charAt(0)}
                    </div>
                    <span className="text-[11px] text-white truncate">{m.name}</span>
                  </div>
                ))}
                {planMembers.length > 5 && (
                  <p className="text-[10px] text-[#555570] text-center">+{planMembers.length - 5} más</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="border-t border-[#28282C] px-5 py-4 flex flex-col gap-2">
          <Button
            variant="secondary"
            className="w-full justify-center"
            onClick={() => { onClose(); router.push(`/membership-plans/${plan.id}`); }}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Ver plan completo
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 justify-center"
              onClick={handleDeactivate}
            >
              <PowerOff className="h-3.5 w-3.5" />
              {plan.status === "active" ? "Desactivar" : "Activar"}
            </Button>
            <Button
              variant="outline"
              className="flex-1 justify-center text-red-400 hover:text-red-300"
              onClick={handleDelete}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-[11px] text-[#555570] shrink-0">{label}</span>
      <span className="text-[11px] text-white text-right">{value}</span>
    </div>
  );
}
