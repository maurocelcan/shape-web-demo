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
import { CreateChainWizard } from "@/features/chains/create-chain-wizard";
import { ChainPreviewDrawer } from "@/features/chains/chain-preview-drawer";
import { useChainsStore } from "@/stores/chains-store";
import { useToastStore } from "@/stores/toast-store";
import { useAuthStore } from "@/stores/auth-store";
import { filterChainsForUser, canAccessChain } from "@/lib/scope-filters";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/ui/access-denied";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonListPage } from "@/components/loaders/skeleton";
import type { ChainEntry } from "@/data/mock-chains";
import { MapPin } from "lucide-react";

const FILTERS = [
  { value: "all", label: "Todos" },
  { value: "active", label: "Activos" },
  { value: "inactive", label: "Inactivos" },
];

const ITEMS_PER_PAGE = 8;

export default function ChainsPage() {
  const { chains, deleteChain } = useChainsStore();
  const show = useToastStore((s) => s.show);
  const user = useAuthStore((s) => s.user);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<ChainEntry | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ChainEntry | null>(null);
  const { isLoading } = useSectionLoading("chains");

  if (!user || !can(user, "chains:view")) return <AccessDenied />;
  if (isLoading) return <SkeletonListPage />;

  const scopedChains = filterChainsForUser(user, chains);
  const canCreate = can(user, "chains:create");
  const canDelete = can(user, "chains:delete");

  const openPreview = (chain: ChainEntry) => { setSelected(chain); setPreviewOpen(true); };
  const openEdit = (chain: ChainEntry) => { setSelected(chain); setPreviewOpen(false); setEditOpen(true); };
  const openDelete = (chain: ChainEntry) => { setDeleteTarget(chain); };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteChain(deleteTarget.id);
    show(`Cadena "${deleteTarget.name}" eliminada`, "success");
    setDeleteTarget(null);
    if (selected?.id === deleteTarget.id) setPreviewOpen(false);
  };

  const filtered = scopedChains.filter((c) => {
    const matchFilter = filter === "all" || c.status === filter;
    const matchSearch =
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.subtitle.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const totalSedes = scopedChains.reduce((acc, c) => acc + c.sedes, 0);

  const columns: DataColumn<ChainEntry>[] = [
    {
      key: "name",
      header: "Nombre de cadena",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold"
            style={{ background: row.color + "22", color: row.color }}
          >
            {row.initials}
          </div>
          <div>
            <p className="text-[13px] font-semibold text-white group-hover:text-[#44C8F5] transition-colors">{row.name}</p>
            <p className="text-[11px] text-[#555570]">{row.subtitle}</p>
          </div>
        </div>
      ),
    },
    {
      key: "sedes",
      header: "Sedes",
      cell: (row) => (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#9745F5]/10 px-2.5 py-1 text-[11px] font-semibold text-[#9745F5]">
          <MapPin className="h-3 w-3" />
          {row.sedes}
        </span>
      ),
    },
    {
      key: "members",
      header: "Total socios",
      cell: (row) => (
        <span className="text-[13px] font-semibold text-white">
          {row.totalMembers >= 1000 ? `${(row.totalMembers / 1000).toFixed(1)}k` : row.totalMembers}
        </span>
      ),
    },
    {
      key: "ingresos",
      header: "Ingresos",
      cell: (row) => <span className="text-[13px] font-semibold text-white">{row.ingresos}</span>,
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
          onEdit={can(user, "chains:update") ? () => openEdit(row) : undefined}
          onDelete={canDelete ? () => openDelete(row) : undefined}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <SectionHero
        eyebrow="GESTIÓN DE CADENAS"
        title="CADENAS"
        stats={[
          { value: scopedChains.length, label: "CADENAS" },
          { value: totalSedes, label: "SEDES GLOBALES" },
        ]}
        action={canCreate ? <CreateButton onClick={() => setCreateOpen(true)}>Crear cadena</CreateButton> : undefined}
      />

      <div className="flex items-center justify-between">
        <FilterTabs tabs={FILTERS} value={filter} onChange={(v) => { setFilter(v); setPage(1); }} />
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Buscar cadena..." />
      </div>

      <DataTable
        columns={columns}
        data={paginated}
        keyExtractor={(r) => r.id}
        totalLabel={`Mostrando ${paginated.length} de ${filtered.length} cadenas`}
        empty={filter === "all" || !filter
          ? { title: "Sin cadenas", description: "Aún no hay cadenas registradas." }
          : { title: `Sin cadenas ${FILTERS.find(f => f.value === filter)?.label.toLowerCase() ?? filter}`, description: "No hay cadenas con este estado en este momento." }
        }
        onRowClick={openPreview}
      />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} />

      <CreateChainWizard open={createOpen} onClose={() => setCreateOpen(false)} />

      <ChainPreviewDrawer
        chain={selected}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onEdit={openEdit}
        onDelete={openDelete}
      />

      <CreateChainWizard
        mode="edit"
        initialData={selected ?? undefined}
        open={editOpen}
        onClose={() => setEditOpen(false)}
      />

      <ConfirmDeleteModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`¿Eliminar "${deleteTarget?.name}"?`}
        description="Se eliminará la cadena y todos sus datos asociados."
      />
    </div>
  );
}
