import { create } from "zustand";
import { mockExercises } from "@/data/mock-exercises";
import type { ExerciseLibraryItem } from "@/types";

interface ExercisesState {
  exercises: ExerciseLibraryItem[];
  addExercise: (exercise: Omit<ExerciseLibraryItem, "id">) => ExerciseLibraryItem;
  updateExercise: (id: string, data: Partial<ExerciseLibraryItem>) => void;
  deleteExercise: (id: string) => void;
}

export const useExercisesStore = create<ExercisesState>((set) => ({
  exercises: mockExercises,

  addExercise: (data) => {
    const exercise: ExerciseLibraryItem = { ...data, id: `ex_lib_${Date.now()}` };
    set((s) => ({ exercises: [...s.exercises, exercise] }));
    return exercise;
  },

  updateExercise: (id, data) =>
    set((s) => ({
      exercises: s.exercises.map((e) => (e.id === id ? { ...e, ...data } : e)),
    })),

  deleteExercise: (id) =>
    set((s) => ({ exercises: s.exercises.filter((e) => e.id !== id) })),
}));
