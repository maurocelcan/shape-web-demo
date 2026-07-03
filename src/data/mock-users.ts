import type { AuthUser } from "@/types";
import { getPermissionsForRole } from "@/lib/permissions";

export interface MockUserProfile extends AuthUser {
  key: string;
  initials: string;
  description: string;
  scopeLabel: string;
}

export const mockUsers: Record<string, MockUserProfile> = {
  superAdmin: {
    key: "superAdmin",
    id: "user_super_admin",
    name: "Shape Global",
    email: "superadmin@shape.com",
    role: "shape_super_admin",
    scope: { type: "global" },
    permissions: getPermissionsForRole("shape_super_admin"),
    initials: "SG",
    description: "Acceso total a todas las cadenas y sedes",
    scopeLabel: "Global",
  },

  chainAdmin: {
    key: "chainAdmin",
    id: "user_chain_admin",
    name: "Valentina Ríos",
    email: "valentina@shape.com",
    role: "chain_admin",
    scope: { type: "chain", chainIds: ["chain_01"] },
    permissions: getPermissionsForRole("chain_admin"),
    initials: "VR",
    description: "Gestiona Shape Fitness completa — sedes, socios, pagos y más",
    scopeLabel: "Shape Fitness",
    chainId: "chain_01",
  },

  branchAdmin: {
    key: "branchAdmin",
    id: "user_branch_admin",
    name: "Martín Silva",
    email: "martin@shape.com",
    role: "branch_admin",
    scope: { type: "branch", chainIds: ["chain_01"], branchIds: ["branch_01"] },
    permissions: getPermissionsForRole("branch_admin"),
    initials: "MS",
    description: "Gestiona Shape Tandil — socios, clases, rutinas y pagos",
    scopeLabel: "Shape Tandil",
    branchId: "branch_01",
    chainId: "chain_01",
  },

  coach: {
    key: "coach",
    id: "user_coach",
    name: "Diego Castro",
    email: "diego@corefit.com.ar",
    role: "coach",
    scope: {
      type: "coach",
      chainIds: ["chain_03"],
      branchIds: ["branch_08"],
      coachId: "coach_06",
    },
    permissions: getPermissionsForRole("coach"),
    initials: "DC",
    description: "Entrena en CoreFit Necochea — HIIT, boxeo y alumnos",
    scopeLabel: "CoreFit Necochea",
    branchId: "branch_08",
    chainId: "chain_03",
  },

  financeStaff: {
    key: "financeStaff",
    id: "user_finance",
    name: "Lucía Torres",
    email: "finanzas@shape.com",
    role: "finance_staff",
    scope: { type: "chain", chainIds: ["chain_01"] },
    permissions: getPermissionsForRole("finance_staff"),
    initials: "LT",
    description: "Gestiona pagos, membresías y reportes de Shape Fitness",
    scopeLabel: "Shape Fitness",
    chainId: "chain_01",
  },
};

export const mockUsersList: MockUserProfile[] = Object.values(mockUsers);

export const defaultMockUser: AuthUser | null = null;
