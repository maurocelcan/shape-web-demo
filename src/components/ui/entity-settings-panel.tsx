"use client";

import { Button } from "@/components/ui/button";

export type SettingsField = {
  label: string;
  value?: string | number | null;
  swatch?: string;
};

export type SettingsSectionData = {
  title: string;
  fields?: SettingsField[];
  chips?: string[];
};

interface EntitySettingsPanelProps {
  sections: SettingsSectionData[];
  onEdit?: () => void;
  onDeactivate?: () => void;
  onDelete?: () => void;
}

export function EntitySettingsPanel({ sections, onEdit, onDeactivate, onDelete }: EntitySettingsPanelProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {sections.map((section) => (
        <section key={section.title} className="rounded-2xl bg-[#161618] p-5">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">{section.title}</p>
          {section.fields && (
            <div className="flex flex-col">
              {section.fields.map((field) => (
                <div key={field.label} className="flex items-center justify-between gap-4 border-b border-[#28282C] py-2.5 last:border-0">
                  <span className="text-[12px] text-[#555570]">{field.label}</span>
                  <span className="flex min-w-0 items-center gap-2 text-right text-[12px] font-medium text-white">
                    {field.swatch && <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: field.swatch }} />}
                    <span className="truncate">{field.value || "—"}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
          {section.chips && (
            <div className="flex flex-wrap gap-2">
              {section.chips.length > 0 ? section.chips.map((chip) => (
                <span key={chip} className="rounded-full bg-[#28282C] px-2.5 py-1 text-[11px] text-[#8888AA]">{chip}</span>
              )) : <p className="text-[12px] text-[#555570]">Sin datos configurados.</p>}
            </div>
          )}
        </section>
      ))}

      <section className="rounded-2xl border border-red-500/10 bg-[#161618] p-5 lg:col-span-2">
        <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Acciones</p>
        <div className="flex flex-wrap gap-2">
          {onEdit && <Button variant="primary" size="sm" onClick={onEdit}>Editar configuración</Button>}
          {onDeactivate && <Button variant="outline" size="sm" onClick={onDeactivate}>Desactivar</Button>}
          {onDelete && <Button variant="danger" size="sm" onClick={onDelete}>Eliminar</Button>}
        </div>
      </section>
    </div>
  );
}
