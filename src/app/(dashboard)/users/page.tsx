"use client";

import { useState } from "react";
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
import { UserPreviewDrawer } from "@/features/users/user-preview-drawer";
import { CreateUserWizard } from "@/features/users/create-user-wizard";
import { useSystemUsersStore } from "@/stores/system-users-store";
import { useToastStore } from "@/stores/toast-store";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonListPage } from "@/components/loaders/skeleton";
import type { SystemUser } from "@/types";

const FILTERS = [
  { value: "all", label: "Todos" },
  { value: "active", label: "Activos" },
  { value: "inactive", label: "Inactivos" },
  { value: "pending", label: "Pendientes" },
];

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  COACH: "Coach",
  STAFF: "Staff",
  FINANCE: "Finanzas",
};

const ROLE_VARIANT: Record<string, "secondary" | "primary" | "default" | "warning"> = {
  SUPER_ADMIN: "secondary",
  ADMIN: "primary",
  COACH: "default",
  STAFF: "default",
  FINANCE: "warning",
};

const ITEMS_PER_PAGE = 8;

export default function UsersPage() {
  const { users, deleteUser } = useSystemUsersStore();
  const show = useToastStore((s) => s.show);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<SystemUser | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SystemUser | null>(null);
  const { isLoading } = useSectionLoading("users");

  if (isLoading) return <SkeletonListPage />;

  const openPreview = (u: SystemUser) => { setSelected(u); setPreviewOpen(true); };
  const openEdit = (u: SystemUser) => { setSelected(u); setPreviewOpen(false); setEditOpen(true); };
  const openDelete = (u: SystemUser) => { setDeleteTarget(u); };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteUser(deleteTarget.id);
    show(`Usuario "${deleteTarget.name}" eliminado`, "success");
    setDeleteTarget(null);
    if (selected?.id === deleteTarget.id) setPreviewOpen(false);
  };

  const filtered = users.filter((u) => {
    const matchFilter = filter === "all" || u.status === filter;
    const matchSearch =
      !search ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (ROLE_LABELS[u.role] ?? "").toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const columns: DataColumn<SystemUser>[] = [
    {
      key: "user",
      header: "Usuario",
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
      key: "role",
      header: "Rol",
      cell: (row) => (
        <Badge variant={ROLE_VARIANT[row.role] ?? "default"}>{ROLE_LABELS[row.role] ?? row.role}</Badge>
      ),
    },
    {
      key: "scope",
      header: "Alcance",
      cell: (row) => <span className="text-[12px] text-[#8888AA] capitalize">{row.scope}</span>,
    },
    {
      key: "status",
      header: "Estado",
      cell: (row) => <DotBadge status={row.status} />,
    },
    {
      key: "lastAccess",
      header: "Último acceso",
      cell: (row) => (
        <span className="text-[12px] text-[#555570]">
          {row.lastAccess
            ? new Date(row.lastAccess).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" })
            : "Sin acceso"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      width: "80px",
      cell: (row) => (
        <RowActions onView={() => openPreview(row)} onEdit={() => openEdit(row)} onDelete={() => openDelete(row)} />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <SectionHero
        eyebrow="USUARIOS DEL SISTEMA"
        title="USUARIOS"
        stats={[
          { value: users.length, label: "USUARIOS" },
          { value: users.filter((u) => u.status === "active").length, label: "ACTIVOS" },
          { value: users.filter((u) => u.status === "pending").length, label: "PENDIENTES" },
        ]}
        action={<CreateButton onClick={() => setCreateOpen(true)}>Invitar usuario</CreateButton>}
      />

      <div className="flex items-center justify-between">
        <FilterTabs tabs={FILTERS} value={filter} onChange={(v) => { setFilter(v); setPage(1); }} />
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Buscar usuario..." />
      </div>

      <DataTable columns={columns} data={paginated} keyExtractor={(r) => r.id}
        totalLabel={`Mostrando ${paginated.length} de ${filtered.length} usuarios`}
        empty={filter === "all" || !filter
          ? { title: "Sin usuarios", description: "Invitá el primer usuario del sistema." }
          : { title: `Sin usuarios ${FILTERS.find(f => f.value === filter)?.label.toLowerCase() ?? filter}`, description: "No hay usuarios con este estado en este momento." }
        }
        onRowClick={openPreview}
      />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} />

      <CreateUserWizard open={createOpen} onClose={() => setCreateOpen(false)} />
      <CreateUserWizard mode="edit" initialData={selected ?? undefined} open={editOpen} onClose={() => setEditOpen(false)} />

      <UserPreviewDrawer
        user={selected}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onEdit={openEdit}
        onDelete={openDelete}
      />

      <ConfirmDeleteModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`¿Eliminar a "${deleteTarget?.name}"?`}
        description="Se revocará el acceso del usuario al sistema."
      />
    </div>
  );
}
