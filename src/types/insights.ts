import type {
  AuthUser,
  Branch,
  Coach,
  GymClass,
  Member,
  MembershipPlan,
  Payment,
  RoleType,
  Room,
  Routine,
  RoutineAssignment,
} from "@/types";
import type { ChainEntry } from "@/data/mock-chains";

export type InsightSeverity = "critical" | "warning" | "opportunity" | "info" | "success";

export type InsightCategory =
  | "payments"
  | "members"
  | "classes"
  | "routines"
  | "coaches"
  | "branches"
  | "chains"
  | "membershipPlans"
  | "capacity"
  | "retention"
  | "operations"
  | "growth"
  | "ai";

export type InsightContextType =
  | "dashboard"
  | "chain"
  | "branch"
  | "member"
  | "coach"
  | "class"
  | "routine"
  | "membershipPlan"
  | "payment";

export type InsightSource = "rule" | "ai_mock" | "ai";

export type InsightActionType = "navigate" | "openDrawer" | "openModal" | "runAction";

export type Insight = {
  id: string;
  title: string;
  description: string;
  severity: InsightSeverity;
  category: InsightCategory;
  contextType: InsightContextType;
  entityId?: string;
  priority: number;
  roleVisibility: RoleType[];
  source: InsightSource;
  scope?: {
    chainIds?: string[];
    branchIds?: string[];
    memberIds?: string[];
    coachIds?: string[];
  };
  metric?: {
    label: string;
    value: string | number;
    trend?: "up" | "down" | "neutral";
  };
  action?: {
    label: string;
    href?: string;
    type?: InsightActionType;
    payload?: Record<string, unknown>;
  };
  evidence?: Array<{
    label: string;
    value: string | number;
  }>;
  createdAt: string;
  dismissed?: boolean;
  reviewed?: boolean;
};

export type InsightsData = {
  chains: ChainEntry[];
  branches: Branch[];
  members: Member[];
  coaches: Coach[];
  classes: GymClass[];
  routines: Routine[];
  payments: Payment[];
  membershipPlans: MembershipPlan[];
  routineAssignments: RoutineAssignment[];
  rooms: Room[];
};

export type InsightContextInput = {
  currentUser: AuthUser;
  contextType: InsightContextType;
  entityId?: string;
  activeTab?: string;
  data: InsightsData;
};
