"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreateBranchWizard } from "@/features/branches/create-branch-wizard";
import { CreateChainWizard } from "@/features/chains/create-chain-wizard";
import { CreateClassWizard } from "@/features/classes/create-class-wizard";
import { CreateMemberWizard } from "@/features/members/create-member-wizard";
import { CreatePlanWizard } from "@/features/membership-plans/create-plan-wizard";
import { CreatePaymentModal } from "@/features/payments/create-payment-modal";
import { CreateRoutineWizard } from "@/features/routines/create-routine-wizard";
import { CreateUserWizard } from "@/features/users/create-user-wizard";
import { useToastStore } from "@/stores/toast-store";
import type { AuthUser } from "@/types";
import { getQuickActionsForUser, type DashboardActionId } from "./dashboard-actions";

interface QuickActionsProps {
  user: AuthUser;
}

export function QuickActions({ user }: QuickActionsProps) {
  const router = useRouter();
  const show = useToastStore((s) => s.show);
  const [openAction, setOpenAction] = useState<DashboardActionId | null>(null);
  const actions = getQuickActionsForUser(user);

  const handleAction = (id: DashboardActionId, href?: string) => {
    if (href) {
      router.push(href);
      return;
    }
    setOpenAction(id);
  };

  return (
    <>
      <div className="flex flex-col gap-3">
        <h3 className="font-[var(--font-bebas)] text-xl tracking-wide text-white">
          ACCIONES RÁPIDAS
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => handleAction(action.id, action.href)}
                title={`${action.label} · ${action.description}`}
                className="flex min-h-[82px] min-w-0 flex-col items-center justify-center gap-2 rounded-xl bg-[#161618] border border-[#28282C] px-2.5 py-3 text-center transition-all hover:bg-[#1C1C1F] hover:border-[#303033] active:scale-[0.98]"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{ background: `${action.color}20`, color: action.color }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-2 block text-[11px] font-semibold leading-snug text-white">{action.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <CreateChainWizard open={openAction === "create-chain"} onClose={() => setOpenAction(null)} />
      <CreateBranchWizard open={openAction === "create-branch"} onClose={() => setOpenAction(null)} />
      <CreateUserWizard open={openAction === "create-user"} onClose={() => setOpenAction(null)} />
      <CreateMemberWizard open={openAction === "create-member"} onClose={() => setOpenAction(null)} />
      <CreateClassWizard open={openAction === "create-class"} onClose={() => setOpenAction(null)} />
      <CreateRoutineWizard open={openAction === "create-routine"} onClose={() => setOpenAction(null)} />
      <CreatePlanWizard open={openAction === "create-plan"} onClose={() => setOpenAction(null)} />
      <CreatePaymentModal open={openAction === "create-payment"} onClose={() => setOpenAction(null)} />
      {openAction === "assign-routine" && show("Seleccioná una rutina para asignarla a un socio", "info")}
    </>
  );
}
