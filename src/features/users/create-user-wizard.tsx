"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { Stepper } from "@/components/ui/stepper";
import { FormField, Input, Select } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useSystemUsersStore } from "@/stores/system-users-store";
import { useChainsStore } from "@/stores/chains-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useToastStore } from "@/stores/toast-store";
import type { SystemUser, SystemUserRole, SystemUserScope } from "@/types";

const STEPS = ["Datos", "Rol y acceso", "Confirmar"];

const step1Schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
});

const step2Schema = z.object({
  role: z.string().min(1),
  scope: z.string().min(1),
  chainId: z.string().optional(),
  branchId: z.string().optional(),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Administrador",
  COACH: "Entrenador",
  STAFF: "Staff",
  FINANCE: "Finanzas",
};

interface Props {
  open: boolean;
  onClose: () => void;
  mode?: "create" | "edit";
  initialData?: SystemUser;
}

export function CreateUserWizard({ open, onClose, mode = "create", initialData }: Props) {
  const addUser = useSystemUsersStore((s) => s.addUser);
  const updateUser = useSystemUsersStore((s) => s.updateUser);
  const chains = useChainsStore((s) => s.chains);
  const branches = useBranchesStore((s) => s.branches);
  const show = useToastStore((s) => s.show);

  const isEdit = mode === "edit";

  const [step, setStep] = useState(0);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [step2Data, setStep2Data] = useState<Step2Data | null>(null);

  const form1 = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    defaultValues: initialData ? { name: initialData.name, email: initialData.email, phone: initialData.phone ?? "" } : undefined,
  });
  const form2 = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: initialData
      ? { role: initialData.role, scope: initialData.scope, chainId: initialData.chainId ?? "", branchId: initialData.branchId ?? "" }
      : { scope: "branch" },
  });

  const scopeWatch = form2.watch("scope");

  const handleClose = () => {
    setStep(0);
    setStep1Data(null); setStep2Data(null);
    form1.reset(); form2.reset({ scope: "branch" });
    onClose();
  };

  const handleConfirm = () => {
    if (!step1Data || !step2Data) return;
    if (isEdit && initialData) {
      updateUser(initialData.id, {
        name: step1Data.name,
        email: step1Data.email,
        phone: step1Data.phone || undefined,
        role: step2Data.role as SystemUserRole,
        scope: step2Data.scope as SystemUserScope,
        chainId: step2Data.chainId || undefined,
        branchId: step2Data.branchId || undefined,
      });
      show(`Usuario "${step1Data.name}" actualizado`, "success");
    } else {
      addUser({
        name: step1Data.name,
        email: step1Data.email,
        phone: step1Data.phone || undefined,
        role: step2Data.role as SystemUserRole,
        scope: step2Data.scope as SystemUserScope,
        chainId: step2Data.chainId || undefined,
        branchId: step2Data.branchId || undefined,
        status: "pending",
      });
      show(`Invitación enviada a ${step1Data.email}`);
    }
    handleClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title={isEdit ? `EDITAR USUARIO — PASO ${step + 1}` : `NUEVO USUARIO — PASO ${step + 1}`} description={STEPS[step]} size="md">
      <Stepper steps={STEPS} current={step} className="mb-6" />

      {step === 0 && (
        <form onSubmit={form1.handleSubmit((d) => { setStep1Data(d); setStep(1); })} className="flex flex-col gap-4">
          <FormField label="Nombre completo" error={form1.formState.errors.name?.message} required>
            <Input {...form1.register("name")} placeholder="Ej: Valentina Ríos" error={!!form1.formState.errors.name} />
          </FormField>
          <FormField label="Email" error={form1.formState.errors.email?.message} required>
            <Input {...form1.register("email")} type="email" placeholder="usuario@shape.com" error={!!form1.formState.errors.email} />
          </FormField>
          <FormField label="Teléfono (opcional)">
            <Input {...form1.register("phone")} placeholder="+54 9 11..." />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose}>Cancelar</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {step === 1 && (
        <form onSubmit={form2.handleSubmit((d) => { setStep2Data(d); setStep(2); })} className="flex flex-col gap-4">
          <FormField label="Rol" error={form2.formState.errors.role?.message} required>
            <Select {...form2.register("role")}>
              <option value="">Seleccioná un rol</option>
              {Object.entries(ROLE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Alcance" required>
            <Select {...form2.register("scope")}>
              <option value="global">Global — todas las cadenas</option>
              <option value="chain">Cadena específica</option>
              <option value="branch">Sede específica</option>
            </Select>
          </FormField>
          {(scopeWatch === "chain" || scopeWatch === "branch") && (
            <FormField label="Cadena">
              <Select {...form2.register("chainId")}>
                <option value="">Seleccioná una cadena</option>
                {chains.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </FormField>
          )}
          {scopeWatch === "branch" && (
            <FormField label="Sede">
              <Select {...form2.register("branchId")}>
                <option value="">Seleccioná una sede</option>
                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </Select>
            </FormField>
          )}
          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(0)}>Atrás</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {step === 2 && step1Data && step2Data && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-[#1C1C1F] p-4 flex flex-col gap-2">
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-1">Resumen</p>
            <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Nombre</span><span className="text-[12px] font-semibold text-white">{step1Data.name}</span></div>
            <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Email</span><span className="text-[12px] text-white">{step1Data.email}</span></div>
            <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Rol</span><span className="text-[12px] text-white">{ROLE_LABELS[step2Data.role] ?? step2Data.role}</span></div>
            <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Alcance</span><span className="text-[12px] text-white capitalize">{step2Data.scope}</span></div>
          </div>
          {!isEdit && <p className="text-[12px] text-[#555570] text-center">Se enviará una invitación al email ingresado.</p>}
          <div className="flex justify-between gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(1)}>Atrás</Button>
            <Button variant="secondary" onClick={handleConfirm}>{isEdit ? "Guardar cambios" : "Enviar invitación"}</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
