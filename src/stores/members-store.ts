import { create } from "zustand";
import { mockMembers } from "@/data/mock-members";
import type { Member } from "@/types";

interface MembersState {
  members: Member[];
  addMember: (member: Omit<Member, "id" | "joinedAt">) => void;
  updateMember: (id: string, data: Partial<Member>) => void;
  deleteMember: (id: string) => void;
  bulkUpdateRoutine: (memberIds: string[], routineId: string) => void;
}

export const useMembersStore = create<MembersState>((set) => ({
  members: mockMembers,

  addMember: (data) =>
    set((s) => ({
      members: [
        ...s.members,
        {
          ...data,
          id: `mem_${Date.now()}`,
          joinedAt: new Date().toISOString().split("T")[0],
        },
      ],
    })),

  updateMember: (id, data) =>
    set((s) => ({
      members: s.members.map((m) => (m.id === id ? { ...m, ...data } : m)),
    })),

  deleteMember: (id) =>
    set((s) => ({ members: s.members.filter((m) => m.id !== id) })),

  bulkUpdateRoutine: (memberIds, routineId) =>
    set((s) => ({
      members: s.members.map((m) =>
        memberIds.includes(m.id) ? { ...m, routineId } : m
      ),
    })),
}));
