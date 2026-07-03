"use client";

import { useState } from "react";
import { SectionHero } from "@/components/ui/section-hero";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { SearchInput } from "@/components/ui/search-input";
import { DataTable, type DataColumn } from "@/components/ui/data-table";
import { DotBadge } from "@/components/ui/badge";
import { RowActions } from "@/components/ui/action-icon-button";
import { Avatar } from "@/components/ui/avatar";
import { Pagination } from "@/components/ui/pagination";
import { CreateButton } from "@/components/ui/button";
import { ConfirmDeleteModal } from "@/components/ui/confirm-delete-modal";
import { CoachPreviewDrawer } from "@/features/coaches/coach-preview-drawer";
import { CreateCoachWizard } from "@/features/coaches/create-coach-wizard";
import { EditCoachModal } from "@/features/coaches/edit-coach-modal";
import { useCoachesStore } from "@/stores/coaches-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useToastStore } from "@/stores/toast-store";
import { useAuthStore } from "@/stores/auth-store";
import { filterCoachesForUser } from "@/lib/scope-filters";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/ui/access-denied";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonListPage } from "@/components/loaders/skeleton";
import type { Coach } from "@/types";
import { Users } from "lucide-react";

const FILTERS = [
  { value: "all", label: "Todos" },
  { value: "active", label: "Activos" },
  { value: "inactive", label: "Inactivos" },
];

const ITEMS_PER_PAGE = 8;

export default function CoachesPage() {
  const { coaches, deleteCoach } = useCoachesStore();
  const branches = useBranchesStore((s) => s.branches);
  const show = useToastStore((s) => s.show);
  const user = useAuthStore((s) => s.user);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<Coach | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Coach | null>(null);
  const { isLoading } = useSectionLoading("coaches");

  if (!user || !can(user, "coaches:view")) return <AccessDenied />;
  if (isLoading) return <SkeletonListPage />;

  const scopedCoaches = filterCoachesForUser(user, coaches, branches);
  const canCreate = can(user, "coaches:create");
  const canDelete = can(user, "coaches:delete");

  const openPreview = (c: Coach) => { setSelected(c); setPreviewOpen(true); };
  const openEdit = (c: Coach) => { setSelected(c); setPreviewOpen(false); setEditOpen(true); };
  const openDelete = (c: Coach) => { setDeleteTarget(c); };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteCoach(deleteTarget.id);
    show(`Entrenador "${deleteTarget.name}" eliminado`, "success");
    setDeleteTarget(null);
    if (selected?.id === deleteTarget.id) setPreviewOpen(false);
  };

  const filtered = scopedCoaches.filter((c) => {
    const matchFilter = filter === "all" || c.status === filter;
    const matchSearch =
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.specialty.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const columns: DataColumn<Coach>[] = [
    {
      key: "coach",
      header: "Entrenador",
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
    { key: "specialty", header: "Especialidad", cell: (row) => <span className="text-[12px] text-[#8888AA]">{row.specialty}</span> },
    { key: "phone", header: "Teléfono", cell: (row) => <span className="text-[12px] text-[#555570]">{row.phone}</span> },
    {
      key: "members",
      header: "Alumnos",
      cell: (row) => (
        <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-white">
          <Users className="h-3.5 w-3.5 text-[#555570]" />
          {row.membersCount}
        </span>
      ),
    },
    { key: "joined", header: "Ingreso", cell: (row) => <span className="text-[12px] text-[#555570]">{row.joinedAt}</span> },
    { key: "status", header: "Estado", cell: (row) => <DotBadge status={row.status} /> },
    {
      key: "actions",
      header: "",
      align: "right",
      width: "80px",
      cell: (row) => (
        <RowActions onView={() => openPreview(row)} onEdit={can(user, "coaches:update") ? () => openEdit(row) : undefined} onDelete={canDelete ? () => openDelete(row) : undefined} />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <SectionHero
        eyebrow="GESTIÓN DE ENTRENADORES"
        title="ENTRENADORES"
        stats={[
          { value: scopedCoaches.length, label: "ENTRENADORES" },
          { value: coaches.filter((c) => c.status === "active").length, label: "ACTIVOS" },
        ]}
        action={canCreate ? <CreateButton onClick={() => setCreateOpen(true)}>Agregar entrenador</CreateButton> : undefined}
      />

      <div className="flex items-center justify-between">
        <FilterTabs tabs={FILTERS} value={filter} onChange={(v) => { setFilter(v); setPage(1); }} />
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Buscar entrenador..." />
      </div>

      <DataTable columns={columns} data={paginated} keyExtractor={(r) => r.id}
        totalLabel={`Mostrando ${paginated.length} de ${filtered.length} entrenadores`}
        empty={filter === "all" || !filter
          ? { title: "Sin entrenadores", description: "Aún no hay entrenadores registrados." }
          : { title: `Sin entrenadores ${FILTERS.find(f => f.value === filter)?.label.toLowerCase() ?? filter}`, description: "No hay entrenadores con este estado en este momento." }
        }
        onRowClick={openPreview}
      />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} />

      <CreateCoachWizard open={createOpen} onClose={() => setCreateOpen(false)} />
      <CoachPreviewDrawer coach={selected} open={previewOpen} onClose={() => setPreviewOpen(false)} onEdit={openEdit} onDelete={openDelete} />
      <EditCoachModal coach={selected} open={editOpen} onClose={() => setEditOpen(false)} />
      <ConfirmDeleteModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`¿Eliminar a "${deleteTarget?.name}"?`}
        description="Se eliminará el entrenador de la plataforma."
      />
    </div>
  );
}
