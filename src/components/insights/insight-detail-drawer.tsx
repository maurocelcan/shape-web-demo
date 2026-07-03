"use client";

import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerField, DrawerKpi, DrawerSection } from "@/components/ui/drawer";
import { INSIGHT_CATEGORY_LABEL, INSIGHT_SEVERITY_LABEL } from "@/lib/insights/insight-copy";
import type { Insight } from "@/types/insights";

interface InsightDetailDrawerProps {
  insight: Insight | null;
  open: boolean;
  onClose: () => void;
  onAction?: (insight: Insight) => void;
  onMarkReviewed?: (insight: Insight) => void;
}

export function InsightDetailDrawer({ insight, open, onClose, onAction, onMarkReviewed }: InsightDetailDrawerProps) {
  if (!insight) return null;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={insight.title}
      subtitle={`${INSIGHT_CATEGORY_LABEL[insight.category]} · ${INSIGHT_SEVERITY_LABEL[insight.severity]}`}
      width="md"
      actions={
        <div className="flex gap-2">
          {insight.action && (
            <Button variant={insight.severity === "critical" ? "danger" : "primary"} size="sm" className="flex-1" onClick={() => onAction?.(insight)}>
              {insight.action.label}
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => onMarkReviewed?.(insight)}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            Revisado
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        {insight.metric && (
          <DrawerKpi items={[{ label: insight.metric.label, value: insight.metric.value }]} />
        )}

        <DrawerSection title="Por qué aparece">
          <p className="text-[13px] leading-relaxed text-[#8888AA]">{insight.description}</p>
        </DrawerSection>

        {insight.evidence && insight.evidence.length > 0 && (
          <DrawerSection title="Datos relevantes">
            {insight.evidence.map((item) => (
              <DrawerField key={item.label} label={item.label} value={item.value} />
            ))}
          </DrawerSection>
        )}

        <DrawerSection title="Recomendación">
          <p className="text-[13px] leading-relaxed text-[#8888AA]">
            {insight.action
              ? `Siguiente paso sugerido: ${insight.action.label}.`
              : "Revisar este caso y marcarlo como revisado cuando corresponda."}
          </p>
        </DrawerSection>

        <DrawerSection title="Contexto">
          <DrawerField label="Entidad relacionada" value={insight.entityId ?? "Vista actual"} />
          <DrawerField label="Fecha" value={insight.createdAt} />
        </DrawerSection>
      </div>
    </Drawer>
  );
}
