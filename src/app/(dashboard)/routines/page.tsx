"use client";

import { useState } from "react";
import { SectionHero } from "@/components/ui/section-hero";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { SearchInput } from "@/components/ui/search-input";
import { DataTable, type DataColumn } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { RowActions } from "@/components/ui/action-icon-button";
import { Pagination } from "@/components/ui/pagination";
import { CreateButton } from "@/components/ui/button";
import { ConfirmDeleteModal } from "@/components/ui/confirm-delete-modal";
import { RoutinePreviewDrawer } from "@/features/routines/routine-preview-drawer";
import { CreateRoutineWizard } from "@/features/routines/create-routine-wizard";
import { AssignRoutineModal } from "@/features/routines/assign-routine-modal";
import { useRoutinesStore } from "@/stores/routines-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useToastStore } from "@/stores/toast-store";
import { useAuthStore } from "@/stores/auth-store";
import { filterRoutinesForUser } from "@/lib/scope-filters";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/ui/access-denied";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonListPage } from "@/components/loaders/skeleton";
import type { Routine } from "@/types";
import { Dumbbell, Users } from "lucide-react";

const FILTERS = [
  { value: "all", label: "Todas" },
  { value: "strength", label: "Fuerza" },
  { value: "hypertrophy", label: "Hipertrofia" },
  { value: "cardio", label: "Cardio" },
  { value: "mobility", label: "Movilidad" },
  { value: "active", label: "Activas" },
  { value: "draft", label: "Borradores" },
];

const OBJECTIVE_LABELS: Record<string, string> = {
  strength: "Fuerza",
  hypertrophy: "Hipertrofia",
  cardio: "Cardio",
  mobility: "Movilidad",
  endurance: "Resistencia",
  general: "General",
};

const STATUS_VARIANT: Record<string, "success" | "warning" | "muted"> = {
  active: "success",
  draft: "warning",
  archived: "muted",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Activa",
  draft: "Borrador",
  archived: "Archivada",
};

const LEVEL_LABELS: Record<string, string> = {
  beginner: "Inicial",
  intermediate: "Intermedio",
  advanced: "Avanzado",
};

const ITEMS_PER_PAGE = 8;

