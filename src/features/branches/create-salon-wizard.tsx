"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { Stepper } from "@/components/ui/stepper";
import { FormField, Input, Select } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useRoomsStore } from "@/stores/rooms-store";
import { useClassesStore } from "@/stores/classes-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useToastStore } from "@/stores/toast-store";
import { TRAINING_FOCUS_OPTIONS } from "@/types";
import type { Room, RoomType } from "@/types";
import { cn } from "@/lib/utils";

const STEPS = ["Identificación", "Enfoque", "Capacidad", "Asignaciones", "Confirmar"];

const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  musculacion: "Musculación",
  clases: "Clases grupales",
  mixto: "Mixto",
  cardio: "Cardio",
  funcional: "Funcional",
  stretching: "Stretching / Movilidad",
};

const step1Schema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres"),
  type: z.string().min(1, "Seleccioná un tipo"),
  description: z.string().max(200).optional(),
});

type Step1Data = z.infer<typeof step1Schema>;

interface Props {
  branchId: string;
  open: boolean;
  onClose: () => void;
  mode?: "create" | "edit";
  initialData?: Room;
}

export function CreateSalonWizard({ branchId, open, onClose, mode = "create", initialData }: Props) {
  const { addRoom, updateRoom } = useRoomsStore();
  const classes = useClassesStore((s) => s.classes);
  const updateClass = useClassesStore((s) => s.updateClass);
  const coaches = useCoachesStore((s) => s.coaches);
  const show = useToastStore((s) => s.show);

  const [step, setStep] = useState(0);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [focus, setFocus] = useState<string[]>([]);
  const [capacity, setCapacity] = useState(40);
  const [useGroupCapacity, setUseGroupCapacity] = useState(false);
  const [groupCapacities, setGroupCapacities] = useState<Record<string, number>>({});
  const [assignedClassIds, setAssignedClassIds] = useState<string[]>([]);
  const [assignedCoachIds, setAssignedCoachIds] = useState<string[]>([]);

  const form1 = useForm<Step1Data>({ resolver: zodResolver(step1Schema) });

  useEffect(() => {
    if (open && mode === "edit" && initialData) {
      form1.reset({
        name: initialData.name,
        type: initialData.type,
        description: initialData.description ?? "",
      });
      setFocus(initialData.trainingFocus ?? []); // eslint-disable-line react-hooks/set-state-in-effect
      setCapacity(initialData.capacity ?? 40);
      const hasByGroup = !!initialData.capacityByGroup && Object.keys(initialData.capacityByGroup).length > 0;
      setUseGroupCapacity(hasByGroup);
      setGroupCapacities(initialData.capacityByGroup ?? {});
      setAssignedClassIds(initialData.assignedClassIds ?? []);
      setAssignedCoachIds(initialData.assignedCoachIds ?? []);
      setStep(0);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleClose = () => {
    setStep(0); setStep1Data(null); setFocus([]); setCapacity(40);
    setUseGroupCapacity(false); setGroupCapacities({});
    setAssignedClassIds([]); setAssignedCoachIds([]);
    form1.reset();
    onClose();
  };

  const toggleFocus = (f: string) =>
    setFocus((prev) => prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]);

  const handleConfirm = () => {
    if (!step1Data) return;
    const finalCapacity = useGroupCapacity && totalGroupCapacity > 0 ? totalGroupCapacity : capacity;

    if (mode === "edit" && initialData) {
      updateRoom(initialData.id, {
        name: step1Data.name,
        type: step1Data.type as RoomType,
        description: step1Data.description || undefined,
        trainingFocus: focus,
        capacity: finalCapacity,
        capacityByGroup: useGroupCapacity && Object.keys(groupCapacities).length > 0 ? groupCapacities : undefined,
        assignedClassIds,
        assignedCoachIds,
      });
      const removedClassIds = (initialData.assignedClassIds ?? []).filter((id) => !assignedClassIds.includes(id));
      removedClassIds.forEach((id) => updateClass(id, { salonId: undefined }));
      assignedClassIds.forEach((id) => updateClass(id, { branchId, salonId: initialData.id }));
      show(`Salón "${step1Data.name}" actualizado correctamente`);
    } else {
      const created = addRoom({
        branchId,
        name: step1Data.name,
        type: step1Data.type as RoomType,
        description: step1Data.description || undefined,
        trainingFocus: focus,
        capacity: finalCapacity,
        capacityByGroup: useGroupCapacity && Object.keys(groupCapacities).length > 0 ? groupCapacities : undefined,
        assignedClassIds,
        assignedCoachIds,
        status: "active",
      });
      assignedClassIds.forEach((id) => updateClass(id, { branchId, salonId: created.id }));
      show(`Salón "${step1Data.name}" creado correctamente`);
    }
    handleClose();
  };

  const totalGroupCapacity = Object.values(groupCapacities).reduce((a, b) => a + b, 0);
  const isEdit = mode === "edit";
  const wizardTitle = isEdit ? `EDITAR SALÓN — PASO ${step + 1}` : `CREAR SALÓN — PASO ${step + 1}`;
  const classOptions = classes.filter((cls) => !cls.branchId || cls.branchId === branchId || assignedClassIds.includes(cls.id));
  const coachOptions = coaches.filter((coach) => coach.branchId === branchId || coach.branchIds?.includes(branchId) || assignedCoachIds.includes(coach.id));
  const toggleClass = (classId: string) =>
    setAssignedClassIds((prev) => prev.includes(classId) ? prev.filter((id) => id !== classId) : [...prev, classId]);
  const toggleCoach = (coachId: string) =>
    setAssignedCoachIds((prev) => prev.includes(coachId) ? prev.filter((id) => id !== coachId) : [...prev, coachId]);

  return (
    <Modal open={open} onClose={handleClose} title={wizardTitle} description={STEPS[step]} size="lg">
      <Stepper steps={STEPS} current={step} className="mb-6" />

      {/* Step 1 — Identificación */}
      {step === 0 && (
        <form onSubmit={form1.handleSubmit((d) => { setStep1Data(d); setStep(1); })} className="flex flex-col gap-4">
          <FormField label="Nombre del salón" error={form1.formState.errors.name?.message} required>
            <Input {...form1.register("name")} placeholder="Ej: Sala Musculación Principal" error={!!form1.formState.errors.name} />
          </FormField>
          <FormField label="Tipo de salón" error={form1.formState.errors.type?.message} required>
            <Select {...form1.register("type")} error={!!form1.formState.errors.type}>
              <option value="">Seleccioná un tipo</option>
              {Object.entries(ROOM_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Descripción (opcional)">
            <Input {...form1.register("description")} placeholder="Breve descripción del salón..." />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose}>Cancelar</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {/* Step 2 — Enfoque */}
      {step === 1 && (
        <div className="flex flex-col gap-4">
          <p className="text-[12px] text-[#555570]">Seleccioná los grupos musculares o usos que tendrá este salón.</p>
          <div className="grid grid-cols-3 gap-2">
            {TRAINING_FOCUS_OPTIONS.map((f) => (
              <button key={f} type="button" onClick={() => toggleFocus(f)}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-[12px] font-medium transition-all",
                  focus.includes(f)
                    ? "border-[#9745F5]/60 bg-[#9745F5]/10 text-white"
                    : "border-[#303033] bg-[#1C1C1F] text-[#555570] hover:text-white hover:border-[#3A3A4A]"
                )}>
                {f}
              </button>
            ))}
          </div>
          {focus.length > 0 && (
            <p className="text-[11px] text-[#9745F5]">{focus.length} seleccionado(s): {focus.join(", ")}</p>
          )}
          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(0)}>Atrás</Button>
            <Button onClick={() => setStep(2)}>Siguiente</Button>
          </div>
        </div>
      )}

      {/* Step 3 — Capacidad */}
      {step === 2 && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            <label className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
              !useGroupCapacity ? "border-[#9745F5]/60 bg-[#9745F5]/10" : "border-[#303033]"
            )}>
              <input type="radio" checked={!useGroupCapacity} onChange={() => setUseGroupCapacity(false)}
                className="mt-0.5 accent-[#9745F5]" />
              <div>
                <p className="text-[13px] font-semibold text-white">Capacidad global</p>
                <p className="text-[11px] text-[#555570]">Número máximo total de personas simultáneas.</p>
              </div>
            </label>
            <label className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
              useGroupCapacity ? "border-[#9745F5]/60 bg-[#9745F5]/10" : "border-[#303033]"
            )}>
              <input type="radio" checked={useGroupCapacity} onChange={() => setUseGroupCapacity(true)}
                className="mt-0.5 accent-[#9745F5]" />
              <div>
                <p className="text-[13px] font-semibold text-white">Capacidad por grupo muscular</p>
                <p className="text-[11px] text-[#555570]">Definí cuántas personas pueden usar cada zona a la vez.</p>
              </div>
            </label>
          </div>

          {!useGroupCapacity ? (
            <div className="flex items-center gap-4 rounded-xl bg-[#1C1C1F] p-4">
              <span className="text-[12px] text-[#8888AA]">Capacidad total</span>
              <input type="number" value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} min={1}
                className="w-24 h-9 rounded-xl border border-[#303033] bg-[#161618] px-3 text-[13px] font-semibold text-white text-center focus:outline-none focus:border-[#9745F5]/50" />
              <span className="text-[12px] text-[#555570]">personas</span>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {focus.map((f) => (
                <div key={f} className="flex items-center justify-between rounded-xl bg-[#1C1C1F] px-4 py-3">
                  <span className="text-[12px] font-semibold text-white">{f}</span>
                  <input type="number" value={groupCapacities[f] ?? 0}
                    onChange={(e) => setGroupCapacities((p) => ({ ...p, [f]: Number(e.target.value) }))}
                    min={0}
                    className="w-20 h-8 rounded-lg border border-[#303033] bg-[#161618] px-2 text-[12px] text-white text-center focus:outline-none" />
                </div>
              ))}
              {focus.length === 0 && (
                <p className="text-[12px] text-[#555570] text-center py-4">Seleccioná grupos musculares en el paso anterior.</p>
              )}
              {totalGroupCapacity > 0 && (
                <p className="text-[11px] text-[#44C8F5]">Total estimado: {totalGroupCapacity} personas</p>
              )}
            </div>
          )}

          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(1)}>Atrás</Button>
            <Button onClick={() => {
              if (useGroupCapacity && totalGroupCapacity > 0) setCapacity(totalGroupCapacity);
              setStep(3);
            }}>
              Siguiente
            </Button>
          </div>
        </div>
      )}

      {/* Step 4 — Asignaciones */}
      {step === 3 && (
        <div className="flex flex-col gap-5">
          <div className="rounded-xl border border-[#28282C] bg-[#1C1C1F] px-4 py-3">
            <p className="text-[12px] font-semibold text-white">Asignaciones opcionales</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#555570]">
              Podés dejar el salón vacío y asignar clases o entrenadores más adelante.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex min-w-0 flex-col gap-2">
              <p className="text-[11px] font-semibold text-[#8888AA]">Clases</p>
              <div className="max-h-44 overflow-y-auto rounded-xl border border-[#303033] bg-[#1C1C1F]">
                {classOptions.length === 0 ? (
                  <p className="px-3 py-4 text-[12px] text-[#555570]">No hay clases disponibles.</p>
                ) : classOptions.map((cls) => (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => toggleClass(cls.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 border-b border-[#202022] px-3 py-2.5 text-left last:border-0 transition-colors",
                      assignedClassIds.includes(cls.id) ? "bg-[#9745F5]/10" : "hover:bg-[#202022]"
                    )}
                  >
                    <span className="min-w-0 truncate text-[12px] text-white">{cls.name}</span>
                    <span className="shrink-0 text-[10px] text-[#555570]">{cls.status === "draft" ? "Borrador" : `${cls.capacity} cupos`}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <p className="text-[11px] font-semibold text-[#8888AA]">Entrenadores</p>
              <div className="max-h-44 overflow-y-auto rounded-xl border border-[#303033] bg-[#1C1C1F]">
                {coachOptions.length === 0 ? (
                  <p className="px-3 py-4 text-[12px] text-[#555570]">No hay entrenadores disponibles.</p>
                ) : coachOptions.map((coach) => (
                  <button
                    key={coach.id}
                    type="button"
                    onClick={() => toggleCoach(coach.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 border-b border-[#202022] px-3 py-2.5 text-left last:border-0 transition-colors",
                      assignedCoachIds.includes(coach.id) ? "bg-[#44C8F5]/10" : "hover:bg-[#202022]"
                    )}
                  >
                    <span className="min-w-0 truncate text-[12px] text-white">{coach.name}</span>
                    <span className="shrink-0 text-[10px] text-[#555570]">{coach.specialty}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(2)}>Atrás</Button>
            <Button onClick={() => setStep(4)}>Siguiente</Button>
          </div>
        </div>
      )}

      {/* Step 5 — Confirmar */}
      {step === 4 && step1Data && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-[#1C1C1F] p-4 flex flex-col gap-2.5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-1">Resumen del salón</p>
            {[
              { label: "Nombre", value: step1Data.name },
              { label: "Tipo", value: ROOM_TYPE_LABELS[step1Data.type as RoomType] ?? step1Data.type },
              { label: "Enfoque", value: focus.length > 0 ? focus.join(", ") : "Sin definir" },
              { label: "Capacidad", value: `${useGroupCapacity ? totalGroupCapacity : capacity} personas` },
              { label: "Clases", value: assignedClassIds.length > 0 ? `${assignedClassIds.length} asignada(s)` : "Sin clases" },
              { label: "Entrenadores", value: assignedCoachIds.length > 0 ? `${assignedCoachIds.length} asignado(s)` : "Sin entrenadores" },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between">
                <span className="text-[12px] text-[#8888AA]">{label}</span>
                <span className="text-[12px] text-white">{value}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(3)}>Atrás</Button>
            <Button variant="secondary" onClick={handleConfirm}>
              {isEdit ? "Guardar cambios" : "Crear salón"}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
