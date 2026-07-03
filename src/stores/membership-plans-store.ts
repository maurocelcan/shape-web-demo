import { create } from "zustand";
import { mockMembershipPlans } from "@/data/mock-membership-plans";
import type { MembershipPlan } from "@/types";

interface MembershipPlansState {
  plans: MembershipPlan[];
  addPlan: (plan: Omit<MembershipPlan, "id" | "createdAt">) => MembershipPlan;
  updatePlan: (id: string, data: Partial<MembershipPlan>) => void;
  deletePlan: (id: string) => void;
}

export const useMembershipPlansStore = create<MembershipPlansState>((set) => ({
  plans: mockMembershipPlans,

  addPlan: (data) => {
    const plan: MembershipPlan = {
      ...data,
      id: `plan_${Date.now()}`,
      createdAt: new Date().toISOString().split("T")[0],
    };
    set((s) => ({ plans: [...s.plans, plan] }));
    return plan;
  },

  updatePlan: (id, data) =>
    set((s) => ({
      plans: s.plans.map((p) => (p.id === id ? { ...p, ...data } : p)),
    })),

  deletePlan: (id) =>
    set((s) => ({ plans: s.plans.filter((p) => p.id !== id) })),
}));
