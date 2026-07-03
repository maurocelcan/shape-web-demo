"use client";

import { useParams, useRouter } from "next/navigation";
import { usePaymentsStore } from "@/stores/payments-store";
import { useToastStore } from "@/stores/toast-store";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { DotBadge } from "@/components/ui/badge";
import { InsightsSection } from "@/components/insights/insights-section";
import { generateInsightsForContext } from "@/lib/insights/insights-engine";
import { useInsightsData } from "@/lib/insights/use-insights-data";
import { cn } from "@/lib/utils";
import { ArrowLeft, CreditCard, CheckCircle2, Trash2 } from "lucide-react";
import { useSectionLoading } from "@/hooks/use-section-loading";
import { SkeletonDetailPage } from "@/components/loaders/skeleton";

const METHOD_LABELS: Record<string, string> = {
  cash: "Efectivo", card: "Tarjeta", transfer: "Transferencia",
  mercadopago: "MercadoPago", other: "Otro",
};

const STATUS_COLORS: Record<string, string> = {
  paid: "text-green-400", pending: "text-yellow-400",
  overdue: "text-red-400", cancelled: "text-[#555570]",
};

const STATUS_BG: Record<string, string> = {
  paid: "bg-green-400/10", pending: "bg-yellow-400/10",
  overdue: "bg-red-400/10", cancelled: "bg-[#28282C]",
};

const STATUS_LABELS: Record<string, string> = {
  paid: "Pagado", pending: "Pendiente", overdue: "Vencido", cancelled: "Cancelado",
};

export default function PaymentDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { payments, markAsPaid, deletePayment } = usePaymentsStore();
  const show = useToastStore((s) => s.show);
  const user = useAuthStore((s) => s.user);
  const insightsData = useInsightsData();
  const { isLoading } = useSectionLoading("paymentDetail");

  const payment = payments.find((p) => p.id === id);

  if (isLoading) return <SkeletonDetailPage />;

  if (!payment) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="text-[#555570]">Pago no encontrado.</p>
        <Button variant="outline" onClick={() => router.back()}>Volver</Button>
      </div>
    );
  }

  const handleMarkPaid = () => {
    markAsPaid(payment.id);
    show("Pago marcado como pagado", "success");
    router.back();
  };

  const handleDelete = () => {
    deletePayment(payment.id);
    show("Pago anulado", "success");
    router.push("/payments");
  };

  const paymentInsights = user
    ? generateInsightsForContext({ currentUser: user, contextType: "payment", entityId: id, data: insightsData })
    : [];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button onClick={() => router.back()}
          className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg border border-[#303033] text-[#555570] hover:text-white transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex flex-1 items-start gap-4">
          <div className={cn("flex h-14 w-14 items-center justify-center rounded-2xl", STATUS_BG[payment.status])}>
            <CreditCard className={cn("h-6 w-6", STATUS_COLORS[payment.status])} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="font-[var(--font-bebas)] text-4xl tracking-wide text-white leading-none">{payment.memberName}</h1>
              <DotBadge status={payment.status} />
            </div>
            <p className="text-[13px] text-[#6B6B8A] mt-1">{payment.membershipType}</p>
          </div>
          <div className="flex gap-2">
            {payment.status !== "paid" && (
              <Button variant="primary" size="sm" onClick={handleMarkPaid}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Marcar pagado
              </Button>
            )}
            <Button variant="danger" size="sm" onClick={handleDelete}>
              <Trash2 className="h-3.5 w-3.5" />
              Anular
            </Button>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Monto", value: `$${payment.amount.toLocaleString("es-AR")}`, color: "text-[#44C8F5]" },
          { label: "Estado", value: STATUS_LABELS[payment.status] ?? payment.status, color: STATUS_COLORS[payment.status] },
          { label: "Vencimiento", value: payment.dueDate, color: "text-white" },
          { label: "Método", value: payment.method ? METHOD_LABELS[payment.method] : "—", color: "text-[#9745F5]" },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl bg-[#161618] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-3">{kpi.label}</p>
            <p className={cn("font-[var(--font-bebas)] text-2xl leading-none", kpi.color)}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Detalle completo */}
      <div className="max-w-lg rounded-2xl bg-[#161618] p-6 flex flex-col gap-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Detalle del pago</p>
        {[
          { label: "Socio", value: payment.memberName },
          { label: "Concepto", value: payment.membershipType },
          { label: "Monto", value: `$${payment.amount.toLocaleString("es-AR")}` },
          { label: "Estado", value: STATUS_LABELS[payment.status] ?? payment.status },
          { label: "Vencimiento", value: payment.dueDate },
          { label: "Fecha de pago", value: payment.paidAt ?? "—" },
          { label: "Método", value: payment.method ? METHOD_LABELS[payment.method] : "—" },
          ...(payment.notes ? [{ label: "Notas", value: payment.notes }] : []),
        ].map((f) => (
          <div key={f.label} className="flex justify-between border-b border-[#28282C] pb-3 last:border-0">
            <span className="text-[12px] text-[#555570]">{f.label}</span>
            <span className="text-[12px] font-medium text-white">{f.value}</span>
          </div>
        ))}
      </div>

      <InsightsSection
        title="Insights del pago"
        subtitle="Señales financieras y acciones sugeridas para este pago."
        insights={paymentInsights}
        maxItems={3}
      />
    </div>
  );
}
