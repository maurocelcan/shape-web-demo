import type { Member } from "@/types";

export const mockMembers: Member[] = [
  // ── Shape Tandil — branch_01 ──────────────────────────────────────────────
  {
    id: "mem_01", name: "Sofía Martínez", email: "sofia.martinez@gmail.com", phone: "+54 249 400-1001",
    status: "active", membershipType: "Premium",
    coachId: "coach_01", branchId: "branch_01", chainId: "chain_01",
    joinedAt: "2024-03-15", lastVisit: "2026-06-14",
    fitnessGoal: "hypertrophy", level: "intermediate", gender: "female", routineId: "routine_01",
  },
  {
    id: "mem_02", name: "Juan Pérez", email: "juan.perez@gmail.com", phone: "+54 249 400-1002",
    status: "active", membershipType: "Standard",
    coachId: "coach_01", branchId: "branch_01", chainId: "chain_01",
    joinedAt: "2024-06-20", lastVisit: "2026-06-13",
    fitnessGoal: "weight_loss", level: "beginner", gender: "male",
  },
  {
    id: "mem_03", name: "Luciana Romero", email: "luciana.romero@gmail.com", phone: "+54 249 400-1003",
    status: "active", membershipType: "Premium",
    branchId: "branch_01", chainId: "chain_01",
    joinedAt: "2025-01-10", lastVisit: "2026-06-12",
    fitnessGoal: "wellness", level: "beginner", gender: "female",
  },
  // ── Shape Mar del Plata — branch_02 ──────────────────────────────────────
  {
    id: "mem_04", name: "Carlos Salgado", email: "carlos.salgado@gmail.com", phone: "+54 223 400-1004",
    status: "active", membershipType: "Standard",
    coachId: "coach_02", branchId: "branch_02", chainId: "chain_01",
    joinedAt: "2024-09-01", lastVisit: "2026-06-11",
    fitnessGoal: "strength", level: "advanced", gender: "male",
  },
  {
    id: "mem_05", name: "Mariana Blanco", email: "mariana.blanco@gmail.com", phone: "+54 223 400-1005",
    status: "active", membershipType: "VIP",
    coachId: "coach_02", branchId: "branch_02", chainId: "chain_01",
    joinedAt: "2023-11-15", lastVisit: "2026-06-15",
    fitnessGoal: "hypertrophy", level: "advanced", gender: "female", routineId: "routine_02",
  },
  // ── Shape Buenos Aires Centro — branch_03 ─────────────────────────────────
  {
    id: "mem_06", name: "Tomás Ríos", email: "tomas.rios@gmail.com", phone: "+54 11 4372-1006",
    status: "suspended", membershipType: "Standard",
    coachId: "coach_03", branchId: "branch_03", chainId: "chain_01",
    joinedAt: "2024-01-20", lastVisit: "2026-04-28",
    fitnessGoal: "rehabilitation", level: "beginner", gender: "male",
  },
  {
    id: "mem_07", name: "Vanesa Torres", email: "vanesa.torres@gmail.com", phone: "+54 11 4372-1007",
    status: "active", membershipType: "Premium",
    branchId: "branch_03", chainId: "chain_01",
    joinedAt: "2025-03-05", lastVisit: "2026-06-14",
    fitnessGoal: "wellness", level: "intermediate", gender: "female",
  },
  // ── Atlas Gym Palermo — branch_05 ─────────────────────────────────────────
  {
    id: "mem_08", name: "Federico López", email: "federico.lopez@gmail.com", phone: "+54 11 4832-1008",
    status: "active", membershipType: "Standard",
    coachId: "coach_04", branchId: "branch_05", chainId: "chain_02",
    joinedAt: "2024-07-10", lastVisit: "2026-06-10",
    fitnessGoal: "weight_loss", level: "beginner", gender: "male",
  },
  {
    id: "mem_09", name: "Camila Ortega", email: "camila.ortega@gmail.com", phone: "+54 11 4832-1009",
    status: "active", membershipType: "Premium",
    coachId: "coach_04", branchId: "branch_05", chainId: "chain_02",
    joinedAt: "2023-09-20", lastVisit: "2026-06-15",
    fitnessGoal: "endurance", level: "intermediate", gender: "female", routineId: "routine_03",
  },
  // ── Atlas Gym Belgrano — branch_06 ────────────────────────────────────────
  {
    id: "mem_10", name: "Sebastián Navarro", email: "sebastian.navarro@gmail.com", phone: "+54 11 4785-1010",
    status: "pending", membershipType: "Standard",
    coachId: "coach_05", branchId: "branch_06", chainId: "chain_02",
    joinedAt: "2026-06-01",
    fitnessGoal: "muscle_gain", level: "beginner", gender: "male",
  },
  {
    id: "mem_11", name: "Patricia Suárez", email: "patricia.suarez@gmail.com", phone: "+54 11 4785-1011",
    status: "active", membershipType: "VIP",
    branchId: "branch_06", chainId: "chain_02",
    joinedAt: "2023-06-15", lastVisit: "2026-06-13",
    fitnessGoal: "wellness", level: "intermediate", gender: "female",
  },
  // ── CoreFit Necochea — branch_08 ──────────────────────────────────────────
  {
    id: "mem_12", name: "Agustín Vera", email: "agustin.vera@gmail.com", phone: "+54 2262 40-1012",
    status: "active", membershipType: "Premium",
    coachId: "coach_06", branchId: "branch_08", chainId: "chain_03",
    joinedAt: "2024-02-01", lastVisit: "2026-06-14",
    fitnessGoal: "strength", level: "intermediate", gender: "male", routineId: "routine_04",
  },
  {
    id: "mem_13", name: "Daniela Morales", email: "daniela.morales@gmail.com", phone: "+54 2262 40-1013",
    status: "active", membershipType: "Standard",
    coachId: "coach_06", branchId: "branch_08", chainId: "chain_03",
    joinedAt: "2024-08-15", lastVisit: "2026-06-12",
    fitnessGoal: "weight_loss", level: "beginner", gender: "female",
  },
  // ── CoreFit Azul — branch_09 ──────────────────────────────────────────────
  {
    id: "mem_14", name: "Rodrigo Aguirre", email: "rodrigo.aguirre@gmail.com", phone: "+54 2281 40-1014",
    status: "inactive", membershipType: "Standard",
    coachId: "coach_07", branchId: "branch_09", chainId: "chain_03",
    joinedAt: "2023-10-10", lastVisit: "2026-03-15",
    fitnessGoal: "mobility", level: "beginner", gender: "male",
  },
  // ── Distrito Fitness Villa del Parque — branch_11 ─────────────────────────
  {
    id: "mem_15", name: "Natalia Ramos", email: "natalia.ramos@gmail.com", phone: "+54 11 4508-1015",
    status: "active", membershipType: "Premium",
    coachId: "coach_08", branchId: "branch_11", chainId: "chain_04",
    joinedAt: "2023-12-01", lastVisit: "2026-06-15",
    fitnessGoal: "hypertrophy", level: "beginner", gender: "female", routineId: "routine_05",
  },
  {
    id: "mem_16", name: "Diego Fuentes", email: "diego.fuentes@gmail.com", phone: "+54 11 4508-1016",
    status: "active", membershipType: "Standard",
    coachId: "coach_08", branchId: "branch_11", chainId: "chain_04",
    joinedAt: "2024-04-20", lastVisit: "2026-06-10",
    fitnessGoal: "endurance", level: "intermediate", gender: "male",
  },
];
