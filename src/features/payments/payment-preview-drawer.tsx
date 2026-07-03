"use client";

import { useRouter } from "next/navigation";
import { Drawer, DrawerSection, DrawerField, DrawerKpi } from "@/components/ui/drawer";
import { DotBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePaymentsStore } from "@/stores/payments-store";
import { useToastStore } from "@/stores/toast-store";
import { CheckCircle2, Trash2, Edit, ExternalLink } from "lucide-react";
import type { Payment } from "@/types";

const METHOD_LABELS: Record<string, string> = {
  cash: "Efectivo",
  card: "Tarjeta",
  transfer: "Transferencia",
  mercadopago: "MercadoPago",
  other: "Otro",
};

interface Props {
  payment: Payment | null;
  open: boolean;
  onClose: () => void;
  onEdit: (p: Payment) => void;
  onDelete: (p: Payment) => void;
}

export function PaymentPreviewDrawer({ payment, open, onClose, onEdit, onDelete }: Props) {
  const router = useRouter();
  const { markAsPaid } = usePaymentsStore();
  const show = useToastStore((s) => s.show);

  if (!payment) return null;

  const handleMarkPaid = () => {
    markAsPaid(payment.id);
    show("Pago marcado como pagado");
    onClose();
  };

  const kpis = [
    { label: "Monto", value: `$${payment.amount.toLocaleString("es-AR")}`, color: "text-[#44C8F5]" },
    { label: "Estado", value: <DotBadge status={payment.status} /> },
    { label: "Vencimiento", value: payment.dueDate },
    { label: "Método", value: payment.method ? METHOD_LABELS[payment.method] : "—" },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={payment.memberName}
      subtitle={payment.membershipType}
      actions={
        <div className="flex flex-col gap-2">
          <Button variant="secondary" className="w-full" onClick={() => { onClose(); router.push(`/payments/${payment.id}`); }}>
            <ExternalLink className="h-3.5 w-3.5" />
            Ver pago completo
          </Button>
          {payment.status !== "paid" && (
            <Button variant="primary" className="w-full" onClick={handleMarkPaid}>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Marcar como pagado
            </Button>
          )}
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={() => onEdit(payment)}>
              <Edit className="h-3.5 w-3.5" />
              Editar
            </Button>
            <Button variant="danger" size="sm" className="flex-1" onClick={() => onDelete(payment)}>
              <Trash2 className="h-3.5 w-3.5" />
              Anular
            </Button>
          </div>
        </div>
      }
    >
      <DrawerKpi items={kpis} />

      <DrawerSection title="Detalle del pago">
        <DrawerField label="Socio" value={payment.memberName} />
        <DrawerField label="Concepto" value={payment.membershipType} />
        <DrawerField label="Monto" value={`$${payment.amount.toLocaleString("es-AR")}`} />
        <DrawerField label="Estado" value={<DotBadge status={payment.status} />} />
        <DrawerField label="Fecha de vencimiento" value={payment.dueDate} />
        <DrawerField label="Fecha de pago" value={payment.paidAt ?? "—"} />
        <DrawerField label="Método de pago" value={payment.method ? METHOD_LABELS[payment.method] : "—"} />
        {payment.notes && <DrawerField label="Notas" value={payment.notes} />}
      </DrawerSection>
    </Drawer>
  );
}
