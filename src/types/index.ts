// ─── Roles ───────────────────────────────────────────────────────────────────

export type RoleType =
  | "shape_super_admin"
  | "chain_admin"
  | "branch_admin"
  | "coach"
  | "finance_staff";

export type UserRole = RoleType;

export type SystemUserRole = "SUPER_ADMIN" | "ADMIN" | "COACH" | "STAFF" | "FINANCE";
export type SystemUserScope = "global" | "chain" | "branch";

// ─── Scope ───────────────────────────────────────────────────────────────────

export type UserScope =
  | { type: "global" }
  | { type: "chain"; chainIds: string[] }
  | { type: "branch"; chainIds: string[]; branchIds: string[] }
  | { type: "coach"; chainIds: string[]; branchIds: string[]; coachId: string };

// ─── Permissions ─────────────────────────────────────────────────────────────

export type Permission =
  | "dashboard:view"
  | "chains:view"    | "chains:create"    | "chains:update"    | "chains:delete"
  | "branches:view"  | "branches:create"  | "branches:update"  | "branches:delete"
  | "users:view"     | "users:create"     | "users:update"     | "users:delete"
  | "members:view"   | "members:create"   | "members:update"   | "members:delete"
  | "coaches:view"   | "coaches:create"   | "coaches:update"   | "coaches:delete"
  | "classes:view"   | "classes:create"   | "classes:update"   | "classes:delete"
  | "routines:view"  | "routines:create"  | "routines:update"  | "routines:assign" | "routines:delete"
  | "membershipPlans:view" | "membershipPlans:create" | "membershipPlans:update" | "membershipPlans:delete"
  | "payments:view"  | "payments:create"  | "payments:update"  | "payments:delete"
  | "analytics:view";

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: RoleType;
  scope: UserScope;
  permissions: Permission[];
  avatarUrl?: string;
  initials?: string;
  branchId?: string;
  chainId?: string;
}

// ─── System User (backoffice access) ─────────────────────────────────────────

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: SystemUserRole;
  scope: SystemUserScope;
  chainId?: string;
  branchId?: string;
  status: "active" | "inactive" | "pending";
  lastAccess?: string;
  invitedAt?: string;
}

// ─── Common ──────────────────────────────────────────────────────────────────

export type Status = "active" | "inactive" | "pending" | "suspended";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  data: T;
  meta?: PaginationMeta;
  message?: string;
}

// ─── Member ──────────────────────────────────────────────────────────────────

export type FitnessGoal =
  | "muscle_gain"
  | "weight_loss"
  | "strength"
  | "hypertrophy"
  | "endurance"
  | "mobility"
  | "rehabilitation"
  | "wellness"
  | "performance"
  | "maintenance"
  | "other";

export type MemberLevel = "beginner" | "intermediate" | "advanced";

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  status: Status;
  membershipType: string;
  coachId?: string;
  branchId: string;
  chainId?: string;
  joinedAt: string;
  lastVisit?: string;
  fitnessGoal?: FitnessGoal;
  level?: MemberLevel;
  routineId?: string;
  birthDate?: string;
  gender?: "male" | "female" | "other";
}

// ─── Coach ───────────────────────────────────────────────────────────────────

export interface Coach {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  status: Status;
  specialty: string;
  branchId: string;
  branchIds?: string[];
  chainId?: string;
  membersCount: number;
  joinedAt: string;
  bio?: string;
  experience?: number;
  certifications?: string[];
}

// ─── Exercise Library ─────────────────────────────────────────────────────────

export type ExerciseType = "strength" | "cardio" | "mobility" | "warmup" | "stretch";
export type MuscleGroup =
  | "chest"
  | "back"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "legs"
  | "glutes"
  | "core"
  | "full_body"
  | "cardio";

export interface ExerciseLibraryItem {
  id: string;
  name: string;
  muscleGroup?: MuscleGroup;
  type?: ExerciseType;
  equipment?: string;
  description?: string;
  defaultSets: number;
  defaultReps: string;
  defaultRest: number;
}

// ─── Routine ─────────────────────────────────────────────────────────────────

export type RoutineObjective =
  | "strength"
  | "hypertrophy"
  | "cardio"
  | "mobility"
  | "endurance"
  | "general";

export type RoutineLevel = "beginner" | "intermediate" | "advanced";
export type RoutineStatus = "active" | "draft" | "archived";

export interface RoutineExercise {
  id: string;
  exerciseId: string;
  dayId?: string;
  order?: number;
  name: string;
  muscleGroup?: MuscleGroup;
  configType?: ExerciseConfigType;
  prescriptionType?: PrescriptionType;
  sets: number;
  reps: string;
  weight?: string;
  time?: string;
  durationSeconds?: number;
  rounds?: number;
  workTime?: string;
  restTime?: string;
  rest: number;
  restSeconds?: number;
  notes?: string;
}

export interface RoutineDay {
  id: string;
  name: string;
  order: number;
  exercises: RoutineExercise[];
}

