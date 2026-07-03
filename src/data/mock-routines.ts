import type { Routine } from "@/types";

export const mockRoutines: Routine[] = [
  {
    id: "routine_01",
    name: "Fuerza Full Body",
    description: "Programa de 4 días enfocado en fuerza y desarrollo muscular general.",
    objective: "strength",
    level: "intermediate",
    weeksDuration: 8,
    daysPerWeek: 4,
    coachId: "coach_01",
    memberId: "mem_01",
    status: "active",
    createdAt: "2026-04-01",
    updatedAt: "2026-06-01",
    days: [
      {
        id: "r01_d1", name: "Día 1 — Pecho y Tríceps", order: 1,
        exercises: [
          { id: "r01_d1_e1", exerciseId: "ex_lib_01", name: "Press de banca", muscleGroup: "chest", sets: 4, reps: "8-10", rest: 90, weight: "70 kg" },
          { id: "r01_d1_e2", exerciseId: "ex_lib_02", name: "Press inclinado con mancuernas", muscleGroup: "chest", sets: 3, reps: "10-12", rest: 75, weight: "30 kg" },
          { id: "r01_d1_e3", exerciseId: "ex_lib_20", name: "Press francés", muscleGroup: "triceps", sets: 3, reps: "10-12", rest: 60 },
        ],
      },
      {
        id: "r01_d2", name: "Día 2 — Espalda y Bíceps", order: 2,
        exercises: [
          { id: "r01_d2_e1", exerciseId: "ex_lib_05", name: "Peso muerto", muscleGroup: "back", sets: 4, reps: "5-6", rest: 120, weight: "100 kg" },
          { id: "r01_d2_e2", exerciseId: "ex_lib_06", name: "Dominadas", muscleGroup: "back", sets: 4, reps: "8-10", rest: 90 },
          { id: "r01_d2_e3", exerciseId: "ex_lib_18", name: "Curl con barra", muscleGroup: "biceps", sets: 3, reps: "10-12", rest: 60, weight: "30 kg" },
        ],
      },
      {
        id: "r01_d3", name: "Día 3 — Hombros y Core", order: 3,
        exercises: [
          { id: "r01_d3_e1", exerciseId: "ex_lib_09", name: "Press militar", muscleGroup: "shoulders", sets: 4, reps: "8-10", rest: 90, weight: "50 kg" },
          { id: "r01_d3_e2", exerciseId: "ex_lib_10", name: "Elevaciones laterales", muscleGroup: "shoulders", sets: 3, reps: "12-15", rest: 60, weight: "10 kg" },
        ],
      },
      {
        id: "r01_d4", name: "Día 4 — Piernas y Glúteos", order: 4,
        exercises: [
          { id: "r01_d4_e1", exerciseId: "ex_lib_11", name: "Sentadilla", muscleGroup: "legs", sets: 4, reps: "8-10", rest: 120, weight: "80 kg" },
          { id: "r01_d4_e2", exerciseId: "ex_lib_16", name: "Hip thrust", muscleGroup: "glutes", sets: 4, reps: "10-12", rest: 90, weight: "60 kg" },
          { id: "r01_d4_e3", exerciseId: "ex_lib_15", name: "Zancadas con mancuernas", muscleGroup: "legs", sets: 3, reps: "12 cada lado", rest: 75, weight: "20 kg" },
        ],
      },
    ],
  },
  {
    id: "routine_02",
    name: "Hipertrofia Avanzada",
    description: "Programa intensivo de hipertrofia para nivel avanzado, 12 semanas.",
    objective: "hypertrophy",
    level: "advanced",
    weeksDuration: 12,
    daysPerWeek: 4,
    coachId: "coach_02",
    memberId: "mem_05",
    status: "active",
    createdAt: "2026-03-01",
    updatedAt: "2026-05-15",
    days: [
      {
        id: "r02_d1", name: "Día A — Empuje", order: 1,
        exercises: [
          { id: "r02_d1_e1", exerciseId: "ex_lib_01", name: "Press de banca", muscleGroup: "chest", sets: 5, reps: "6-8", rest: 120, weight: "90 kg" },
          { id: "r02_d1_e2", exerciseId: "ex_lib_09", name: "Press militar", muscleGroup: "shoulders", sets: 4, reps: "8-10", rest: 90, weight: "60 kg" },
          { id: "r02_d1_e3", exerciseId: "ex_lib_03", name: "Aperturas con mancuernas", muscleGroup: "chest", sets: 3, reps: "12-15", rest: 60, weight: "20 kg" },
        ],
      },
      {
        id: "r02_d2", name: "Día B — Tirón", order: 2,
        exercises: [
          { id: "r02_d2_e1", exerciseId: "ex_lib_05", name: "Peso muerto", muscleGroup: "back", sets: 5, reps: "4-5", rest: 150, weight: "130 kg" },
          { id: "r02_d2_e2", exerciseId: "ex_lib_07", name: "Remo con barra", muscleGroup: "back", sets: 4, reps: "8-10", rest: 90, weight: "70 kg" },
          { id: "r02_d2_e3", exerciseId: "ex_lib_19", name: "Curl alternado con mancuernas", muscleGroup: "biceps", sets: 3, reps: "12 cada lado", rest: 60, weight: "16 kg" },
        ],
      },
      {
        id: "r02_d3", name: "Día C — Piernas A", order: 3,
        exercises: [
          { id: "r02_d3_e1", exerciseId: "ex_lib_11", name: "Sentadilla", muscleGroup: "legs", sets: 5, reps: "6-8", rest: 150, weight: "100 kg" },
          { id: "r02_d3_e2", exerciseId: "ex_lib_12", name: "Prensa de piernas", muscleGroup: "legs", sets: 4, reps: "10-12", rest: 90, weight: "150 kg" },
          { id: "r02_d3_e3", exerciseId: "ex_lib_16", name: "Hip thrust", muscleGroup: "glutes", sets: 4, reps: "10-12", rest: 90, weight: "80 kg" },
        ],
      },
      {
        id: "r02_d4", name: "Día D — Piernas B", order: 4,
        exercises: [
          { id: "r02_d4_e1", exerciseId: "ex_lib_14", name: "Curl de isquiotibiales", muscleGroup: "legs", sets: 4, reps: "10-12", rest: 75 },
          { id: "r02_d4_e2", exerciseId: "ex_lib_13", name: "Extensión de cuádriceps", muscleGroup: "legs", sets: 3, reps: "12-15", rest: 60 },
          { id: "r02_d4_e3", exerciseId: "ex_lib_17", name: "Patada de glúteo en polea", muscleGroup: "glutes", sets: 3, reps: "15 cada lado", rest: 60 },
        ],
      },
    ],
  },
  {
    id: "routine_03",
    name: "Funcional y Cardio",
    description: "Rutina de 3 días combinando movimientos funcionales y trabajo cardiovascular.",
    objective: "general",
    level: "intermediate",
    weeksDuration: 8,
    daysPerWeek: 3,
    coachId: "coach_04",
    memberId: "mem_09",
    status: "active",
    createdAt: "2026-05-10",
    updatedAt: "2026-06-10",
    days: [
      {
        id: "r03_d1", name: "Día 1 — Full Body A", order: 1,
        exercises: [
          { id: "r03_d1_e1", exerciseId: "ex_lib_11", name: "Sentadilla", muscleGroup: "legs", sets: 3, reps: "12-15", rest: 60, weight: "40 kg" },
          { id: "r03_d1_e2", exerciseId: "ex_lib_07", name: "Remo con barra", muscleGroup: "back", sets: 3, reps: "12", rest: 60, weight: "40 kg" },
          { id: "r03_d1_e3", exerciseId: "ex_lib_09", name: "Press militar", muscleGroup: "shoulders", sets: 3, reps: "12", rest: 60, weight: "25 kg" },
        ],
      },
      {
        id: "r03_d2", name: "Día 2 — Cardio e Intervalos", order: 2,
        exercises: [
          { id: "r03_d2_e1", exerciseId: "ex_lib_15", name: "Zancadas con mancuernas", muscleGroup: "legs", sets: 4, reps: "15 cada lado", rest: 45, weight: "12 kg" },
          { id: "r03_d2_e2", exerciseId: "ex_lib_16", name: "Hip thrust", muscleGroup: "glutes", sets: 3, reps: "15", rest: 60, weight: "40 kg" },
        ],
      },
      {
        id: "r03_d3", name: "Día 3 — Full Body B", order: 3,
        exercises: [
          { id: "r03_d3_e1", exerciseId: "ex_lib_01", name: "Press de banca", muscleGroup: "chest", sets: 3, reps: "10-12", rest: 75, weight: "40 kg" },
          { id: "r03_d3_e2", exerciseId: "ex_lib_06", name: "Dominadas", muscleGroup: "back", sets: 3, reps: "8-10", rest: 75 },
          { id: "r03_d3_e3", exerciseId: "ex_lib_10", name: "Elevaciones laterales", muscleGroup: "shoulders", sets: 3, reps: "15", rest: 45, weight: "8 kg" },
        ],
      },
    ],
  },
  {
    id: "routine_04",
    name: "HIIT y Fuerza",
    description: "Combinación de alta intensidad y trabajo de fuerza para máximo rendimiento.",
    objective: "endurance",
    level: "intermediate",
    weeksDuration: 6,
    daysPerWeek: 3,
    coachId: "coach_06",
    memberId: "mem_12",
    status: "active",
    createdAt: "2026-04-15",
    updatedAt: "2026-06-05",
    days: [
      {
        id: "r04_d1", name: "Día 1 — Upper HIIT", order: 1,
        exercises: [
          { id: "r04_d1_e1", exerciseId: "ex_lib_04", name: "Fondos en paralelas", muscleGroup: "chest", sets: 4, reps: "12-15", rest: 45 },
          { id: "r04_d1_e2", exerciseId: "ex_lib_06", name: "Dominadas", muscleGroup: "back", sets: 4, reps: "8-12", rest: 45 },
          { id: "r04_d1_e3", exerciseId: "ex_lib_21", name: "Tríceps en polea", muscleGroup: "triceps", sets: 3, reps: "15", rest: 30 },
        ],
      },
      {
        id: "r04_d2", name: "Día 2 — Lower HIIT", order: 2,
        exercises: [
          { id: "r04_d2_e1", exerciseId: "ex_lib_11", name: "Sentadilla", muscleGroup: "legs", sets: 4, reps: "15", rest: 45, weight: "50 kg" },
          { id: "r04_d2_e2", exerciseId: "ex_lib_16", name: "Hip thrust", muscleGroup: "glutes", sets: 4, reps: "15", rest: 45, weight: "50 kg" },
        ],
      },
      {
        id: "r04_d3", name: "Día 3 — Full Body HIIT", order: 3,
        exercises: [
          { id: "r04_d3_e1", exerciseId: "ex_lib_05", name: "Peso muerto", muscleGroup: "back", sets: 3, reps: "10", rest: 60, weight: "70 kg" },
          { id: "r04_d3_e2", exerciseId: "ex_lib_15", name: "Zancadas con mancuernas", muscleGroup: "legs", sets: 3, reps: "12 cada lado", rest: 45, weight: "16 kg" },
        ],
      },
    ],
  },
  {
    id: "routine_05",
    name: "Tonificación General",
    description: "Programa de tonificación muscular para nivel inicial, 3 días por semana.",
    objective: "hypertrophy",
    level: "beginner",
    weeksDuration: 8,
    daysPerWeek: 3,
    coachId: "coach_08",
    memberId: "mem_15",
    status: "active",
    createdAt: "2026-02-01",
    updatedAt: "2026-05-20",
    days: [
      {
        id: "r05_d1", name: "Día 1 — Tren Superior", order: 1,
        exercises: [
          { id: "r05_d1_e1", exerciseId: "ex_lib_02", name: "Press inclinado con mancuernas", muscleGroup: "chest", sets: 3, reps: "12-15", rest: 60, weight: "12 kg" },
          { id: "r05_d1_e2", exerciseId: "ex_lib_08", name: "Jalón al pecho", muscleGroup: "back", sets: 3, reps: "12-15", rest: 60 },
          { id: "r05_d1_e3", exerciseId: "ex_lib_10", name: "Elevaciones laterales", muscleGroup: "shoulders", sets: 3, reps: "15", rest: 45, weight: "6 kg" },
        ],
      },
      {
        id: "r05_d2", name: "Día 2 — Tren Inferior", order: 2,
        exercises: [
          { id: "r05_d2_e1", exerciseId: "ex_lib_12", name: "Prensa de piernas", muscleGroup: "legs", sets: 3, reps: "15", rest: 75 },
          { id: "r05_d2_e2", exerciseId: "ex_lib_17", name: "Patada de glúteo en polea", muscleGroup: "glutes", sets: 3, reps: "15 cada lado", rest: 45 },
          { id: "r05_d2_e3", exerciseId: "ex_lib_13", name: "Extensión de cuádriceps", muscleGroup: "legs", sets: 3, reps: "15", rest: 60 },
        ],
      },
      {
        id: "r05_d3", name: "Día 3 — Full Body", order: 3,
        exercises: [
          { id: "r05_d3_e1", exerciseId: "ex_lib_11", name: "Sentadilla", muscleGroup: "legs", sets: 3, reps: "12-15", rest: 75, weight: "20 kg" },
          { id: "r05_d3_e2", exerciseId: "ex_lib_01", name: "Press de banca", muscleGroup: "chest", sets: 3, reps: "12", rest: 75, weight: "25 kg" },
          { id: "r05_d3_e3", exerciseId: "ex_lib_18", name: "Curl con barra", muscleGroup: "biceps", sets: 3, reps: "12-15", rest: 60, weight: "15 kg" },
        ],
      },
    ],
  },
  {
    id: "routine_06",
    name: "Movilidad y Postura",
    description: "Programa de movilidad articular y corrección postural. 2 días a la semana.",
    objective: "mobility",
    level: "beginner",
    weeksDuration: 4,
    daysPerWeek: 2,
    coachId: "coach_03",
    status: "draft",
    createdAt: "2026-06-10",
    updatedAt: "2026-06-10",
    days: [
      {
        id: "r06_d1", name: "Día 1 — Movilidad Superior", order: 1,
        exercises: [
          { id: "r06_d1_e1", exerciseId: "ex_lib_10", name: "Elevaciones laterales", muscleGroup: "shoulders", sets: 2, reps: "15", rest: 30, weight: "4 kg", notes: "Control total del movimiento" },
          { id: "r06_d1_e2", exerciseId: "ex_lib_03", name: "Aperturas con mancuernas", muscleGroup: "chest", sets: 2, reps: "15", rest: 30, weight: "6 kg", notes: "Rango amplio y controlado" },
        ],
      },
      {
        id: "r06_d2", name: "Día 2 — Movilidad Inferior", order: 2,
        exercises: [
          { id: "r06_d2_e1", exerciseId: "ex_lib_15", name: "Zancadas con mancuernas", muscleGroup: "legs", sets: 2, reps: "12 cada lado", rest: 45, notes: "Sin peso, enfocarse en equilibrio" },
          { id: "r06_d2_e2", exerciseId: "ex_lib_14", name: "Curl de isquiotibiales", muscleGroup: "legs", sets: 2, reps: "15", rest: 45, notes: "Movimiento lento y controlado" },
        ],
      },
    ],
  },
];
