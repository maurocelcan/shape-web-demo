"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useChainsStore } from "@/stores/chains-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useMembersStore } from "@/stores/members-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useSystemUsersStore } from "@/stores/system-users-store";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { DotBadge, Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { InsightsSection } from "@/components/insights/insights-section";
import { InlineInsights } from "@/components/insights/inline-insight";
import { ConfirmDeleteModal } from "@/components/ui/confirm-delete-modal";
import { EntitySettingsPanel } from "@/components/ui/entity-settings-panel";
import { generateInsightsForContext } from "@/lib/insights/insights-engine";
import { useInsightsData } from "@/lib/insights/use-insights-data";
import { useToastStore } from "@/stores/toast-store";
import { cn } from "@/lib/utils";
import { ArrowLeft, Building2, Users, Dumbbell, MapPin, Edit, Plus, UserPlus } from "lucide-react";
import { BranchPreviewDrawer } from "@/features/branches/branch-preview-drawer";
import { CreateBranchWizard } from "@/features/branches/create-branch-wizard";
import { CreateChainWizard } from "@/features/chains/create-chain-wizard";
import { MemberPreviewDrawer } from "@/features/members/member-preview-drawer";
import { CoachPreviewDrawer } from "@/features/coaches/coach-preview-drawer";
import { EditMemberModal } from "@/features/members/edit-member-modal";
import { EditCoachModal } from "@/features/coaches/edit-coach-modal";
import { CreateMemberWizard } from "@/features/members/create-member-wizard";
import { CreateCoachWizard } from "@/features/coaches/create-coach-wizard";
import type { Branch, Member, Coach } from "@/types";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonDetailPage } from "@/components/loaders/skeleton";

const TABS = ["Overview", "Sedes", "Socios", "Entrenadores", "Usuarios", "Configuración"] as const;
type Tab = typeof TABS[number];

