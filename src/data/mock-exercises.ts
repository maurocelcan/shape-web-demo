import type { ExerciseLibraryItem } from "@/types";

export const mockExercises: ExerciseLibraryItem[] = [
  // Chest
  { id: "ex_lib_01", name: "Press de banca", muscleGroup: "chest", type: "strength", equipment: "Barra", defaultSets: 4, defaultReps: "8-10", defaultRest: 90 },
  { id: "ex_lib_02", name: "Press inclinado con mancuernas", muscleGroup: "chest", type: "strength", equipment: "Mancuernas", defaultSets: 3, defaultReps: "10-12", defaultRest: 75 },
  { id: "ex_lib_03", name: "Aperturas con mancuernas", muscleGroup: "chest", type: "strength", equipment: "Mancuernas", defaultSets: 3, defaultReps: "12-15", defaultRest: 60 },
  { id: "ex_lib_04", name: "Fondos en paralelas", muscleGroup: "chest", type: "strength", equipment: "Paralelas", defaultSets: 3, defaultReps: "10-12", defaultRest: 75 },
  // Back
  { id: "ex_lib_05", name: "Peso muerto", muscleGroup: "back", type: "strength", equipment: "Barra", defaultSets: 4, defaultReps: "5-6", defaultRest: 120 },
  { id: "ex_lib_06", name: "Dominadas", muscleGroup: "back", type: "strength", equipment: "Barra dominadas", defaultSets: 4, defaultReps: "8-10", defaultRest: 90 },
  { id: "ex_lib_07", name: "Remo con barra", muscleGroup: "back", type: "strength", equipment: "Barra", defaultSets: 4, defaultReps: "8-10", defaultRest: 90 },
  { id: "ex_lib_08", name: "Jalón al pecho", muscleGroup: "back", type: "strength", equipment: "Polea", defaultSets: 3, defaultReps: "10-12", defaultRest: 75 },
  // Shoulders
  { id: "ex_lib_09", name: "Press militar", muscleGroup: "shoulders", type: "strength", equipment: "Barra", defaultSets: 4, defaultReps: "8-10", defaultRest: 90 },
  { id: "ex_lib_10", name: "Elevaciones laterales", muscleGroup: "shoulders", type: "strength", equipment: "Mancuernas", defaultSets: 3, defaultReps: "12-15", defaultRest: 60 },
  // Legs
  { id: "ex_lib_11", name: "Sentadilla", muscleGroup: "legs", type: "strength", equipment: "Barra", defaultSets: 4, defaultReps: "8-10", defaultRest: 120 },
  { id: "ex_lib_12", name: "Prensa de piernas", muscleGroup: "legs", type: "strength", equipment: "Máquina", defaultSets: 4, defaultReps: "10-12", defaultRest: 90 },
  { id: "ex_lib_13", name: "Extensión de cuádriceps", muscleGroup: "legs", type: "strength", equipment: "Máquina", defaultSets: 3, defaultReps: "12-15", defaultRest: 60 },
  { id: "ex_lib_14", name: "Curl de isquiotibiales", muscleGroup: "legs", type: "strength", equipment: "Máquina", defaultSets: 3, defaultReps: "12-15", defaultRest: 60 },
  { id: "ex_lib_15", name: "Zancadas con mancuernas", muscleGroup: "legs", type: "strength", equipment: "Mancuernas", defaultSets: 3, defaultReps: "12 cada lado", defaultRest: 75 },
  // Glutes
  { id: "ex_lib_16", name: "Hip thrust", muscleGroup: "glutes", type: "strength", equipment: "Banco + Barra", defaultSets: 4, defaultReps: "10-12", defaultRest: 90 },
  { id: "ex_lib_17", name: "Patada de glúteo en polea", muscleGroup: "glutes", type: "strength", equipment: "Polea", defaultSets: 3, defaultReps: "15 cada lado", defaultRest: 60 },
  // Biceps
  { id: "ex_lib_18", name: "Curl con barra", muscleGroup: "biceps", type: "strength", equipment: "Barra", defaultSets: 3, defaultReps: "10-12", defaultRest: 60 },
  { id: "ex_lib_19", name: "Curl alternado con mancuernas", muscleGroup: "biceps", type: "strength", equipment: "Mancuernas", defaultSets: 3, defaultReps: "12 cada lado", defaultRest: 60 },
  // Triceps
  { id: "ex_lib_20", name: "Press francés", muscleGroup: "triceps", type: "strength", equipment: "Barra", defaultSets: 3, defaultReps: "10-12", defaultRest: 60 },
  { id: "ex_lib_21", name: "Extensión en polea alta", muscleGroup: "triceps", type: "strength", equipment: "Polea", defaultSets: 3, defaultReps: "12-15", defaultRest: 60 },
  // Core
  { id: "ex_lib_22", name: "Plancha frontal", muscleGroup: "core", type: "strength", defaultSets: 3, defaultReps: "40 seg", defaultRest: 45 },
  { id: "ex_lib_23", name: "Crunch abdominal", muscleGroup: "core", type: "strength", defaultSets: 3, defaultReps: "20", defaultRest: 45 },
  { id: "ex_lib_24", name: "Rueda abdominal", muscleGroup: "core", type: "strength", equipment: "Rueda", defaultSets: 3, defaultReps: "10-12", defaultRest: 60 },
  // Cardio
  { id: "ex_lib_25", name: "Burpees", muscleGroup: "full_body", type: "cardio", defaultSets: 5, defaultReps: "30 seg", defaultRest: 30 },
  { id: "ex_lib_26", name: "Sprint en cinta", muscleGroup: "cardio", type: "cardio", equipment: "Cinta", defaultSets: 8, defaultReps: "20 seg", defaultRest: 40 },
  { id: "ex_lib_27", name: "Box Jumps", muscleGroup: "legs", type: "cardio", equipment: "Cajón", defaultSets: 4, defaultReps: "10", defaultRest: 60 },
  { id: "ex_lib_28", name: "Mountain Climbers", muscleGroup: "full_body", type: "cardio", defaultSets: 4, defaultReps: "30 seg", defaultRest: 30 },
  // Full body / CrossFit
  { id: "ex_lib_29", name: "Snatch", muscleGroup: "full_body", type: "strength", equipment: "Barra", defaultSets: 5, defaultReps: "3", defaultRest: 120 },
  { id: "ex_lib_30", name: "Clean & Jerk", muscleGroup: "full_body", type: "strength", equipment: "Barra", defaultSets: 5, defaultReps: "3", defaultRest: 120 },
  { id: "ex_lib_31", name: "Kettlebell Swing", muscleGroup: "full_body", type: "strength", equipment: "Kettlebell", defaultSets: 4, defaultReps: "15", defaultRest: 60 },
  { id: "ex_lib_32", name: "Turkish Get-Up", muscleGroup: "full_body", type: "mobility", equipment: "Kettlebell", defaultSets: 3, defaultReps: "5 cada lado", defaultRest: 90 },
  // Warmup / Mobility
  { id: "ex_lib_33", name: "Movilidad de cadera", muscleGroup: "glutes", type: "warmup", defaultSets: 2, defaultReps: "10 cada lado", defaultRest: 30 },
  { id: "ex_lib_34", name: "Rotación de hombros", muscleGroup: "shoulders", type: "warmup", defaultSets: 2, defaultReps: "10 cada lado", defaultRest: 30 },
  { id: "ex_lib_35", name: "Foam roller espalda", muscleGroup: "back", type: "stretch", equipment: "Foam roller", defaultSets: 1, defaultReps: "60 seg", defaultRest: 0 },
];

export const MUSCLE_GROUP_LABELS: Record<string, string> = {
  chest: "Pecho",
  back: "Espalda",
  shoulders: "Hombros",
  biceps: "Bíceps",
  triceps: "Tríceps",
  legs: "Piernas",
  glutes: "Glúteos",
  core: "Core",
  full_body: "Cuerpo completo",
  cardio: "Cardio",
};

export const EXERCISE_TYPE_LABELS: Record<string, string> = {
  strength: "Fuerza",
  cardio: "Cardio",
  mobility: "Movilidad",
  warmup: "Calentamiento",
  stretch: "Elongación",
};
