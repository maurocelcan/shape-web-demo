import { create } from "zustand";
import { mockRoutines } from "@/data/mock-routines";
import type { Routine, RoutineDay, RoutineExercise } from "@/types";

interface RoutinesState {
  routines: Routine[];
  addRoutine: (routine: Omit<Routine, "id" | "createdAt" | "updatedAt">) => Routine;
  updateRoutine: (id: string, data: Partial<Routine>) => void;
  deleteRoutine: (id: string) => void;
  duplicateRoutine: (id: string) => void;
  assignToMember: (routineId: string, memberId: string) => void;
  addDay: (routineId: string, day: Omit<RoutineDay, "id">) => void;
  updateDay: (routineId: string, dayId: string, data: Partial<RoutineDay>) => void;
  removeDay: (routineId: string, dayId: string) => void;
  addExerciseToDay: (routineId: string, dayId: string, exercise: Omit<RoutineExercise, "id">) => void;
  updateExerciseInDay: (routineId: string, dayId: string, exerciseId: string, data: Partial<RoutineExercise>) => void;
  removeExerciseFromDay: (routineId: string, dayId: string, exerciseId: string) => void;
}

const now = () => new Date().toISOString().split("T")[0];

export const useRoutinesStore = create<RoutinesState>((set, get) => ({
  routines: mockRoutines,

  addRoutine: (data) => {
    const routine: Routine = {
      ...data,
      id: `routine_${Date.now()}`,
      createdAt: now(),
      updatedAt: now(),
    };
    set((s) => ({ routines: [...s.routines, routine] }));
    return routine;
  },

  updateRoutine: (id, data) =>
    set((s) => ({
      routines: s.routines.map((r) =>
        r.id === id ? { ...r, ...data, updatedAt: now() } : r
      ),
    })),

  deleteRoutine: (id) =>
    set((s) => ({ routines: s.routines.filter((r) => r.id !== id) })),

  duplicateRoutine: (id) => {
    const source = get().routines.find((r) => r.id === id);
    if (!source) return;
    const copy: Routine = {
      ...source,
      id: `routine_${Date.now()}`,
      name: `${source.name} (copia)`,
      memberId: undefined,
      status: "draft",
      createdAt: now(),
      updatedAt: now(),
      days: source.days.map((d) => ({
        ...d,
        id: `day_${Date.now()}_${d.order}`,
        exercises: d.exercises.map((e) => ({ ...e, id: `re_${Date.now()}_${Math.random()}` })),
      })),
    };
    set((s) => ({ routines: [...s.routines, copy] }));
  },

  assignToMember: (routineId, memberId) =>
    set((s) => ({
      routines: s.routines.map((r) =>
        r.id === routineId ? { ...r, memberId, updatedAt: now() } : r
      ),
    })),

  addDay: (routineId, day) =>
    set((s) => ({
      routines: s.routines.map((r) =>
        r.id === routineId
          ? {
              ...r,
              days: [...r.days, { ...day, id: `day_${Date.now()}` }],
              updatedAt: now(),
            }
          : r
      ),
    })),

  updateDay: (routineId, dayId, data) =>
    set((s) => ({
      routines: s.routines.map((r) =>
        r.id === routineId
          ? {
              ...r,
              days: r.days.map((d) => (d.id === dayId ? { ...d, ...data } : d)),
              updatedAt: now(),
            }
          : r
      ),
    })),

  removeDay: (routineId, dayId) =>
    set((s) => ({
      routines: s.routines.map((r) =>
        r.id === routineId
          ? { ...r, days: r.days.filter((d) => d.id !== dayId), updatedAt: now() }
          : r
      ),
    })),

  addExerciseToDay: (routineId, dayId, exercise) =>
    set((s) => ({
      routines: s.routines.map((r) =>
        r.id === routineId
          ? {
              ...r,
              days: r.days.map((d) =>
                d.id === dayId
                  ? { ...d, exercises: [...d.exercises, { ...exercise, id: `re_${Date.now()}` }] }
                  : d
              ),
              updatedAt: now(),
            }
          : r
      ),
    })),

  updateExerciseInDay: (routineId, dayId, exerciseId, data) =>
    set((s) => ({
      routines: s.routines.map((r) =>
        r.id === routineId
          ? {
              ...r,
              days: r.days.map((d) =>
                d.id === dayId
                  ? {
                      ...d,
                      exercises: d.exercises.map((e) =>
                        e.id === exerciseId ? { ...e, ...data } : e
                      ),
                    }
                  : d
              ),
              updatedAt: now(),
            }
          : r
      ),
    })),

  removeExerciseFromDay: (routineId, dayId, exerciseId) =>
    set((s) => ({
      routines: s.routines.map((r) =>
        r.id === routineId
          ? {
              ...r,
              days: r.days.map((d) =>
                d.id === dayId
                  ? { ...d, exercises: d.exercises.filter((e) => e.id !== exerciseId) }
                  : d
              ),
              updatedAt: now(),
            }
          : r
      ),
    })),
}));
