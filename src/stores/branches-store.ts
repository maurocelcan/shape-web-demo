import { create } from "zustand";
import { mockBranches } from "@/data/mock-branches";
import type { Branch } from "@/types";

interface BranchesState {
  branches: Branch[];
  addBranch: (branch: Omit<Branch, "id" | "membersCount" | "coachesCount" | "createdAt">) => void;
  updateBranch: (id: string, data: Partial<Branch>) => void;
  deleteBranch: (id: string) => void;
}

export const useBranchesStore = create<BranchesState>((set) => ({
  branches: mockBranches,

  addBranch: (data) =>
    set((s) => ({
      branches: [
        ...s.branches,
        {
          ...data,
          id: `branch_${Date.now()}`,
          membersCount: 0,
          coachesCount: 0,
          createdAt: new Date().toISOString().split("T")[0],
        },
      ],
    })),

  updateBranch: (id, data) =>
    set((s) => ({
      branches: s.branches.map((b) => (b.id === id ? { ...b, ...data } : b)),
    })),

  deleteBranch: (id) =>
    set((s) => ({ branches: s.branches.filter((b) => b.id !== id) })),
}));
