"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { Stepper } from "@/components/ui/stepper";
import { FormField, Input, Select, Textarea } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useMembershipPlansStore } from "@/stores/membership-plans-store";
import { useChainsStore } from "@/stores/chains-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useToastStore } from "@/stores/toast-store";
import type { BillingPeriod } from "@/types";

const STEPS = ["Datos", "Precio", "Confirmar"];

const BILLING_PERIOD_LABELS: Record<BillingPeriod, string> = {
  monthly: "Mensual",
  quarterly: "Trimestral",
  biannual: "Semestral",
  annual: "Anual",
  single_class: "Clase única",
  daily_pass: "Pase diario",
};

const step1Schema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres"),
  description: z.string().optional(),
  chainId: z.string().min(1, "Seleccioná una cadena"),
  branchId: z.string().optional(),
  status: z.enum(["active", "inactive", "draft"]),
});

const step2Schema = z.object({
  price: z.number().min(0, "Precio requerido"),
  currency: z.string().min(1, "Seleccioná una moneda"),
  billingPeriod: z.enum(["monthly", "quarterly", "biannual", "annual", "single_class", "daily_pass"]),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;

interface Props { open: boolean; onClose: () => void }

export function CreatePlanWizard({ open, onClose }: Props) {
  const addPlan = useMembershipPlansStore((s) => s.addPlan);
  const chains = useChainsStore((s) => s.chains);
  const branches = useBranchesStore((s) => s.branches);
  const show = useToastStore((s) => s.show);

  const [step, setStep] = useState(0);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [step2Data, setStep2Data] = useState<Step2Data | null>(null);

  const form1 = useForm<Step1Data>({ resolver: zodResolver(step1Schema), defaultValues: { status: "active" } });
  const form2 = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: { currency: "ARS", billingPeriod: "monthly" },
  });

  const watchChainId = form1.watch("chainId") ?? "";
  const chainBranches = branches.filter((b) => b.chainId === watchChainId);

  const handleClose = () => {
    setStep(0); setStep1Data(null); setStep2Data(null);
    form1.reset({ status: "active" }); form2.reset({ currency: "ARS", billingPeriod: "monthly" });
    onClose();
  };

  const handleConfirm = () => {
    if (!step1Data || !step2Data) return;
    addPlan({
      name: step1Data.name,
      description: step1Data.description || undefined,
      chainId: step1Data.chainId,
      branchId: step1Data.branchId || undefined,
      price: step2Data.price,
      currency: step2Data.currency,
      billingPeriod: step2Data.billingPeriod,
      status: step1Data.status,
    });
    show(`Plan "${step1Data.name}" creado correctamente`);
    handleClose();
  };

  const chainName = chains.find((c) => c.id === step1Data?.chainId)?.name ?? "—";
  const branchName = branches.find((b) => b.id === step1Data?.branchId)?.name ?? "Todas las sedes";

  return (
    <Modal open={open} onClose={handleClose} title={`NUEVO PLAN — PASO ${step + 1}`} description={STEPS[step]} size="md">
      <Stepper steps={STEPS} current={step} className="mb-6" />

      {step === 0 && (
        <form onSubmit={form1.handleSubmit((d) => { setStep1Data(d); setStep(1); })} className="flex flex-col gap-4">
          <FormField label="Nombre del plan" error={form1.formState.errors.name?.message} required>
            <Input {...form1.register("name")} placeholder="Ej: Plan Premium Mensual" error={!!form1.formState.errors.name} />
          </FormField>
          <FormField label="Descripción">
            <Textarea {...form1.register("description")} rows={2} placeholder="Breve descripción del plan (opcional)" />
          </FormField>
          <FormField label="Cadena" error={form1.formState.errors.chainId?.message} required>
            <Select
              {...form1.register("chainId")}
              error={!!form1.formState.errors.chainId}
              onChange={(e) => {
                form1.setValue("chainId", e.target.value);
                form1.setValue("branchId", "");
              }}
            >
              <option value="">Seleccioná una cadena</option>
              {chains.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Sede específica (opcional)">
            <Select {...form1.register("branchId")} disabled={!watchChainId}>
              <option value="">Todas las sedes de la cadena</option>
              {chainBranches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Estado">
            <Select {...form1.register("status")}>
              <option value="active">Activo</option>
              <option value="draft">Borrador</option>
              <option value="inactive">Inactivo</option>
            </Select>
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose}>Cancelar</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {step === 1 && (
        <form onSubmit={form2.handleSubmit((d) => { setStep2Data(d); setStep(2); })} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Precio" error={form2.formState.errors.price?.message} required>
              <Input {...form2.register("price", { valueAsNumber: true })} type="number" min={0} step={0.01} placeholder="8500" error={!!form2.formState.errors.price} />
            </FormField>
            <FormField label="Moneda">
              <Select {...form2.register("currency")}>
                <option value="ARS">ARS — Peso argentino</option>
                <option value="USD">USD — Dólar</option>
                <option value="UYU">UYU — Peso uruguayo</option>
                <option value="CLP">CLP — Peso chileno</option>
              </Select>
            </FormField>
          </div>
          <FormField label="Período de facturación" required>
            <Select {...form2.register("billingPeriod")}>
              {Object.entries(BILLING_PERIOD_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </Select>
          </FormField>
          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(0)}>Atrás</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {step === 2 && step1Data && step2Data && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-[#1C1C1F] p-4 flex flex-col gap-2.5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-1">Resumen</p>
            {[
              { label: "Plan", value: step1Data.name },
              { label: "Cadena", value: chainName },
              { label: "Sede", value: branchName },
              { label: "Precio", value: `${step2Data.currency} ${step2Data.price.toLocaleString("es-AR")}` },
              { label: "Período", value: BILLING_PERIOD_LABELS[step2Data.billingPeriod] },
              { label: "Estado", value: step1Data.status === "active" ? "Activo" : step1Data.status === "draft" ? "Borrador" : "Inactivo" },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between">
                <span className="text-[12px] text-[#8888AA]">{label}</span>
                <span className="text-[12px] text-white">{value}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(1)}>Atrás</Button>
            <Button variant="secondary" onClick={handleConfirm}>Crear plan</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
