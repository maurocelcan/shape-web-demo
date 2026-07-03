import type { Room } from "@/types";

export const mockRooms: Room[] = [
  // ── branch_01 — Shape Tandil ──────────────────────────────────────────────
  {
    id: "room_01a", branchId: "branch_01", name: "Sala de Musculación",
    type: "musculacion", trainingFocus: ["Pecho", "Espalda", "Hombros", "Piernas", "Bíceps", "Tríceps"],
    capacity: 60, status: "active", assignedClassIds: ["class_09"], assignedCoachIds: ["coach_01"], createdAt: "2019-08-15",
  },
  {
    id: "room_01b", branchId: "branch_01", name: "Sala de Clases Grupales",
    type: "clases", trainingFocus: ["Cardio", "Funcional", "Full body"],
    capacity: 25, status: "active", createdAt: "2019-08-15",
  },
  // ── branch_02 — Shape Mar del Plata ───────────────────────────────────────
  {
    id: "room_02a", branchId: "branch_02", name: "Musculación Principal",
    type: "musculacion", trainingFocus: ["Pecho", "Espalda", "Piernas", "Glúteos"],
    capacity: 80, status: "active", createdAt: "2020-03-10",
  },
  {
    id: "room_02b", branchId: "branch_02", name: "CrossFit Box",
    type: "funcional", trainingFocus: ["Funcional", "Cardio", "Full body"],
    capacity: 20, status: "active", assignedClassIds: ["class_01", "class_07"], assignedCoachIds: ["coach_02"], createdAt: "2020-06-01",
  },
  // ── branch_03 — Shape Buenos Aires Centro ─────────────────────────────────
  {
    id: "room_03a", branchId: "branch_03", name: "Sala Principal",
    type: "musculacion", trainingFocus: ["Pecho", "Espalda", "Hombros", "Piernas", "Abdomen"],
    capacity: 100, status: "active", createdAt: "2018-01-20",
  },
  {
    id: "room_03b", branchId: "branch_03", name: "Studio Yoga & Pilates",
    type: "clases", trainingFocus: ["Movilidad"],
    capacity: 15, status: "active", assignedClassIds: ["class_03", "class_08"], assignedCoachIds: ["coach_03"], createdAt: "2018-03-01",
  },
  // ── branch_05 — Atlas Gym Palermo ─────────────────────────────────────────
  {
    id: "room_05a", branchId: "branch_05", name: "Sala de Pesas",
    type: "musculacion", trainingFocus: ["Pecho", "Espalda", "Piernas", "Hombros"],
    capacity: 70, status: "active", createdAt: "2020-09-01",
  },
  {
    id: "room_05b", branchId: "branch_05", name: "Sala Funcional",
    type: "funcional", trainingFocus: ["Funcional", "Abdomen", "Full body"],
    capacity: 18, status: "active", assignedClassIds: ["class_04", "class_11"], assignedCoachIds: ["coach_04"], createdAt: "2020-09-01",
  },
  // ── branch_08 — CoreFit Necochea ──────────────────────────────────────────
  {
    id: "room_08a", branchId: "branch_08", name: "Sala Principal",
    type: "mixto", trainingFocus: ["Funcional", "Cardio", "Full body", "Abdomen"],
    capacity: 40, status: "active", assignedClassIds: ["class_05", "class_12"], assignedCoachIds: ["coach_06"], createdAt: "2021-02-10",
  },
  {
    id: "room_08b", branchId: "branch_08", name: "Ring de Boxeo",
    type: "clases", trainingFocus: ["Cardio"],
    capacity: 12, status: "active", createdAt: "2021-06-01",
  },
];
