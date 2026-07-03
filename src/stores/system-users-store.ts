import { create } from "zustand";
import { mockSystemUsers } from "@/data/mock-system-users";
import type { SystemUser } from "@/types";

interface SystemUsersState {
  users: SystemUser[];
  addUser: (user: Omit<SystemUser, "id" | "invitedAt">) => void;
  updateUser: (id: string, data: Partial<SystemUser>) => void;
  deleteUser: (id: string) => void;
}

export const useSystemUsersStore = create<SystemUsersState>((set) => ({
  users: mockSystemUsers,

  addUser: (data) =>
    set((s) => ({
      users: [
        ...s.users,
        {
          ...data,
          id: `su_${Date.now()}`,
          invitedAt: new Date().toISOString().split("T")[0],
          status: "pending",
        },
      ],
    })),

  updateUser: (id, data) =>
    set((s) => ({
      users: s.users.map((u) => (u.id === id ? { ...u, ...data } : u)),
    })),

  deleteUser: (id) =>
    set((s) => ({ users: s.users.filter((u) => u.id !== id) })),
}));
