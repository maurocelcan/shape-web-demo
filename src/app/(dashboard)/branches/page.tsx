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
import { CreateBranchWizard } from "@/features/branches/create-branch-wizard";
import { BranchPreviewDrawer } from "@/features/branches/branch-preview-drawer";
import { useBranchesStore } from "@/stores/branches-store";
import { useChainsStore } from "@/stores/chains-store";
import { useToastStore } from "@/stores/toast-store";
import { useAuthStore } from "@/stores/auth-store";
import { filterBranchesForUser } from "@/lib/scope-filters";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/ui/access-denied";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonListPage } from "@/components/loaders/skeleton";
import { Select } from "@/components/ui/form-field";
import type { Branch } from "@/types";
import { Users, MapPin } from "lucide-react";

const FILTERS = [
  { value: "all", label: "Todas" },
  { value: "active", label: "Activas" },
  { value: "inactive", label: "Inactivas" },
  { value: "pending", label: "Pendientes" },
];

const ITEMS_PER_PAGE = 8;

export default function BranchesPage() {
  const { branches, deleteBranch } = useBranchesStore();
  const chains = useChainsStore((s) => s.chains);
  const show = useToastStore((s) => s.show);
  const user = useAuthStore((s) => s.user);

  const [filter, setFilter] = useState("all");
  const [chainFilter, setChainFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<Branch | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Branch | null>(null);
  const { isLoading } = useSectionLoading("branches");

  if (!user || !can(user, "branches:view")) return <AccessDenied />;
  if (isLoading) return <SkeletonListPage />;

  const scopedBranches = filterBranchesForUser(user, branches);
  const canCreate = can(user, "branches:create");
  const canDelete = can(user, "branches:delete");

  const openPreview = (b: Branch) => { setSelected(b); setPreviewOpen(true); };
  const openEdit = (b: Branch) => { setSelected(b); setPreviewOpen(false); setEditOpen(true); };
  const openDelete = (b: Branch) => { setDeleteTarget(b); };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteBranch(deleteTarget.id);
    show(`Sede "${deleteTarget.name}" eliminada`, "success");
    setDeleteTarget(null);
    if (selected?.id === deleteTarget.id) setPreviewOpen(false);
  };

  const getChainName = (chainId: string) => chains.find((c) => c.id === chainId)?.name ?? "—";

  // Chains visible to this user (only those with at least one scoped branch)
  const visibleChainIds = [...new Set(scopedBranches.map((b) => b.chainId))];
  const visibleChains = chains.filter((c) => visibleChainIds.includes(c.id));
  // Show chain filter only when user can see branches from multiple chains
  const showChainFilter = visibleChains.length > 1;

  const filtered = scopedBranches.filter((b) => {
    const matchFilter = filter === "all" || b.status === filter;
    const matchChain = !chainFilter || b.chainId === chainFilter;
    const matchSearch =
      !search ||
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.city.toLowerCase().includes(search.toLowerCase()) ||
      getChainName(b.chainId).toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchChain && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const columns: DataColumn<Branch>[] = [
    {
      key: "name",
      header: "Sede",
      cell: (row) => (
        <div>
          <p className="text-[13px] font-semibold text-white">{row.name}</p>
          <p className="text-[11px] text-[#555570]">{getChainName(row.chainId)}</p>
        </div>
      ),
    },
    {
      key: "location",
      header: "Ubicación",
      cell: (row) => (
        <span className="inline-flex items-center gap-1.5 text-[12px] text-[#8888AA]">
          <MapPin className="h-3 w-3" />
          {row.city}
        </span>
      ),
    },
    {
      key: "members",
      header: "Socios",
      cell: (row) => (
        <span className="inline-flex items-center gap-1.5 text-[12px] text-white">
          <Users className="h-3 w-3 text-[#44C8F5]" />
          {row.membersCount}
        </span>
      ),
    },
    {
      key: "coaches",
      header: "Entrenadores",
      cell: (row) => <span className="text-[12px] text-[#8888AA]">{row.coachesCount}</span>,
    },
    {
      key: "capacity",
      header: "Capacidad",
      cell: (row) => <span className="text-[12px] text-[#555570]">{row.capacity}</span>,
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
          onEdit={can(user, "branches:update") ? () => openEdit(row) : undefined}
          onDelete={canDelete ? () => openDelete(row) : undefined}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <SectionHero
        eyebrow="GESTIÓN DE SEDES"
        title="SEDES"
        stats={[
          { value: scopedBranches.length, label: "SEDES" },
          { value: scopedBranches.filter((b) => b.status === "active").length, label: "ACTIVAS" },
        ]}
        action={canCreate ? <CreateButton onClick={() => setCreateOpen(true)}>Crear sede</CreateButton> : undefined}
      />

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <FilterTabs tabs={FILTERS} value={filter} onChange={(v) => { setFilter(v); setPage(1); }} />
          <div className="flex items-center gap-2 shrink-0">
            {showChainFilter && (
              <Select
                value={chainFilter}
                onChange={(e) => { setChainFilter(e.target.value); setPage(1); }}
                className="h-9 w-48 text-[12px]"
              >
                <option value="">Todas las cadenas</option>
                {visibleChains.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            )}
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Buscar sede..." />
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={paginated}
        keyExtractor={(r) => r.id}
        totalLabel={`Mostrando ${paginated.length} de ${filtered.length} sedes`}
        empty={(() => {
          const statusLabel = filter !== "all" ? FILTERS.find(f => f.value === filter)?.label.toLowerCase() : null;
          const chainLabel = chainFilter ? visibleChains.find(c => c.id === chainFilter)?.name : null;
          if (!statusLabel && !chainLabel) return { title: "Sin sedes", description: "Aún no hay sedes registradas." };
          const parts = [statusLabel, chainLabel ? `en ${chainLabel}` : null].filter(Boolean).join(" ");
          return { title: `Sin sedes ${parts}`, description: "No hay sedes que coincidan con los filtros activos." };
        })()}
        onRowClick={openPreview}
      />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} />

      <CreateBranchWizard open={createOpen} onClose={() => setCreateOpen(false)} />

      <BranchPreviewDrawer
        branch={selected}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onEdit={openEdit}
        onDelete={openDelete}
      />

      <CreateBranchWizard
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
        description="Se eliminará la sede y todos sus datos."
      />
    </div>
  );
}
