"use client";

import { X, Printer, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AuthUser } from "@/types";
import type { AnalyticsData } from "@/lib/analytics/analytics-engine";

const ROLE_LABELS: Record<string, string> = {
  shape_super_admin: "Super Administrador",
  chain_admin: "Administrador de Cadena",
  branch_admin: "Administrador de Sede",
  coach: "Entrenador",
  finance_staff: "Staff de Finanzas",
};

const PERIOD_LABELS: Record<string, string> = {
  month: "Junio 2026",
  quarter: "Q2 2026",
  half: "Primer semestre 2026",
  year: "Año 2026",
};

// Dark-theme inline styles for the modal preview
const d = {
  wrap:     { fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", padding: 32, background: "#0D0E1C" } as React.CSSProperties,
  h1:       { fontSize: 24, fontWeight: 800, color: "#FFFFFF", margin: 0 } as React.CSSProperties,
  meta:     { fontSize: 12, color: "#8888AA", marginTop: 6, marginBottom: 28 } as React.CSSProperties,
  sec:      { fontSize: 10, fontWeight: 700, color: "#6B6B9A", textTransform: "uppercase" as const, letterSpacing: "0.15em", borderBottom: "1px solid #28282C", paddingBottom: 6, marginTop: 24, marginBottom: 12 },
  kpiGrid:  { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 8 } as React.CSSProperties,
  kpiCard:  { border: "1px solid #28282C", borderRadius: 10, padding: 14, background: "#161618" } as React.CSSProperties,
  kpiLabel: { fontSize: 9, textTransform: "uppercase" as const, letterSpacing: "0.15em", color: "#555570", marginBottom: 6 } as React.CSSProperties,
  kpiValue: { fontSize: 22, fontWeight: 800, color: "#FFFFFF", lineHeight: 1 } as React.CSSProperties,
  kpiTrend: { fontSize: 10, color: "#8888AA", marginTop: 4 } as React.CSSProperties,
  row:      { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid #1C1C1F", fontSize: 12, color: "#C0C0D8" } as React.CSSProperties,
  rowVal:   { fontWeight: 700, color: "#FFFFFF" } as React.CSSProperties,
  rowSub:   { fontSize: 11, color: "#6B6B8A" } as React.CSSProperties,
  footer:   { marginTop: 32, paddingTop: 12, borderTop: "1px solid #28282C", fontSize: 10, color: "#555570", display: "flex", justifyContent: "space-between" } as React.CSSProperties,
};

/** Converts a React.CSSProperties object to an inline style string for HTML generation */
function css(obj: Record<string, string | number>): string {
  return Object.entries(obj)
    .map(([k, v]) => `${k.replace(/([A-Z])/g, (m) => `-${m.toLowerCase()}`)}:${v}`)
    .join(";");
}

/** Builds light-theme HTML for the print window — independent from the dark modal preview */
function buildPrintHtml(user: AuthUser, data: AnalyticsData, period: string, today: string, scopeName: string): string {
  const L = {
    body:     css({ fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color: "#1a1a2e", background: "#fff", padding: "32px" }),
    h1:       css({ fontSize: "24px", fontWeight: "800", color: "#0a0a1f", margin: "0", lineHeight: "1.2" }),
    meta:     css({ fontSize: "12px", color: "#6b6b9e", marginTop: "6px", marginBottom: "28px" }),
    sec:      css({ fontSize: "10px", fontWeight: "700", color: "#4a4a8e", textTransform: "uppercase", letterSpacing: "0.15em", borderBottom: "1px solid #e0e0f4", paddingBottom: "6px", marginTop: "24px", marginBottom: "12px" }),
    grid:     css({ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "12px", marginBottom: "8px" }),
    card:     css({ border: "1px solid #e0e0f4", borderRadius: "8px", padding: "12px" }),
    lbl:      css({ fontSize: "9px", textTransform: "uppercase", letterSpacing: "0.15em", color: "#8888aa", marginBottom: "4px" }),
    val:      css({ fontSize: "22px", fontWeight: "800", color: "#0a0a1f", lineHeight: "1" }),
    trend:    css({ fontSize: "10px", color: "#6b6b9e", marginTop: "4px" }),
    row:      css({ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f0f0f8", fontSize: "12px", color: "#1a1a2e" }),
    rowVal:   css({ fontWeight: "700", color: "#0a0a1f" }),
    footer:   css({ marginTop: "32px", paddingTop: "12px", borderTop: "1px solid #e0e0f0", fontSize: "10px", color: "#9999bb", display: "flex", justifyContent: "space-between" }),
  };

  const kpiCards = data.kpis.map((k) => `
    <div style="${L.card}">
      <p style="${L.lbl}">${k.label}</p>
      <p style="${L.val}">${k.value}</p>
      ${k.delta != null ? `<p style="${L.trend}">${k.trend === "up" ? "▲" : k.trend === "down" ? "▼" : "−"} ${k.delta > 0 ? `+${k.delta}%` : `${k.delta}%`} vs mes ant.</p>` : ""}
    </div>`).join("");

  const branchRows = data.branchRankings.length > 0 ? `
    <p style="${L.sec}">Sedes por cantidad de socios</p>
    ${data.branchRankings.map((r) => `<div style="${L.row}"><span>${r.name}</span><span style="${L.rowVal}">${r.value.toLocaleString()}</span></div>`).join("")}` : "";

  const chainRows = data.chainRankings.length > 1 ? `
    <p style="${L.sec}">Cadenas por socios</p>
    ${data.chainRankings.map((r) => `<div style="${L.row}"><span>${r.name}</span><span style="${L.rowVal}">${r.value.toLocaleString()}</span></div>`).join("")}` : "";

  const overdueRows = data.overduePayments.length > 0 ? `
    <p style="${L.sec}">Pagos vencidos (${data.overduePayments.length})</p>
    ${data.overduePayments.map((p) => `<div style="${L.row}"><span>${p.memberName}</span><span style="${L.rowVal};color:#c0392b">$${p.amount.toLocaleString("es-AR")}</span></div>`).join("")}` : "";

  const pendingRows = data.pendingPayments.length > 0 ? `
    <p style="${L.sec}">Pagos pendientes (${data.pendingPayments.length})</p>
    ${data.pendingPayments.map((p) => `<div style="${L.row}"><span>${p.memberName}</span><span style="${L.rowVal};color:#b8860b">$${p.amount.toLocaleString("es-AR")}</span></div>`).join("")}` : "";

  const financeRows = data.paidRevenue > 0 ? `
    <p style="${L.sec}">Resumen financiero</p>
    ${[
      { label: "Ingresos cobrados", v: `$${data.paidRevenue.toLocaleString("es-AR")}` },
      { label: "Pendiente de cobro", v: `$${data.pendingAmount.toLocaleString("es-AR")}` },
      { label: "Monto vencido", v: `$${data.overdueAmount.toLocaleString("es-AR")}` },
      { label: "Tasa de cobranza", v: `${data.collectionRate}%` },
    ].map((f) => `<div style="${L.row}"><span>${f.label}</span><span style="${L.rowVal}">${f.v}</span></div>`).join("")}` : "";

  return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"/><title>Informe Shape</title>
<style>*{box-sizing:border-box;margin:0;padding:0}@media print{@page{margin:20mm}}</style>
</head><body style="${L.body}">
<p style="${L.h1}">Informe Shape — ${ROLE_LABELS[user.role] ?? user.role}</p>
<p style="${L.meta}">${scopeName} · Período: ${PERIOD_LABELS[period] ?? period} · Generado: ${today}</p>
<p style="${L.sec}">Indicadores clave</p>
<div style="${L.grid}">${kpiCards}</div>
${branchRows}${chainRows}${overdueRows}${pendingRows}${financeRows}
<div style="${L.footer}"><span>Shape Backoffice · ${today}</span><span>Informe generado automáticamente</span></div>
</body></html>`;
}

interface ReportPreviewModalProps {
  open: boolean;
  onClose: () => void;
  user: AuthUser;
  data: AnalyticsData;
  period: string;
}

export function ReportPreviewModal({ open, onClose, user, data, period }: ReportPreviewModalProps) {
  if (!open) return null;

  const today = new Date().toLocaleDateString("es-AR", { day: "2-digit", month: "long", year: "numeric" });
  const scopeName =
    user.scope.type === "global" ? "Global — todas las cadenas"
    : user.scope.type === "chain" && data.scopedChains.length > 0 ? data.scopedChains[0].name
    : user.scope.type === "branch" && data.scopedBranches.length > 0 ? data.scopedBranches[0].name
    : user.scope.type;

  const handlePrint = () => {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(buildPrintHtml(user, data, period, today, scopeName));
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  const handleCsv = () => {
    const rows = [
      `"Informe Shape — ${ROLE_LABELS[user.role] ?? user.role}"`,
      `"Período:","${PERIOD_LABELS[period] ?? period}"`,
      `"Scope:","${scopeName}"`,
      `"Generado:","${today}"`,
      "", "KPIs", "Métrica,Valor",
      ...data.kpis.map((k) => `"${k.label}","${k.value}"`),
    ];
    if (data.branchRankings.length > 0) {
      rows.push("", "Sedes por socios", "Sede,Socios");
      data.branchRankings.forEach((r) => rows.push(`"${r.name}",${r.value}`));
    }
    if (data.overduePayments.length > 0) {
      rows.push("", "Pagos vencidos", "Socio,Monto,Vencimiento");
      data.overduePayments.forEach((p) => rows.push(`"${p.memberName}","$${p.amount.toLocaleString("es-AR")}","${p.dueDate}"`));
    }
    if (data.pendingPayments.length > 0) {
      rows.push("", "Pagos pendientes", "Socio,Monto,Vencimiento");
      data.pendingPayments.forEach((p) => rows.push(`"${p.memberName}","$${p.amount.toLocaleString("es-AR")}","${p.dueDate}"`));
    }
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `informe-shape-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 flex w-full max-w-3xl max-h-[90vh] flex-col rounded-2xl bg-[#181819] border border-[#28282C] shadow-2xl overflow-hidden">
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#28282C] shrink-0">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-[#555570]">Vista previa</p>
            <p className="text-[16px] font-semibold text-white">Informe Shape</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleCsv}>
              <Download className="h-3.5 w-3.5" />
              CSV
            </Button>
            <Button variant="primary" size="sm" onClick={handlePrint}>
              <Printer className="h-3.5 w-3.5" />
              Imprimir / PDF
            </Button>
            <button
              onClick={onClose}
              className="ml-1 flex h-8 w-8 items-center justify-center rounded-lg border border-[#303033] text-[#555570] hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Dark preview — all styles come from `d.*` inline style objects */}
        <div className="overflow-y-auto" style={d.wrap}>
          <p style={d.h1}>Informe Shape — {ROLE_LABELS[user.role] ?? user.role}</p>
          <p style={d.meta}>{scopeName} · Período: {PERIOD_LABELS[period] ?? period} · Generado: {today}</p>

          <p style={d.sec}>Indicadores clave</p>
          <div style={d.kpiGrid}>
            {data.kpis.map((k) => (
              <div key={k.label} style={d.kpiCard}>
                <p style={d.kpiLabel}>{k.label}</p>
                <p style={d.kpiValue}>{k.value}</p>
                {k.delta != null && (
                  <p style={d.kpiTrend}>
                    {k.trend === "up" ? "▲" : k.trend === "down" ? "▼" : "−"}{" "}
                    {k.delta > 0 ? `+${k.delta}%` : `${k.delta}%`} vs mes ant.
                  </p>
                )}
              </div>
            ))}
          </div>

          {data.branchRankings.length > 0 && (
            <>
              <p style={d.sec}>Sedes por cantidad de socios</p>
              {data.branchRankings.map((r) => (
                <div key={r.id} style={d.row}>
                  <span>{r.name}</span>
                  <span style={d.rowVal}>{r.value.toLocaleString()}</span>
                </div>
              ))}
            </>
          )}

          {data.chainRankings.length > 1 && (
            <>
              <p style={d.sec}>Cadenas por socios</p>
              {data.chainRankings.map((r) => (
                <div key={r.id} style={d.row}>
                  <span>{r.name}</span>
                  <span style={d.rowVal}>{r.value.toLocaleString()}</span>
                </div>
              ))}
            </>
          )}

          {data.overduePayments.length > 0 && (
            <>
              <p style={d.sec}>Pagos vencidos ({data.overduePayments.length})</p>
              {data.overduePayments.map((p) => (
                <div key={p.id} style={d.row}>
                  <span>{p.memberName}</span>
                  <span style={d.rowSub}>{p.membershipType}</span>
                  <span style={d.rowSub}>Vence: {p.dueDate}</span>
                  <span style={{ ...d.rowVal, color: "#FF6B6B" }}>${p.amount.toLocaleString("es-AR")}</span>
                </div>
              ))}
            </>
          )}

          {data.pendingPayments.length > 0 && (
            <>
              <p style={d.sec}>Pagos pendientes ({data.pendingPayments.length})</p>
              {data.pendingPayments.map((p) => (
                <div key={p.id} style={d.row}>
                  <span>{p.memberName}</span>
                  <span style={d.rowSub}>{p.membershipType}</span>
                  <span style={{ ...d.rowVal, color: "#FFD166" }}>${p.amount.toLocaleString("es-AR")}</span>
                </div>
              ))}
            </>
          )}

          {data.paidRevenue > 0 && (
            <>
              <p style={d.sec}>Resumen financiero</p>
              {[
                { label: "Ingresos cobrados", v: `$${data.paidRevenue.toLocaleString("es-AR")}` },
                { label: "Pendiente de cobro", v: `$${data.pendingAmount.toLocaleString("es-AR")}` },
                { label: "Monto vencido", v: `$${data.overdueAmount.toLocaleString("es-AR")}` },
                { label: "Tasa de cobranza", v: `${data.collectionRate}%` },
              ].map((f) => (
                <div key={f.label} style={d.row}>
                  <span>{f.label}</span>
                  <span style={d.rowVal}>{f.v}</span>
                </div>
              ))}
            </>
          )}

          <div style={d.footer}>
            <span>Shape Backoffice · {today}</span>
            <span>Informe generado automáticamente</span>
          </div>
        </div>
      </div>
    </div>
  );
}