export default function RoutinesPage() {
  const { routines, deleteRoutine } = useRoutinesStore();
  const coaches = useCoachesStore((s) => s.coaches);
  const branches = useBranchesStore((s) => s.branches);
  const show = useToastStore((s) => s.show);
  const user = useAuthStore((s) => s.user);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Routine | null>(null);
  const [selected, setSelected] = useState<Routine | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Routine | null>(null);
  const { isLoading } = useSectionLoading("routines");

  if (!user || !can(user, "routines:view")) return <AccessDenied />;
  if (isLoading) return <SkeletonListPage />;

  const scopedRoutines = filterRoutinesForUser(user, routines, branches);
  const canCreate = can(user, "routines:create");
  const canDelete = can(user, "routines:delete");

  const openPreview = (r: Routine) => { setSelected(r); setPreviewOpen(true); };
  const openEdit = (r: Routine) => { setPreviewOpen(false); setEditTarget(r); };
  const openAssign = (r: Routine) => { setSelected(r); setPreviewOpen(false); setAssignOpen(true); };
  const openDelete = (r: Routine) => { setDeleteTarget(r); };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteRoutine(deleteTarget.id);
    show(`Rutina "${deleteTarget.name}" eliminada`, "success");
    setDeleteTarget(null);
    if (selected?.id === deleteTarget.id) setPreviewOpen(false);
  };

  const getCoachName = (id: string) => coaches.find((c) => c.id === id)?.name ?? "—";

  const filtered = scopedRoutines.filter((r) => {
    const matchFilter =
      filter === "all" ||
      r.objective === filter ||
      r.status === filter;
    const matchSearch = !search || r.name.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const columns: DataColumn<Routine>[] = [
    {
      key: "routine",
      header: "Rutina",
      cell: (row) => (
        <div>
          <p className="text-[13px] font-semibold text-white">{row.name}</p>
          {row.description && (
            <p className="mt-0.5 max-w-xs truncate text-[11px] text-[#555570]">{row.description}</p>
          )}
        </div>
      ),
    },
    {
      key: "objective",
      header: "Objetivo",
      cell: (row) => <span className="text-[12px] text-[#8888AA]">{OBJECTIVE_LABELS[row.objective] ?? row.objective}</span>,
    },
    {
      key: "level",
      header: "Nivel",
      cell: (row) => <span className="text-[12px] text-[#8888AA]">{LEVEL_LABELS[row.level] ?? row.level}</span>,
    },
    {
      key: "days",
      header: "Días",
      cell: (row) => (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#44C8F5]/10 px-2.5 py-1 text-[11px] font-semibold text-[#44C8F5]">
          {row.days.length} días
        </span>
      ),
    },
    {
      key: "exercises",
      header: "Ejercicios",
      cell: (row) => {
        const total = row.days.reduce((acc, d) => acc + d.exercises.length, 0);
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9745F5]/10 px-2.5 py-1 text-[11px] font-semibold text-[#9745F5]">
            <Dumbbell className="h-3 w-3" />
            {total}
          </span>
        );
      },
    },
    {
      key: "coach",
      header: "Entrenador",
      cell: (row) => <span className="text-[12px] text-[#8888AA]">{getCoachName(row.coachId)}</span>,
    },
    {
      key: "assignment",
      header: "Asignación",
      cell: (row) => (
        row.memberId
          ? <Badge variant="primary"><Users className="h-3 w-3 mr-1" />Asignada</Badge>
          : <Badge variant="default">Plantilla</Badge>
      ),
    },
    {
      key: "status",
      header: "Estado",
      cell: (row) => (
        <Badge variant={STATUS_VARIANT[row.status] ?? "default"}>
          {STATUS_LABELS[row.status] ?? row.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      width: "80px",
      cell: (row) => (
        <RowActions onView={() => openPreview(row)} onEdit={can(user, "routines:update") ? () => openEdit(row) : undefined} onDelete={canDelete ? () => openDelete(row) : undefined} />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <SectionHero
        eyebrow="GESTIÓN DE RUTINAS"
        title="RUTINAS"
        stats={[
          { value: scopedRoutines.length, label: "RUTINAS" },
          { value: scopedRoutines.filter((r) => r.memberId).length, label: "ASIGNADAS" },
          { value: scopedRoutines.filter((r) => r.status === "active").length, label: "ACTIVAS" },
        ]}
        action={canCreate ? <CreateButton onClick={() => setCreateOpen(true)}>Crear rutina</CreateButton> : undefined}
      />

      <div className="flex items-center justify-between">
        <FilterTabs tabs={FILTERS} value={filter} onChange={(v) => { setFilter(v); setPage(1); }} />
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Buscar rutina..." />
      </div>

      <DataTable columns={columns} data={paginated} keyExtractor={(r) => r.id}
        totalLabel={`${filtered.length} rutinas`}
        empty={{ title: "Sin rutinas", description: "Aún no hay rutinas registradas." }}
        onRowClick={openPreview}
      />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} />

      <CreateRoutineWizard
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        mode="create"
      />
      <CreateRoutineWizard
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        mode="edit"
        initialData={editTarget ?? undefined}
      />

      <RoutinePreviewDrawer
        routine={selected}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onEdit={openEdit}
        onDelete={openDelete}
        onAssign={openAssign}
      />

      <AssignRoutineModal
        routine={selected}
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
      />

      <ConfirmDeleteModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`¿Eliminar rutina "${deleteTarget?.name}"?`}
        description="Se eliminará la rutina y sus días y ejercicios."
      />
    </div>
  );
}
