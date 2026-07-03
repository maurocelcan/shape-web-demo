"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { FormField, Input, Select, Textarea } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { usePaymentsStore } from "@/stores/payments-store";
import { useMembersStore } from "@/stores/members-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useMembershipPlansStore } from "@/stores/membership-plans-store";
import { useToastStore } from "@/stores/toast-store";
import { Lock, AlertTriangle } from "lucide-react";
import type { PaymentType } from "@/types";

const MANUAL_TYPES: PaymentType[] = ["manual_adjustment", "other"];

const schema = z.object({
  memberId: z.string().min(1, "Seleccioná un socio"),
  planId: z.string().optional(),
  paymentType: z.enum(["membership", "enrollment", "manual_adjustment", "partial_payment", "other"]),
  amount: z.number().min(0.01, "Monto requerido"),
  dueDate: z.string().min(1, "Fecha requerida"),
  status: z.enum(["paid", "pending", "overdue", "cancelled"]),
  method: z.enum(["cash", "card", "transfer", "mercadopago", "other", ""]).optional(),
  manualReason: z.string().optional(),
  notes: z.string().max(200).optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  defaultMemberId?: string;
}

const PAYMENT_TYPE_LABELS: Record<string, string> = {
  membership: "Cuota / Membresía",
  enrollment: "Inscripción",
  manual_adjustment: "Ajuste manual",
  partial_payment: "Pago parcial",
  other: "Otro",
};

export function CreatePaymentModal({ open, onClose, defaultMemberId }: Props) {
  const addPayment = usePaymentsStore((s) => s.addPayment);
  const members = useMembersStore((s) => s.members);
  const branches = useBranchesStore((s) => s.branches);
  const plans = useMembershipPlansStore((s) => s.plans);
  const show = useToastStore((s) => s.show);

  const [manualOverride, setManualOverride] = useState(false);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } =
    useForm<FormData>({
      resolver: zodResolver(schema),
      defaultValues: { status: "pending", paymentType: "membership", memberId: defaultMemberId ?? "" },
    });

  useEffect(() => {
    if (open && defaultMemberId) {
      setValue("memberId", defaultMemberId);
    }
  }, [defaultMemberId, open, setValue]);

  const selectedMemberId = watch("memberId");
  const selectedPlanId = watch("planId");
  const paymentType = watch("paymentType");

  const selectedMember = members.find((m) => m.id === selectedMemberId);
  const memberBranch = branches.find((b) => b.id === selectedMember?.branchId);
  const memberChainId = memberBranch?.chainId;

  const availablePlans = memberChainId
    ? plans.filter(
        (p) =>
          p.status === "active" &&
          p.chainId === memberChainId &&
          (!p.branchId || p.branchId === selectedMember?.branchId)
      )
    : plans.filter((p) => p.status === "active");

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);
  const isManualType = MANUAL_TYPES.includes(paymentType as PaymentType);
  const amountIsEditable = isManualType || manualOverride;

  const handlePlanChange = (planId: string) => {
    setValue("planId", planId);
    setManualOverride(false);
    if (planId) {
      const plan = plans.find((p) => p.id === planId);
      if (plan) {
        setValue("amount", plan.price);
      }
    }
  };

  const handleMemberChange = (memberId: string) => {
    setValue("memberId", memberId);
    setValue("planId", "");
    setManualOverride(false);
  };

  const handlePaymentTypeChange = (type: string) => {
    setValue("paymentType", type as FormData["paymentType"]);
    if (MANUAL_TYPES.includes(type as PaymentType)) {
      setValue("planId", "");
      setManualOverride(false);
    }
  };

  const handleClose = () => {
    reset({ status: "pending", paymentType: "membership", memberId: defaultMemberId ?? "" });
    setManualOverride(false);
    onClose();
  };

  const onSubmit = async (data: FormData) => {
    const plan = plans.find((p) => p.id === data.planId);
    const conceptLabel = plan
      ? plan.name
      : PAYMENT_TYPE_LABELS[data.paymentType] ?? data.paymentType;

    addPayment({
      memberId: data.memberId,
      memberName: selectedMember?.name ?? data.memberId,
      membershipType: conceptLabel,
      membershipPlanId: data.planId || undefined,
      type: data.paymentType as PaymentType,
      currency: plan?.currency ?? "ARS",
      amount: data.amount,
      manualAdjustmentReason: data.manualReason || undefined,
      dueDate: data.dueDate,
      status: data.status,
      method: (data.method || undefined) as LocalPayment["method"],
      notes: data.notes || undefined,
      branchId: selectedMember?.branchId ?? "branch_01",
      paidAt: data.status === "paid" ? new Date().toISOString().split("T")[0] : undefined,
    });
    show("Pago registrado correctamente");
    handleClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="REGISTRAR PAGO" size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">

          {/* Socio */}
          <FormField label="Socio" error={errors.memberId?.message} required className="col-span-2">
            <Select
              {...register("memberId")}
              error={!!errors.memberId}
              onChange={(e) => handleMemberChange(e.target.value)}
            >
              <option value="">Seleccioná un socio</option>
              {members.filter((m) => m.status === "active").map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </Select>
          </FormField>

          {/* Tipo de pago */}
          <FormField label="Tipo de pago" required className="col-span-2">
            <Select
              {...register("paymentType")}
              onChange={(e) => handlePaymentTypeChange(e.target.value)}
            >
              {Object.entries(PAYMENT_TYPE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </Select>
          </FormField>

          {/* Plan de membresía — only for membership type */}
          {paymentType === "membership" && (
            <FormField label="Plan de membresía" className="col-span-2">
              <Select
                {...register("planId")}
                disabled={!selectedMemberId}
                onChange={(e) => handlePlanChange(e.target.value)}
              >
                <option value="">Ingreso manual sin plan</option>
                {availablePlans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.currency} {p.price.toLocaleString("es-AR")}
                  </option>
                ))}
              </Select>
            </FormField>
          )}

          {/* Monto */}
          <div className="col-span-2">
            {selectedPlan && !amountIsEditable ? (
              <div>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#555570]">
                  Monto
                </p>
                <div className="flex items-center gap-3 rounded-xl border border-[#303033] bg-[#1C1C1F] px-4 py-3">
                  <Lock className="h-3.5 w-3.5 text-[#555570] shrink-0" />
                  <div className="flex-1">
                    <p className="text-[14px] font-semibold text-white">
                      {selectedPlan.currency} {selectedPlan.price.toLocaleString("es-AR")}
                    </p>
                    <p className="text-[10px] text-[#555570]">Monto definido por el plan seleccionado.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setManualOverride(true)}
                    className="text-[10px] text-[#9745F5] hover:underline whitespace-nowrap"
                  >
                    Registrar ajuste manual
                  </button>
                </div>
                {/* keep the hidden input so RHF still has a value */}
                <input type="hidden" {...register("amount", { valueAsNumber: true })} />
              </div>
            ) : (
              <FormField
                label={
                  manualOverride
                    ? "Monto ajustado"
                    : "Monto"
                }
                error={errors.amount?.message}
                required
              >
                {manualOverride && (
                  <div className="mb-1.5 flex items-center gap-1.5 text-[10px] text-amber-400">
                    <AlertTriangle className="h-3 w-3" />
                    Estás ingresando un monto distinto al del plan.
                  </div>
                )}
                <Input
                  {...register("amount", { valueAsNumber: true })}
                  type="number"
                  step="0.01"
                  min={0}
                  placeholder="8500"
                  error={!!errors.amount}
                />
              </FormField>
            )}
          </div>

          {/* Manual reason — required if adjustment or override */}
          {(isManualType || manualOverride) && (
            <FormField
              label="Motivo del ajuste"
              required
              className="col-span-2"
              error={!watch("manualReason") && isSubmitting ? "Requerido para ajuste manual" : undefined}
            >
              <Input
                {...register("manualReason")}
                placeholder="Ej: Descuento especial, corrección, etc."
              />
            </FormField>
          )}

          <FormField label="Fecha de vencimiento" error={errors.dueDate?.message} required>
            <Input {...register("dueDate")} type="date" error={!!errors.dueDate} />
          </FormField>
          <FormField label="Estado" required>
            <Select {...register("status")}>
              <option value="pending">Pendiente</option>
              <option value="paid">Pagado</option>
              <option value="overdue">Vencido</option>
            </Select>
          </FormField>
          <FormField label="Método de pago">
            <Select {...register("method")}>
              <option value="">Sin especificar</option>
              <option value="cash">Efectivo</option>
              <option value="card">Tarjeta</option>
              <option value="transfer">Transferencia</option>
              <option value="mercadopago">MercadoPago</option>
              <option value="other">Otro</option>
            </Select>
          </FormField>
          <FormField label="Notas" className="col-span-2">
            <Textarea {...register("notes")} rows={2} placeholder="Notas internas..." />
          </FormField>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={handleClose}>Cancelar</Button>
          <Button type="submit" loading={isSubmitting}>Registrar pago</Button>
        </div>
      </form>
    </Modal>
  );
}

type LocalPayment = { method?: "cash" | "card" | "transfer" | "mercadopago" | "other" };
