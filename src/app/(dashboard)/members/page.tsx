"use client";

import { useState } from "react";
import { Dumbbell } from "lucide-react";
import { SectionHero } from "@/components/ui/section-hero";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { SearchInput } from "@/components/ui/search-input";
import { DataTable, type DataColumn } from "@/components/ui/data-table";
import { DotBadge, Badge } from "@/components/ui/badge";
import { RowActions } from "@/components/ui/action-icon-button";
import { Avatar } from "@/components/ui/avatar";
import { Pagination } from "@/components/ui/pagination";
import { CreateButton } from "@/components/ui/button";
import { ConfirmDeleteModal } from "@/components/ui/confirm-delete-modal";
import { MemberPreviewDrawer } from "@/features/members/member-preview-drawer";
import { CreateMemberWizard } from "@/features/members/create-member-wizard";
import { EditMemberModal } from "@/features/members/edit-member-modal";
import { AdvancedFilterPanel, ActiveFilterChips, defaultAdvancedFilters } from "@/features/members/advanced-filter-panel";
import { BulkAssignRoutineModal } from "@/features/members/bulk-assign-routine-modal";
import type { MemberAdvancedFilters } from "@/features/members/advanced-filter-panel";
import { useMembersStore } from "@/stores/members-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useToastStore } from "@/stores/toast-store";
import { useAuthStore } from "@/stores/auth-store";
import { filterMembersForUser, filterBranchesForUser, filterCoachesForUser } from "@/lib/scope-filters";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/ui/access-denied";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonListPage } from "@/components/loaders/skeleton";
import type { Member } from "@/types";

const STATUS_FILTERS = [
  { value: "all", label: "Todos" },
  { value: "active", label: "Activos" },
  { value: "pending", label: "Pendientes" },
  { value: "inactive", label: "Inactivos" },
];

const PLAN_VARIANT: Record<string, "secondary" | "primary" | "default"> = {
  VIP: "secondary",
  Premium: "primary",
  Standard: "default",
};

const ITEMS_PER_PAGE = 8;