export default function ChainDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const chain = useChainsStore((s) => s.chains.find((c) => c.id === id));
  const allBranches = useBranchesStore((s) => s.branches);
  const deleteBranch = useBranchesStore((s) => s.deleteBranch);
  const updateChain = useChainsStore((s) => s.updateChain);
  const allMembers = useMembersStore((s) => s.members);
  const deleteMember = useMembersStore((s) => s.deleteMember);
  const allCoaches = useCoachesStore((s) => s.coaches);
  const deleteCoach = useCoachesStore((s) => s.deleteCoach);
  const allSysUsers = useSystemUsersStore((s) => s.users);
  const user = useAuthStore((s) => s.user);
  const insightsData = useInsightsData();
  const show = useToastStore((s) => s.show);

  const branches = allBranches.filter((b) => b.chainId === id);
  const members = allMembers.filter((m) => m.chainId === id || branches.some((b) => b.id === m.branchId));
  const coaches = allCoaches.filter((c) => c.chainId === id || branches.some((b) => b.id === c.branchId));
  const sysUsers = allSysUsers.filter((u) => u.chainId === id || u.scope === "global");

  const [tab, setTab] = useState<Tab>("Overview");
  const [createBranchOpen, setCreateBranchOpen] = useState(false);
  const [editChainOpen, setEditChainOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [branchPreviewOpen, setBranchPreviewOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [deleteBranchTarget, setDeleteBranchTarget] = useState<Branch | null>(null);

  // Member state
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [memberPreviewOpen, setMemberPreviewOpen] = useState(false);
  const [editMemberTarget, setEditMemberTarget] = useState<Member | null>(null);
  const [deleteMemberTarget, setDeleteMemberTarget] = useState<Member | null>(null);
  const [createMemberOpen, setCreateMemberOpen] = useState(false);

  // Coach state
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);
  const [coachPreviewOpen, setCoachPreviewOpen] = useState(false);
  const [editCoachTarget, setEditCoachTarget] = useState<Coach | null>(null);
  const [deleteCoachTarget, setDeleteCoachTarget] = useState<Coach | null>(null);
  const [createCoachOpen, setCreateCoachOpen] = useState(false);
  const { isLoading } = useSectionLoading("chainDetail");

  if (isLoading) return <SkeletonDetailPage />;

  if (!chain) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-[#555570]">Cadena no encontrada.</p>
        <Button variant="outline" onClick={() => router.back()}>Volver</Button>
      </div>
    );
  }

  const chainInsights = user
    ? generateInsightsForContext({ currentUser: user, contextType: "chain", entityId: id, data: insightsData })
    : [];
  const tabInsights = user && tab !== "Overview"
    ? generateInsightsForContext({ currentUser: user, contextType: "chain", entityId: id, activeTab: tab, data: insightsData })
    : [];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button onClick={() => router.back()}
          className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg border border-[#303033] text-[#555570] hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex flex-1 items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold"
            style={{ background: chain.color + "22", color: chain.color }}>
            {chain.initials}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="font-[var(--font-bebas)] text-4xl tracking-wide text-white leading-none">{chain.name}</h1>
              <DotBadge status={chain.status} />
            </div>
            <p className="text-[13px] text-[#6B6B8A] mt-1">{chain.subtitle}</p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setEditChainOpen(true)}>
            <Edit className="h-3.5 w-3.5" />
            Editar
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0.5 border-b border-[#28282C]">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={cn(
              "px-4 py-2.5 text-[12px] font-semibold transition-colors border-b-2 -mb-px",
              tab === t
                ? "border-[#9745F5] text-white"
                : "border-transparent text-[#555570] hover:text-[#8888AA]"
            )}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === "Overview" && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-4 gap-4">
            {[
              { icon: MapPin, label: "Sedes", value: chain.sedes, color: "text-[#44C8F5]" },
              { icon: Users, label: "Socios", value: chain.totalMembers.toLocaleString(), color: "text-[#9745F5]" },
              { icon: Dumbbell, label: "Entrenadores", value: coaches.length, color: "text-green-400" },
              { icon: Building2, label: "Ingresos est.", value: chain.ingresos, color: "text-[#F59E0B]" },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl bg-[#161618] p-5">
                <div className="flex items-center gap-2 mb-3">
                  <kpi.icon className={cn("h-4 w-4", kpi.color)} />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">{kpi.label}</p>
                </div>
                <p className={cn("font-[var(--font-bebas)] text-4xl leading-none", kpi.color)}>{kpi.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#161618] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-4">Últimas sedes</p>
              {branches.slice(0, 4).map((b) => (
                <div key={b.id} className="flex items-center justify-between py-2.5 border-b border-[#28282C] last:border-0 cursor-pointer hover:text-[#44C8F5]"
                  onClick={() => router.push(`/branches/${b.id}`)}>
                  <div>
                    <p className="text-[13px] font-semibold text-white">{b.name}</p>
                    <p className="text-[11px] text-[#555570]">{b.city}</p>
                  </div>
                  <DotBadge status={b.status} />
                </div>
              ))}
              {branches.length === 0 && <p className="text-[12px] text-[#555570]">Sin sedes registradas.</p>}
            </div>
            <div className="rounded-2xl bg-[#161618] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-4">Socios recientes</p>
              {members.slice(0, 5).map((m) => (
                <div key={m.id}
                  className="flex items-center gap-3 py-2 border-b border-[#28282C] last:border-0 cursor-pointer hover:bg-[#1C1C1F] rounded-lg px-2 -mx-2 transition-colors"
                  onClick={() => router.push(`/members/${m.id}`)}>
                  <Avatar name={m.name} size="sm" />
                  <div>
                    <p className="text-[12px] font-semibold text-white">{m.name}</p>
                    <p className="text-[10px] text-[#555570]">{m.membershipType}</p>
                  </div>
                </div>
              ))}
              {members.length === 0 && <p className="text-[12px] text-[#555570]">Sin socios.</p>}
            </div>
          </div>

          <InsightsSection
            title="Para revisar en esta cadena"
            subtitle="Sugerencias según la actividad reciente."
            insights={chainInsights}
            maxItems={5}
          />
        </div>
      )}

      {/* Sedes */}
      {tab === "Sedes" && (
        <div className="flex flex-col gap-4">
          <InlineInsights insights={tabInsights} />
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-[#555570]">{branches.length} sedes en esta cadena</p>
            <Button size="sm" variant="outline" onClick={() => setCreateBranchOpen(true)}>
              <MapPin className="h-3.5 w-3.5" />
              Agregar sede
            </Button>
          </div>
          <div className="flex flex-col divide-y divide-[#1C1C1F] overflow-hidden rounded-2xl bg-[#161618]">
            {branches.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-[13px] font-medium text-[#555570]">Sin sedes registradas</p>
                <Button size="sm" variant="outline" className="mt-4" onClick={() => setCreateBranchOpen(true)}>
                  Crear primera sede
                </Button>
              </div>
            ) : branches.map((b) => (
              <div key={b.id} className="flex items-center justify-between px-5 py-4 hover:bg-[#1C1C1F] cursor-pointer transition-colors"
                onClick={() => { setSelectedBranch(b); setBranchPreviewOpen(true); }}>
                <div className="flex items-center gap-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#9745F5]/10">
                    <MapPin className="h-4 w-4 text-[#9745F5]" />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-white">{b.name}</p>
                    <p className="text-[11px] text-[#555570]">{b.address}, {b.city}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-[12px] font-semibold text-white">{b.membersCount}</p>
                    <p className="text-[10px] text-[#555570]">socios</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] font-semibold text-white">{b.coachesCount}</p>
                    <p className="text-[10px] text-[#555570]">entrens.</p>
                  </div>
                  <DotBadge status={b.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Socios */}
      {tab === "Socios" && (
        <div className="flex flex-col gap-4">
          <InlineInsights insights={tabInsights} />
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-[#555570]">{members.length} socios en esta cadena</p>
            <Button size="sm" variant="outline" onClick={() => setCreateMemberOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Agregar socio
            </Button>
          </div>
          <div className="flex flex-col divide-y divide-[#1C1C1F] overflow-hidden rounded-2xl bg-[#161618]">
            {members.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-[12px] text-[#555570]">Sin socios.</p>
                <Button size="sm" variant="outline" className="mt-4" onClick={() => setCreateMemberOpen(true)}>Agregar primer socio</Button>
              </div>
            ) : members.map((m) => (
              <div key={m.id}
                className="flex items-center justify-between px-5 py-4 hover:bg-[#1C1C1F] cursor-pointer transition-colors"
                onClick={() => { setSelectedMember(m); setMemberPreviewOpen(true); }}>
                <div className="flex items-center gap-3">
                  <Avatar name={m.name} size="sm" />
                  <div>
                    <p className="text-[13px] font-semibold text-white">{m.name}</p>
                    <p className="text-[11px] text-[#555570]">{m.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-[#8888AA]">{m.membershipType}</span>
                  <DotBadge status={m.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Entrenadores */}
      {tab === "Entrenadores" && (
        <div className="flex flex-col gap-4">
          <InlineInsights insights={tabInsights} />
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-[#555570]">{coaches.length} entrenadores en esta cadena</p>
            <Button size="sm" variant="outline" onClick={() => setCreateCoachOpen(true)}>
              <UserPlus className="h-3.5 w-3.5" />
              Agregar entrenador
            </Button>
          </div>
          <div className="flex flex-col divide-y divide-[#1C1C1F] overflow-hidden rounded-2xl bg-[#161618]">
            {coaches.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-[12px] text-[#555570]">Sin entrenadores.</p>
                <Button size="sm" variant="outline" className="mt-4" onClick={() => setCreateCoachOpen(true)}>Agregar primer entrenador</Button>
              </div>
            ) : coaches.map((c) => (
              <div key={c.id}
                className="flex items-center justify-between px-5 py-4 hover:bg-[#1C1C1F] cursor-pointer transition-colors"
                onClick={() => { setSelectedCoach(c); setCoachPreviewOpen(true); }}>
                <div className="flex items-center gap-3">
                  <Avatar name={c.name} size="sm" />
                  <div>
                    <p className="text-[13px] font-semibold text-white">{c.name}</p>
                    <p className="text-[11px] text-[#555570]">{c.specialty}</p>
                  </div>
                </div>
                <DotBadge status={c.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Usuarios */}
      {tab === "Usuarios" && (
        <div className="flex flex-col gap-4">
          <InlineInsights insights={tabInsights} />
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-[#555570]">{sysUsers.length} usuarios del sistema</p>
          </div>
          <div className="flex flex-col divide-y divide-[#1C1C1F] overflow-hidden rounded-2xl bg-[#161618]">
            {sysUsers.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-[12px] text-[#555570]">Sin usuarios.</p>
              </div>
            ) : sysUsers.map((u) => (
              <div key={u.id} className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-3">
                  <Avatar name={u.name} size="sm" />
                  <div>
                    <p className="text-[13px] font-semibold text-white">{u.name}</p>
                    <p className="text-[11px] text-[#555570]">{u.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="default">{u.role}</Badge>
                  <DotBadge status={u.status} />
                  <Button size="sm" variant="ghost" onClick={() => router.push(`/settings/users/${u.id}`)}>
                    Ver
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Configuración */}
      {tab === "Configuración" && (
        <EntitySettingsPanel
          sections={[
            { title: "Identidad", fields: [
              { label: "Nombre", value: chain.name },
              { label: "Subtítulo", value: chain.subtitle },
              { label: "Color de marca", value: chain.color, swatch: chain.color },
              { label: "Estado", value: chain.status },
            ] },
            { title: "Operación", fields: [
              { label: "Sedes", value: chain.sedes },
              { label: "Socios", value: chain.totalMembers },
              { label: "Ingresos est.", value: chain.ingresos },
            ] },
            { title: "Servicios principales", chips: ["Musculación", "Clases grupales", "Spinning", "Funcional"] },
          ]}
          onEdit={() => setEditChainOpen(true)}
          onDeactivate={() => {
            updateChain(chain.id, { status: "inactive" });
            show("Cadena desactivada", "success");
          }}
        />
      )}

      {/* ── Modals ────────────────────────────────────────────────── */}
      <CreateChainWizard open={editChainOpen} onClose={() => setEditChainOpen(false)} mode="edit" initialData={chain} />
      <CreateBranchWizard open={createBranchOpen} onClose={() => setCreateBranchOpen(false)} defaultChainId={id} />
      <CreateBranchWizard
        open={!!editingBranch}
        onClose={() => setEditingBranch(null)}
        mode="edit"
        initialData={editingBranch ?? undefined}
        defaultChainId={id}
      />
      <BranchPreviewDrawer
        branch={selectedBranch}
        open={branchPreviewOpen}
        onClose={() => setBranchPreviewOpen(false)}
        onEdit={(branch) => {
          setBranchPreviewOpen(false);
          setEditingBranch(branch);
        }}
        onDelete={(branch) => {
          setBranchPreviewOpen(false);
          setDeleteBranchTarget(branch);
        }}
      />

      {/* Member modals */}
      <MemberPreviewDrawer
        member={selectedMember}
        open={memberPreviewOpen}
        onClose={() => setMemberPreviewOpen(false)}
        onEdit={(member) => {
          setMemberPreviewOpen(false);
          setEditMemberTarget(member);
        }}
        onDelete={(member) => {
          setMemberPreviewOpen(false);
          setDeleteMemberTarget(member);
        }}
      />
      <EditMemberModal
        member={editMemberTarget}
        open={!!editMemberTarget}
        onClose={() => setEditMemberTarget(null)}
      />
      <CreateMemberWizard open={createMemberOpen} onClose={() => setCreateMemberOpen(false)} />

      {/* Coach modals */}
      <CoachPreviewDrawer
        coach={selectedCoach}
        open={coachPreviewOpen}
        onClose={() => setCoachPreviewOpen(false)}
        onEdit={(coach) => {
          setCoachPreviewOpen(false);
          setEditCoachTarget(coach);
        }}
        onDelete={(coach) => {
          deleteCoach(coach.id);
          show("Entrenador eliminado", "success");
          setCoachPreviewOpen(false);
        }}
      />
      <EditCoachModal
        coach={editCoachTarget}
        open={!!editCoachTarget}
        onClose={() => setEditCoachTarget(null)}
      />
      <CreateCoachWizard open={createCoachOpen} onClose={() => setCreateCoachOpen(false)} />

      {/* Confirm deletes */}
      <ConfirmDeleteModal
        open={!!deleteBranchTarget}
        onClose={() => setDeleteBranchTarget(null)}
        onConfirm={() => {
          if (deleteBranchTarget) {
            deleteBranch(deleteBranchTarget.id);
            show("Sede eliminada", "success");
            setDeleteBranchTarget(null);
          }
        }}
        title={`¿Eliminar "${deleteBranchTarget?.name}"?`}
        description="Se quitará esta sede del mock durante la sesión."
      />
      <ConfirmDeleteModal
        open={!!deleteMemberTarget}
        onClose={() => setDeleteMemberTarget(null)}
        onConfirm={() => {
          if (deleteMemberTarget) {
            deleteMember(deleteMemberTarget.id);
            show("Socio eliminado", "success");
            setDeleteMemberTarget(null);
          }
        }}
        title={`¿Eliminar a "${deleteMemberTarget?.name}"?`}
        description="Se eliminará el socio de esta cadena."
      />
      <ConfirmDeleteModal
        open={!!deleteCoachTarget}
        onClose={() => setDeleteCoachTarget(null)}
        onConfirm={() => {
          if (deleteCoachTarget) {
            deleteCoach(deleteCoachTarget.id);
            show("Entrenador eliminado", "success");
            setDeleteCoachTarget(null);
          }
        }}
        title={`¿Eliminar a "${deleteCoachTarget?.name}"?`}
        description="Se eliminará el entrenador de esta cadena."
      />
    </div>
  );
}


