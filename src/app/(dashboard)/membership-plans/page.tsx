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
import { CreatePlanWizard } from "@/features/membership-plans/create-plan-wizard";
import { MembershipPlanPreviewDrawer } from "@/features/membership-plans/membership-plan-preview-drawer";
import { useMembershipPlansStore } from "@/stores/membership-plans-store";
import { useMembersStore } from "@/stores/members-store";
import { useChainsStore } from "@/stores/chains-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useToastStore } from "@/stores/toast-store";
import { useAuthStore } from "@/stores/auth-store";
import { filterMembershipPlansForUser } from "@/lib/scope-filters";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/ui/access-denied";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonListPage } from "@/components/loaders/skeleton";
import { Ticket } from "lucide-react";
import type { MembershipPlan, BillingPeriod } from "@/types";

const BILLING_LABELS: Record<BillingPeriod, string> = {
  monthly: "Mensual",
  quarterly: "Trimestral",
  biannual: "Semestral",
  annual: "Anual",
  single_class: "Clase única",
  daily_pass: "Pase diario",
};

const STATUS_VARIANT: Record<string, "success" | "warning" | "default"> = {
  active: "success",
  draft: "warning",
  inactive: "default",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Activo",
  draft: "Borrador",
  inactive: "Inactivo",
};

const FILTERS = [
  { value: "all", label: "Todos" },
  { value: "active", label: "Activos" },
  { value: "draft", label: "Borradores" },
  { value: "inactive", label: "Inactivos" },
];

const ITEMS_PER_PAGE = 8;

export default function MembershipPlansPage() {
  const { plans, deletePlan } = useMembershipPlansStore();
  const members = useMembersStore((s) => s.members);
  const chains = useChainsStore((s) => s.chains);
  const branches = useBranchesStore((s) => s.branches);
  const show = useToastStore((s) => s.show);
  const user = useAuthStore((s) => s.user);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<MembershipPlan | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MembershipPlan | null>(null);
  const { isLoading } = useSectionLoading("membershipPlans");

  if (!user || !can(user, "membershipPlans:view")) return <AccessDenied />;
  if (isLoading) return <SkeletonListPage />;

  const scopedPlans = filterMembershipPlansForUser(user, plans, branches);
  const canCreate = can(user, "membershipPlans:create");
  const canDelete = can(user, "membershipPlans:delete");

  const getMemberCount = (plan: MembershipPlan) =>
    members.filter((m) => m.membershipType === plan.name && m.status === "active").length;

  const getChainName = (plan: MembershipPlan) =>
    chains.find((c) => c.id === plan.chainId)?.name ?? "—";

  const getBranchName = (plan: MembershipPlan) =>
    plan.branchId ? branches.find((b) => b.id === plan.branchId)?.name ?? null : null;

  const filtered = scopedPlans.filter((p) => {
    const matchFilter = filter === "all" || p.status === filter;
    const matchSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const activeCount = scopedPlans.filter((p) => p.status === "active").length;

  const openPreview = (p: MembershipPlan) => { setSelected(p); setPreviewOpen(true); };
  const openDelete = (p: MembershipPlan) => { setDeleteTarget(p); };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deletePlan(deleteTarget.id);
    show(`Plan "${deleteTarget.name}" eliminado`, "success");
    setDeleteTarget(null);
    if (selected?.id === deleteTarget.id) setPreviewOpen(false);
  };

  const columns: DataColumn<MembershipPlan>[] = [
    {
      key: "plan",
      header: "Plan",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#9745F5]/10">
            <Ticket className="h-4 w-4 text-[#9745F5]" />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-white">{row.name}</p>
            {row.description && (
              <p className="text-[11px] text-[#555570] truncate max-w-[260px]">{row.description}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "chain",
      header: "Cadena / Sede",
      cell: (row) => {
        const branch = getBranchName(row);
        return (
          <div>
            <p className="text-[12px] text-white">{getChainName(row)}</p>
            {branch && <p className="text-[10px] text-[#555570]">{branch}</p>}
          </div>
        );
      },
    },
    {
      key: "period",
      header: "Período",
      cell: (row) => (
        <span className="text-[12px] text-[#8888AA]">{BILLING_LABELS[row.billingPeriod]}</span>
      ),
    },
    {
      key: "price",
      header: "Precio",
      cell: (row) => (
        <span className="text-[13px] font-semibold text-white">
          {row.currency} {row.price.toLocaleString("es-AR")}
        </span>
      ),
    },
    {
      key: "members",
      header: "Socios",
      cell: (row) => (
        <span className="text-[12px] text-[#8888AA]">{getMemberCount(row)}</span>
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
        <RowActions
          onView={() => openPreview(row)}
          onDelete={canDelete ? () => openDelete(row) : undefined}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <SectionHero
        eyebrow="GESTIÓN DE MEMBRESÍAS"
        title="MEMBRESÍAS"
        stats={[
          { value: scopedPlans.length, label: "PLANES TOTALES" },
          { value: activeCount, label: "ACTIVOS" },
        ]}
        action={canCreate ? <CreateButton onClick={() => setCreateOpen(true)}>Nuevo plan</CreateButton> : undefined}
      />

      <div className="flex items-center justify-between">
        <FilterTabs tabs={FILTERS} value={filter} onChange={(v) => { setFilter(v); setPage(1); }} />
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Buscar plan..." />
      </div>

      <DataTable
        columns={columns}
        data={paginated}
        keyExtractor={(r) => r.id}
        totalLabel={`Mostrando ${paginated.length} de ${filtered.length} planes`}
        empty={{ title: "Sin planes", description: "Aún no hay planes de membresía creados." }}
        onRowClick={openPreview}
      />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} />

      <CreatePlanWizard open={createOpen} onClose={() => setCreateOpen(false)} />

      <MembershipPlanPreviewDrawer
        plan={selected}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
      />

      <ConfirmDeleteModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`¿Eliminar "${deleteTarget?.name}"?`}
        description="Se eliminará el plan y dejará de estar disponible para nuevos socios."
      />
    </div>
  );
}
