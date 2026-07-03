"use client";

import { useState } from "react";
import { SectionHero } from "@/components/ui/section-hero";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/form-field";
import { useAuthStore } from "@/stores/auth-store";
import { ROLE_LABEL } from "@/lib/permissions";
import { Bell, Lock, User, Building2 } from "lucide-react";

const TABS = [
  { value: "profile",       label: "Perfil",            icon: User },
  { value: "notifications", label: "Notificaciones",     icon: Bell },
  { value: "security",      label: "Seguridad",          icon: Lock },
  { value: "billing",       label: "Facturación",        icon: Building2 },
];

const ROLE_VARIANT: Record<string, "secondary" | "primary" | "default"> = {
  shape_super_admin: "secondary",
  chain_admin: "primary",
  branch_admin: "primary",
  coach: "default",
  finance_staff: "default",
};

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [tab, setTab] = useState("profile");

  return (
    <div className="flex flex-col gap-5">
      <SectionHero
        eyebrow="CUENTA Y PREFERENCIAS"
        title="CONFIGURACIÓN"
      />

      {/* Tab bar */}
      <div className="flex gap-1 border-b border-[#28282C] pb-0">
        {TABS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={`flex items-center gap-2 px-4 py-2.5 text-[12px] font-medium transition-colors border-b-2 -mb-px ${
              tab === value
                ? "border-[#9745F5] text-[#9745F5]"
                : "border-transparent text-[#555570] hover:text-[#8888AA]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {tab === "profile" && user && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Avatar card */}
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-[#1C1C1F] p-6 text-center">
            <Avatar name={user.name} size="lg" />
            <div>
              <p className="font-semibold text-white">{user.name}</p>
              <p className="text-[12px] text-[#555570]">{user.email}</p>
              <Badge variant={ROLE_VARIANT[user.role] ?? "default"} className="mt-2">{ROLE_LABEL[user.role] ?? user.role}</Badge>
            </div>
            <Button variant="outline" size="sm" className="w-full">Cambiar foto</Button>
          </div>

          {/* Form */}
          <div className="rounded-2xl bg-[#1C1C1F] p-6 lg:col-span-2">
            <p className="mb-5 font-[var(--font-bebas)] text-xl tracking-wide text-white">INFORMACIÓN PERSONAL</p>
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Nombre completo">
                  <Input defaultValue={user.name} />
                </FormField>
                <FormField label="Email">
                  <Input defaultValue={user.email} type="email" />
                </FormField>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Teléfono">
                  <Input defaultValue="+54 9 11 0000-0000" />
                </FormField>
                <FormField label="Sede">
                  <Input defaultValue="Shape Palermo" readOnly className="opacity-60 cursor-not-allowed" />
                </FormField>
              </div>
              <FormField label="Rol">
                <Input defaultValue={ROLE_LABEL[user.role] ?? user.role} readOnly className="opacity-60 cursor-not-allowed" />
              </FormField>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="ghost">Cancelar</Button>
                <Button>Guardar cambios</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab !== "profile" && (
        <div className="flex items-center justify-center rounded-2xl bg-[#1C1C1F] py-20 text-center">
          <div>
            <p className="font-[var(--font-bebas)] text-2xl text-white">
              {TABS.find((t) => t.value === tab)?.label}
            </p>
            <p className="mt-1 text-sm text-[#555570]">Esta sección estará disponible próximamente.</p>
          </div>
        </div>
      )}
    </div>
  );
}
