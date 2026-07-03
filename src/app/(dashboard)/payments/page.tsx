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
import { PaymentPreviewDrawer } from "@/features/payments/payment-preview-drawer";
import { CreatePaymentModal } from "@/features/payments/create-payment-modal";
import { usePaymentsStore } from "@/stores/payments-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useToastStore } from "@/stores/toast-store";
import { useAuthStore } from "@/stores/auth-store";
import { filterPaymentsForUser } from "@/lib/scope-filters";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/ui/access-denied";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonListPage } from "@/components/loaders/skeleton";
import type { Payment } from "@/types";

const FILTERS = [
  { value: "all", label: "Todos" },
  { value: "paid", label: "Pagados" },
  { value: "pending", label: "Pendientes" },
  { value: "overdue", label: "Vencidos" },
  { value: "cancelled", label: "Cancelados" },
];

const METHOD_LABELS: Record<string, string> = {
  cash: "Efectivo", card: "Tarjeta", transfer: "Transferencia",
  mercadopago: "MercadoPago", other: "Otro",
};

const ITEMS_PER_PAGE = 8;

export default function PaymentsPage() {
  const { payments, deletePayment } = usePaymentsStore();
  const branches = useBranchesStore((s) => s.branches);
  const show = useToastStore((s) => s.show);
  const user = useAuthStore((s) => s.user);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<Payment | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Payment | null>(null);
  const { isLoading } = useSectionLoading("payments");

  if (!user || !can(user, "payments:view")) return <AccessDenied />;
  if (isLoading) return <SkeletonListPage />;

  const scopedPayments = filterPaymentsForUser(user, payments, branches);
  const canCreate = can(user, "payments:create");
  const canDelete = can(user, "payments:delete");

  const openPreview = (p: Payment) => { setSelected(p); setPreviewOpen(true); };
  const openDelete = (p: Payment) => { setDeleteTarget(p); };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deletePayment(deleteTarget.id);
    show("Pago anulado", "success");
    setDeleteTarget(null);
    if (selected?.id === deleteTarget.id) setPreviewOpen(false);
  };

  const filtered = scopedPayments.filter((p) => {
    const matchFilter = filter === "all" || p.status === filter;
    const matchSearch = !search || p.memberName.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const totalRevenue = scopedPayments.filter((p) => p.status === "paid").reduce((acc, p) => acc + p.amount, 0);
  const pendingRevenue = scopedPayments.filter((p) => p.status === "pending" || p.status === "overdue").reduce((acc, p) => acc + p.amount, 0);

  const columns: DataColumn<Payment>[] = [
    {
      key: "member",
      header: "Socio",
      cell: (row) => (
        <span className="text-[13px] font-semibold text-white">{row.memberName}</span>
      ),
    },
    { key: "concept", header: "Concepto", cell: (row) => <span className="text-[12px] text-[#8888AA]">{row.membershipType}</span> },
    {
      key: "amount",
      header: "Monto",
      cell: (row) => <span className="text-[13px] font-bold text-white">${row.amount.toLocaleString("es-AR")}</span>,
    },
    {
      key: "method",
      header: "Método",
      cell: (row) => (
        <span className="text-[12px] text-[#8888AA]">
          {row.method ? METHOD_LABELS[row.method] ?? row.method : "—"}
        </span>
      ),
    },
    { key: "dueDate", header: "Vencimiento", cell: (row) => <span className="text-[12px] text-[#555570]">{row.dueDate}</span> },
    { key: "status", header: "Estado", cell: (row) => <DotBadge status={row.status} /> },
    {
      key: "actions",
      header: "",
      align: "right",
      width: "80px",
      cell: (row) => (
        <RowActions onView={() => openPreview(row)} onEdit={can(user, "payments:update") ? () => openPreview(row) : undefined} onDelete={canDelete ? () => openDelete(row) : undefined} />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <SectionHero
        eyebrow="GESTIÓN DE PAGOS"
        title="PAGOS"
        stats={[
          { value: scopedPayments.length, label: "TOTAL PAGOS" },
          { value: `$${(totalRevenue / 1000).toFixed(0)}k`, label: "RECAUDADO" },
          { value: `$${(pendingRevenue / 1000).toFixed(0)}k`, label: "PENDIENTE" },
        ]}
        action={canCreate ? <CreateButton onClick={() => setCreateOpen(true)}>Registrar pago</CreateButton> : undefined}
      />

      <div className="flex items-center justify-between">
        <FilterTabs tabs={FILTERS} value={filter} onChange={(v) => { setFilter(v); setPage(1); }} />
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Buscar socio..." />
      </div>

      <DataTable columns={columns} data={paginated} keyExtractor={(r) => r.id}
        totalLabel={`Mostrando ${paginated.length} de ${filtered.length} pagos`}
        empty={{ title: "Sin pagos", description: "Aún no hay pagos registrados." }}
        onRowClick={openPreview}
      />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} />

      <CreatePaymentModal open={createOpen} onClose={() => setCreateOpen(false)} />

      <PaymentPreviewDrawer
        payment={selected}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onEdit={(p) => { setSelected(p); setPreviewOpen(false); }}
        onDelete={openDelete}
      />

      <ConfirmDeleteModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="¿Anular este pago?"
        description="Se marcará como cancelado."
      />
    </div>
  );
}