export interface Routine {
  id: string;
  name: string;
  description?: string;
  objective: RoutineObjective;
  level: RoutineLevel;
  weeksDuration: number;
  daysPerWeek: number;
  coachId: string;
  memberId?: string;
  days: RoutineDay[];
  status: RoutineStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── Class ───────────────────────────────────────────────────────────────────

export type ClassType =
  | "functional"
  | "spinning"
  | "musculacion"
  | "yoga"
  | "pilates"
  | "boxeo"
  | "hiit"
  | "crossfit"
  | "otro";

export type ClassLevel = "beginner" | "intermediate" | "advanced";

export interface GymClass {
  id: string;
  name: string;
  description?: string;
  type?: ClassType;
  level?: ClassLevel;
  coachId?: string;
  chainId?: string;
  branchId?: string;
  salonId?: string;
  capacity: number;
  enrolled: number;
  scheduledAt: string;
  durationMinutes: number;
  status: "draft" | "scheduled" | "in_progress" | "completed" | "cancelled";
  waitlist?: boolean;
  requiresBooking?: boolean;
  recurrence?: "none" | "daily" | "weekly" | "custom";
  recurrenceDays?: string[];
  recurrenceEndDate?: string;
}

// ─── Payment ─────────────────────────────────────────────────────────────────

export type PaymentStatus = "paid" | "pending" | "overdue" | "cancelled";
export type PaymentMethod = "cash" | "card" | "transfer" | "mercadopago" | "other";
export type PaymentType =
  | "membership"
  | "enrollment"
  | "manual_adjustment"
  | "partial_payment"
  | "other";

export interface Payment {
  id: string;
  memberId: string;
  memberName: string;
  amount: number;
  membershipType: string;
  membershipPlanId?: string;
  type?: PaymentType;
  currency?: string;
  manualAdjustmentReason?: string;
  status: PaymentStatus;
  dueDate: string;
  paidAt?: string;
  branchId: string;
  chainId?: string;
  method?: PaymentMethod;
  notes?: string;
}

// ─── Branch ──────────────────────────────────────────────────────────────────

export interface BranchSalon {
  id: string;
  name: string;
  capacity: number;
  type: "musculacion" | "funcional" | "spinning" | "yoga" | "otro";
}

export type DayOfWeek = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

export interface TimeSlot { open: string; close: string }

export interface DaySchedule {
  day: DayOfWeek;
  isOpen: boolean;
  slots: TimeSlot[];
}

export type RoomType = "musculacion" | "clases" | "mixto" | "cardio" | "funcional" | "stretching";
export type RoomStatus = "active" | "inactive" | "maintenance";

export const TRAINING_FOCUS_OPTIONS = [
  "Pecho", "Espalda", "Piernas", "Glúteos", "Hombros",
  "Bíceps", "Tríceps", "Abdomen", "Cardio", "Movilidad", "Funcional", "Full body",
] as const;

export interface Room {
  id: string;
  branchId: string;
  name: string;
  type: RoomType;
  description?: string;
  trainingFocus: string[];
  capacity: number;
  capacityByGroup?: Record<string, number>;
  status: RoomStatus;
  assignedClassIds?: string[];
  assignedCoachIds?: string[];
  createdAt: string;
}

export type ChainType = "nacional" | "regional" | "independiente" | "franquicia";

export interface Branch {
  id: string;
  name: string;
  address: string;
  city: string;
  province?: string;
  country?: string;
  phone: string;
  email?: string;
  chainId: string;
  status: Status;
  membersCount: number;
  coachesCount: number;
  capacity: number;
  createdAt: string;
  openingHours?: string;
  openingSchedule?: DaySchedule[];
  activeDays?: string[];
  services?: string[];
  salons?: BranchSalon[];
}

// ─── Chain ───────────────────────────────────────────────────────────────────

export interface Chain {
  id: string;
  name: string;
  logoUrl?: string;
  branchesCount: number;
  totalMembers: number;
  status: Status;
  createdAt: string;
  legalName?: string;
  contactEmail?: string;
  contactPhone?: string;
  city?: string;
  country?: string;
}

// ─── Coach (multi-branch support) ─────────────────────────────────────────────
// branchIds is added for multi-branch assignment; branchId kept for compat
// (The Coach interface above already has branchId; we extend it inline here)

// ─── Membership ───────────────────────────────────────────────────────────────

export interface Membership {
  id: string;
  name: string;
  price: number;
  periodicity: "monthly" | "quarterly" | "annual";
  features: string[];
}

// ─── Membership Plan (full entity) ───────────────────────────────────────────

export type BillingPeriod =
  | "monthly"
  | "quarterly"
  | "biannual"
  | "annual"
  | "single_class"
  | "daily_pass";

export interface MembershipPlan {
  id: string;
  name: string;
  description?: string;
  chainId: string;
  branchId?: string;
  price: number;
  currency: string;
  billingPeriod: BillingPeriod;
  status: "active" | "inactive" | "draft";
  benefits?: string[];
  createdAt: string;
}

// ─── Exercise config type ─────────────────────────────────────────────────────

export type ExerciseConfigType = "sets_reps" | "time" | "circuit" | "free";
export type PrescriptionType = "reps" | "time" | "mixed";

// ─── Routine Assignment ──────────────────────────────────────────────────────

export type RoutineAssignmentStatus =
  | "active"
  | "scheduled"
  | "completed"
  | "paused"
  | "cancelled";

export interface RoutineAssignment {
  id: string;
  routineId: string;
  memberId: string;
  assignedByCoachId?: string;
  startDate?: string;
  endDate?: string;
  status: RoutineAssignmentStatus;
  notes?: string;
  createdAt: string;
}

// ─── Member–Coach Assignment ──────────────────────────────────────────────────

export type CoachAssignmentRole =
  | "primary"
  | "secondary"
  | "routine_assignee"
  | "class_coach"
  | "nutrition"
  | "other";

export type CoachAssignmentSource =
  | "manual"
  | "routine_assignment"
  | "class_booking"
  | "system";

export interface MemberCoachAssignment {
  id: string;
  memberId: string;
  coachId: string;
  role: CoachAssignmentRole;
  source: CoachAssignmentSource;
  startDate?: string;
  endDate?: string;
  status: "active" | "inactive";
}

// ─── Metric ──────────────────────────────────────────────────────────────────

export interface MetricCard {
  id: string;
  label: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  trend?: "up" | "down" | "neutral";
  icon?: string;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  secondary?: number;
}
