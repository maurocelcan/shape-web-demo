"use client";

import { useState } from "react";
import { SectionHero } from "@/components/ui/section-hero";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { SearchInput } from "@/components/ui/search-input";
import { DataTable, type DataColumn } from "@/components/ui/data-table";
import { DotBadge } from "@/components/ui/badge";
import { RowActions } from "@/components/ui/action-icon-button";
import { Pagination } from "@/components/ui/pagination";
import { CreateButton } from "@/components/ui/button";
import { ConfirmDeleteModal } from "@/components/ui/confirm-delete-modal";
import { ClassPreviewDrawer } from "@/features/classes/class-preview-drawer";
import { CreateClassWizard } from "@/features/classes/create-class-wizard";
import { useClassesStore } from "@/stores/classes-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useRoomsStore } from "@/stores/rooms-store";
import { useToastStore } from "@/stores/toast-store";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonListPage } from "@/components/loaders/skeleton";
import type { GymClass } from "@/types";
import { Clock, Users } from "lucide-react";

const FILTERS = [
  { value: "all", label: "Todas" },
  { value: "draft", label: "Borradores" },
  { value: "scheduled", label: "Programadas" },
  { value: "in_progress", label: "En curso" },
  { value: "completed", label: "Completadas" },
  { value: "cancelled", label: "Canceladas" },
];

const ITEMS_PER_PAGE = 8;

export default function ClassesPage() {
  const { classes, deleteClass } = useClassesStore();
  const coaches = useCoachesStore((s) => s.coaches);
  const branches = useBranchesStore((s) => s.branches);
  const rooms = useRoomsStore((s) => s.rooms);
  const show = useToastStore((s) => s.show);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<GymClass | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GymClass | null>(null);
  const { isLoading } = useSectionLoading("classes");

  if (isLoading) return <SkeletonListPage />;

  const openPreview = (c: GymClass) => { setSelected(c); setPreviewOpen(true); };
  const openDelete = (c: GymClass) => { setDeleteTarget(c); };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteClass(deleteTarget.id);
    show(`Clase "${deleteTarget.name}" eliminada`, "success");
    setDeleteTarget(null);
    if (selected?.id === deleteTarget.id) setPreviewOpen(false);
  };

  const getCoachName = (id?: string) => coaches.find((c) => c.id === id)?.name ?? "Sin instructor";
  const getBranchName = (id?: string) => branches.find((b) => b.id === id)?.name ?? "Sin sede";
  const getRoomName = (id?: string) => rooms.find((r) => r.id === id)?.name ?? "Sin salón";

  const filtered = classes.filter((c) => {
    const matchFilter = filter === "all" || c.status === filter;
    const matchSearch =
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      getCoachName(c.coachId).toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const columns: DataColumn<GymClass>[] = [
    {
      key: "class",
      header: "Clase",
      cell: (row) => (
        <div>
          <p className="text-[13px] font-semibold text-white">{row.name}</p>
          <p className="text-[11px] text-[#555570]">{getCoachName(row.coachId)}</p>
          <p className="text-[10px] text-[#3D3D40]">{getBranchName(row.branchId)} · {getRoomName(row.salonId)}</p>
        </div>
      ),
    },
    {
      key: "schedule",
      header: "Horario",
      cell: (row) => {
        if (!row.scheduledAt || row.status === "draft") {
          return (
            <div>
              <p className="text-[12px] text-white">Sin programar</p>
              <p className="text-[11px] text-[#555570]">Borrador</p>
            </div>
          );
        }
        const d = new Date(row.scheduledAt);
        return (
          <div>
            <p className="text-[12px] text-white">{d.toLocaleDateString("es-AR", { day: "2-digit", month: "short" })}</p>
            <p className="text-[11px] text-[#555570]">{d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })}</p>
          </div>
        );
      },
    },
    {
      key: "duration",
      header: "Duración",
      cell: (row) => (
        <span className="inline-flex items-center gap-1.5 text-[12px] text-[#8888AA]">
          <Clock className="h-3.5 w-3.5" />
          {row.durationMinutes} min
        </span>
      ),
    },
    {
      key: "cupos",
      header: "Cupos",
      cell: (row) => {
        const pct = Math.round((row.enrolled / row.capacity) * 100);
        const color = pct >= 100 ? "text-red-400" : pct >= 80 ? "text-yellow-400" : "text-[#44C8F5]";
        return (
          <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold ${color}`}>
            <Users className="h-3.5 w-3.5" />
            {row.enrolled}/{row.capacity}
          </span>
        );
      },
    },
    { key: "status", header: "Estado", cell: (row) => <DotBadge status={row.status} /> },
    {
      key: "actions",
      header: "",
      align: "right",
      width: "80px",
      cell: (row) => (
        <RowActions onView={() => openPreview(row)} onEdit={() => openPreview(row)} onDelete={() => openDelete(row)} />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <SectionHero
        eyebrow="GESTIÓN DE CLASES"
        title="CLASES"
        stats={[
          { value: classes.length, label: "CLASES" },
          { value: classes.filter((c) => c.status === "scheduled").length, label: "PROGRAMADAS" },
          { value: classes.filter((c) => c.status === "draft").length, label: "BORRADORES" },
        ]}
        action={<CreateButton onClick={() => setCreateOpen(true)}>Crear clase</CreateButton>}
      />

      <div className="flex items-center justify-between">
        <FilterTabs tabs={FILTERS} value={filter} onChange={(v) => { setFilter(v); setPage(1); }} />
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Buscar clase..." />
      </div>

      <DataTable columns={columns} data={paginated} keyExtractor={(r) => r.id}
        totalLabel={`Mostrando ${paginated.length} de ${filtered.length} clases`}
        empty={{ title: "Sin clases", description: "Aún no hay clases registradas." }}
        onRowClick={openPreview}
      />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} />

      <CreateClassWizard open={createOpen} onClose={() => setCreateOpen(false)} />

      <ClassPreviewDrawer
        gymClass={selected}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onEdit={(c) => { setSelected(c); setPreviewOpen(false); }}
        onDelete={openDelete}
      />

      <ConfirmDeleteModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`¿Eliminar clase "${deleteTarget?.name}"?`}
        description="Se eliminará la clase y sus reservas."
      />
    </div>
  );
}
