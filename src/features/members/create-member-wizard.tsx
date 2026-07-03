"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { Stepper } from "@/components/ui/stepper";
import { FormField, Input, Select } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useMembersStore } from "@/stores/members-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useMembershipPlansStore } from "@/stores/membership-plans-store";
import { useToastStore } from "@/stores/toast-store";

const STEPS = ["Datos", "Membresía", "Confirmar"];

const step1Schema = z.object({
  name: z.string().min(2),
  email: z.string().email("Email inválido"),
  phone: z.string().min(6),
  birthDate: z.string().optional(),
  gender: z.enum(["male", "female", "other", ""]).optional(),
});

const step2Schema = z.object({
  branchId: z.string().min(1, "Seleccioná una sede"),
  planId: z.string().optional(),
  status: z.enum(["active", "inactive", "pending", "suspended"]),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CreateMemberWizard({ open, onClose }: Props) {
  const addMember = useMembersStore((s) => s.addMember);
  const branches = useBranchesStore((s) => s.branches);
  const plans = useMembershipPlansStore((s) => s.plans);
  const show = useToastStore((s) => s.show);

  const [step, setStep] = useState(0);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [step2Data, setStep2Data] = useState<Step2Data | null>(null);

  const form1 = useForm<Step1Data>({ resolver: zodResolver(step1Schema) });
  const form2 = useForm<Step2Data>({ resolver: zodResolver(step2Schema) });

  const watchBranchId = form2.watch("branchId") ?? "";
  const selectedBranch = branches.find((b) => b.id === watchBranchId);
  const filteredPlans = selectedBranch
    ? plans.filter(
        (p) =>
          p.status === "active" &&
          p.chainId === selectedBranch.chainId &&
          (!p.branchId || p.branchId === watchBranchId)
      )
    : plans.filter((p) => p.status === "active");

  const handleClose = () => {
    setStep(0);
    setStep1Data(null);
    setStep2Data(null);
    form1.reset();
    form2.reset();
    onClose();
  };

  const handleStep1 = form1.handleSubmit((data) => { setStep1Data(data); setStep(1); });
  const handleStep2 = form2.handleSubmit((data) => { setStep2Data(data); setStep(2); });

  const handleConfirm = () => {
    if (!step1Data || !step2Data) return;
    const selectedPlan = plans.find((p) => p.id === step2Data.planId);
    addMember({
      name: step1Data.name,
      email: step1Data.email,
      phone: step1Data.phone,
      birthDate: step1Data.birthDate || undefined,
      gender: (step1Data.gender || undefined) as LocalMember["gender"],
      branchId: step2Data.branchId,
      membershipType: selectedPlan?.name ?? step2Data.planId ?? "Sin plan",
      status: step2Data.status,
      fitnessGoal: undefined,
    });
    show("Socio creado correctamente");
    handleClose();
  };

  const branchName = branches.find((b) => b.id === step2Data?.branchId)?.name ?? "—";
  const selectedPlan = plans.find((p) => p.id === step2Data?.planId);

  return (
    <Modal open={open} onClose={handleClose} title={`NUEVO SOCIO — PASO ${step + 1}`} description={STEPS[step]} size="md">
      <Stepper steps={STEPS} current={step} className="mb-6" />

      {step === 0 && (
        <form onSubmit={handleStep1} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Nombre completo" error={form1.formState.errors.name?.message} required className="col-span-2">
              <Input {...form1.register("name")} placeholder="Ej: Sofía Martínez" error={!!form1.formState.errors.name} />
            </FormField>
            <FormField label="Email" error={form1.formState.errors.email?.message} required className="col-span-2">
              <Input {...form1.register("email")} type="email" placeholder="sofia@email.com" error={!!form1.formState.errors.email} />
            </FormField>
            <FormField label="Teléfono" error={form1.formState.errors.phone?.message} required>
              <Input {...form1.register("phone")} placeholder="+54 9 11..." error={!!form1.formState.errors.phone} />
            </FormField>
            <FormField label="Fecha de nacimiento">
              <Input {...form1.register("birthDate")} type="date" />
            </FormField>
            <FormField label="Género" className="col-span-2">
              <Select {...form1.register("gender")}>
                <option value="">Sin especificar</option>
                <option value="male">Masculino</option>
                <option value="female">Femenino</option>
                <option value="other">Otro</option>
              </Select>
            </FormField>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose}>Cancelar</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {step === 1 && (
        <form onSubmit={handleStep2} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Sede" error={form2.formState.errors.branchId?.message} required className="col-span-2">
              <Select
                {...form2.register("branchId")}
                error={!!form2.formState.errors.branchId}
                onChange={(e) => {
                  form2.setValue("branchId", e.target.value);
                  form2.setValue("planId", "");
                }}
              >
                <option value="">Seleccioná una sede</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Plan de membresía" className="col-span-2">
              <Select {...form2.register("planId")} disabled={!watchBranchId && filteredPlans.length === 0}>
                <option value="">Sin plan asignado</option>
                {filteredPlans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.currency} {p.price.toLocaleString("es-AR")}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Estado inicial" className="col-span-2">
              <Select {...form2.register("status")}>
                <option value="active">Activo</option>
                <option value="pending">Pendiente</option>
              </Select>
            </FormField>
          </div>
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
            {[
              { label: "Nombre", value: step1Data.name },
              { label: "Email", value: step1Data.email },
              { label: "Sede", value: branchName },
              { label: "Plan", value: selectedPlan ? `${selectedPlan.name} — $${selectedPlan.price.toLocaleString("es-AR")}` : "Sin plan" },
              { label: "Estado", value: step2Data.status === "active" ? "Activo" : "Pendiente" },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between">
                <span className="text-[12px] text-[#8888AA]">{label}</span>
                <span className="text-[12px] text-white">{value}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(1)}>Atrás</Button>
            <Button variant="secondary" onClick={handleConfirm}>Crear socio</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

type LocalMember = { gender?: "male" | "female" | "other" };
