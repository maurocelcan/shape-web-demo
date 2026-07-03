import { create } from "zustand";
import { mockClasses } from "@/data/mock-classes";
import type { GymClass } from "@/types";

interface ClassesState {
  classes: GymClass[];
  addClass: (cls: Omit<GymClass, "id" | "enrolled">) => GymClass;
  updateClass: (id: string, data: Partial<GymClass>) => void;
  deleteClass: (id: string) => void;
}

export const useClassesStore = create<ClassesState>((set) => ({
  classes: mockClasses,

  addClass: (data) => {
    const newClass: GymClass = {
      ...data,
      id: `cls_${Date.now()}`,
      enrolled: 0,
    };
    set((s) => ({
      classes: [...s.classes, newClass],
    }));
    return newClass;
  },

  updateClass: (id, data) =>
    set((s) => ({
      classes: s.classes.map((c) => (c.id === id ? { ...c, ...data } : c)),
    })),

  deleteClass: (id) =>
    set((s) => ({ classes: s.classes.filter((c) => c.id !== id) })),
}));