export default function MembersPage() {
  const { members, deleteMember } = useMembersStore();
  const branches = useBranchesStore((s) => s.branches);
  const coaches = useCoachesStore((s) => s.coaches);
  const show = useToastStore((s) => s.show);
  const user = useAuthStore((s) => s.user);

  // Status filter (tab row)
  const [filter, setFilter] = useState("all");
  // Advanced filters
  const [advancedFilters, setAdvancedFilters] = useState<MemberAdvancedFilters>(defaultAdvancedFilters);
  // Coach-role secondary filter
  const [coachFilter, setCoachFilter] = useState<"all" | "mine" | "unassigned">("all");
  // Search
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<Member | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);
  const [bulkAssignOpen, setBulkAssignOpen] = useState(false);

  const { isLoading } = useSectionLoading("members");

  if (!user || !can(user, "members:view")) return <AccessDenied />;
  if (isLoading) return <SkeletonListPage />;

  const scopedMembers = filterMembersForUser(user, members, branches);
  const scopedBranches = filterBranchesForUser(user, branches);
  const scopedCoaches = filterCoachesForUser(user, coaches, branches);
  const canCreate = can(user, "members:create");
  const canDelete = can(user, "members:delete");
  const canBulkAssign = can(user, "routines:assign");

  const isCoach = user.role === "coach";
  const myCoachId = isCoach && user.scope.type === "coach" ? user.scope.coachId : null;

  const openPreview = (m: Member) => { setSelected(m); setPreviewOpen(true); };
  const openEdit = (m: Member) => { setSelected(m); setPreviewOpen(false); setEditOpen(true); };
  const openDelete = (m: Member) => { setDeleteTarget(m); };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMember(deleteTarget.id);
    show(`Socio "${deleteTarget.name}" eliminado`, "success");
    setDeleteTarget(null);
    if (selected?.id === deleteTarget.id) setPreviewOpen(false);
  };

  const removeAdvancedFilter = (key: keyof MemberAdvancedFilters) =>
    setAdvancedFilters((prev) => ({ ...prev, [key]: "" }));

  const activeAdvancedCount = Object.values(advancedFilters).filter(Boolean).length;
  const hasAnyFilter = filter !== "all" || activeAdvancedCount > 0 || coachFilter !== "all";

  const filtered = scopedMembers.filter((m) => {
    const matchStatus = filter === "all" || m.status === filter;
    const matchSearch =
      !search ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase());
    const matchCoachRole =
      !myCoachId || coachFilter === "all"
        ? true
        : coachFilter === "mine" ? m.coachId === myCoachId : !m.coachId;
    // Advanced
    const af = advancedFilters;
    const matchGoal = !af.fitnessGoal || m.fitnessGoal === af.fitnessGoal;
    const matchLevel = !af.level || m.level === af.level;
    const matchType = !af.membershipType || m.membershipType === af.membershipType;
    const matchGender = !af.gender || m.gender === af.gender;
    const matchBranch = !af.branchId || m.branchId === af.branchId;
    const matchCoachAdv = !af.coachId || m.coachId === af.coachId;
    const matchRoutine =
      !af.routineStatus ? true : af.routineStatus === "with" ? !!m.routineId : !m.routineId;

    return matchStatus && matchSearch && matchCoachRole && matchGoal && matchLevel && matchType && matchGender && matchBranch && matchCoachAdv && matchRoutine;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const activeCount = scopedMembers.filter((m) => m.status === "active").length;

  // Unique membershipTypes from scoped members
  const membershipTypes = [...new Set(scopedMembers.map((m) => m.membershipType))].sort();

  const columns: DataColumn<Member>[] = [
    {
      key: "member",
      header: "Socio",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="text-[13px] font-semibold text-white">{row.name}</p>
            <p className="text-[11px] text-[#555570]">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "plan",
      header: "Plan",
      cell: (row) => (
        <Badge variant={PLAN_VARIANT[row.membershipType] ?? "default"}>{row.membershipType}</Badge>
      ),
    },
    {
      key: "coach",
      header: "Entrenador",
      cell: (row) => {
        const coach = row.coachId ? coaches.find((c) => c.id === row.coachId) : null;
        return coach
          ? <span className="text-[12px] text-white">{coach.name}</span>
          : <span className="text-[12px] text-[#3D3D40]">Sin entrenador</span>;
      },
    },
    {
      key: "lastVisit",
      header: "Último check-in",
      cell: (row) => <span className="text-[12px] text-[#555570]">{row.lastVisit ?? "—"}</span>,
    },
    {
      key: "joined",
      header: "Ingreso",
      cell: (row) => <span className="text-[12px] text-[#555570]">{row.joinedAt}</span>,
    },
    {
      key: "status",
      header: "Estado",
      cell: (row) => <DotBadge status={row.status} />,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      width: "80px",
      cell: (row) => (
        <RowActions
          onView={() => openPreview(row)}
          onEdit={can(user, "members:update") ? () => openEdit(row) : undefined}
          onDelete={canDelete ? () => openDelete(row) : undefined}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <SectionHero
        eyebrow="GESTIÓN DE SOCIOS"
        title="SOCIOS"
        stats={[
          { value: scopedMembers.length, label: "SOCIOS TOTALES" },
          { value: activeCount, label: "ACTIVOS" },
        ]}
        action={canCreate ? <CreateButton onClick={() => setCreateOpen(true)}>Agregar socio</CreateButton> : undefined}
      />

      {/* Filter bar */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <FilterTabs
            tabs={STATUS_FILTERS}
            value={filter}
            onChange={(v) => { setFilter(v); setPage(1); }}
          />
          <div className="ml-auto flex items-center gap-2">
            <SearchInput
              value={search}
              onChange={(v) => { setSearch(v); setPage(1); }}
              placeholder="Buscar socio..."
            />
            <AdvancedFilterPanel
              filters={advancedFilters}
              onChange={(f) => { setAdvancedFilters(f); setPage(1); }}
              onClear={() => { setAdvancedFilters(defaultAdvancedFilters); setPage(1); }}
              branches={scopedBranches}
              coaches={scopedCoaches}
              membershipTypes={membershipTypes}
            />
          </div>
        </div>

        {/* Coach role secondary filter */}
        {isCoach && (
          <div className="flex items-center gap-1.5">
            {(["all", "mine", "unassigned"] as const).map((val) => {
              const label = val === "all" ? "Todos" : val === "mine" ? "Mis alumnos" : "Sin entrenador";
              return (
                <button
                  key={val}
                  onClick={() => { setCoachFilter(val); setPage(1); }}
                  className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                    coachFilter === val
                      ? "bg-[#9745F5]/15 text-[#9745F5]"
                      : "text-[#555570] hover:text-white"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {/* Active advanced filter chips */}
        <ActiveFilterChips
          filters={advancedFilters}
          onRemove={(key) => { removeAdvancedFilter(key); setPage(1); }}
          branches={scopedBranches}
          coaches={scopedCoaches}
        />
      </div>

      {/* Bulk action bar */}
      {canBulkAssign && hasAnyFilter && filtered.length > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-[#9745F5]/25 bg-[#9745F5]/10 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#9745F5]/15">
              <Dumbbell className="h-3.5 w-3.5 text-[#9745F5]" />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-white">
                {filtered.length} {filtered.length === 1 ? "socio" : "socios"} en la selección actual
              </p>
              <p className="text-[11px] text-[#555570]">
                {filtered.filter((m) => !m.routineId).length} sin rutina ·{" "}
                {filtered.filter((m) => !!m.routineId).length} con rutina
              </p>
            </div>
          </div>
          <button
            onClick={() => setBulkAssignOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-[#9745F5] px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-[#8535E0] transition-colors"
          >
            <Dumbbell className="h-3.5 w-3.5" />
            Asignar rutina
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        data={paginated}
        keyExtractor={(r) => r.id}
        totalLabel={
          hasAnyFilter
            ? `${filtered.length} resultado${filtered.length !== 1 ? "s" : ""} con los filtros aplicados`
            : `Mostrando ${paginated.length} de ${filtered.length} socios`
        }
        empty={
          activeAdvancedCount > 0
            ? { title: "Sin resultados", description: "Ningún socio coincide con los filtros aplicados. Probá ajustando o limpiando los filtros." }
            : filter === "all" || !filter
            ? { title: "Sin socios", description: "Aún no hay socios registrados." }
            : { title: `Sin socios ${STATUS_FILTERS.find((f) => f.value === filter)?.label.toLowerCase() ?? filter}`, description: "No hay socios con este estado en este momento." }
        }
        onRowClick={openPreview}
      />

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        totalItems={filtered.length}
        itemsPerPage={ITEMS_PER_PAGE}
      />

      <CreateMemberWizard open={createOpen} onClose={() => setCreateOpen(false)} />

      <MemberPreviewDrawer
        member={selected}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onEdit={openEdit}
        onDelete={openDelete}
      />

      <EditMemberModal
        member={selected}
        open={editOpen}
        onClose={() => setEditOpen(false)}
      />

      <ConfirmDeleteModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`¿Eliminar a "${deleteTarget?.name}"?`}
        description="Se eliminará el socio y sus datos asociados."
      />

      <BulkAssignRoutineModal
        open={bulkAssignOpen}
        onClose={() => setBulkAssignOpen(false)}
        targetMembers={filtered}
      />
    </div>
  );
}
