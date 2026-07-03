"use client";

import { useState, useEffect, startTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { Stepper } from "@/components/ui/stepper";
import { FormField, Input, Select, Textarea } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useClassesStore } from "@/stores/classes-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useChainsStore } from "@/stores/chains-store";
import { useRoomsStore } from "@/stores/rooms-store";
import { useToastStore } from "@/stores/toast-store";
import type { ClassType, ClassLevel, GymClass } from "@/types";
import { Calendar, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = ["Datos básicos", "Programación", "Capacidad", "Confirmar"];

const WEEK_DAYS = [
  { key: "lunes", label: "L" },
  { key: "martes", label: "M" },
  { key: "miercoles", label: "X" },
  { key: "jueves", label: "J" },
  { key: "viernes", label: "V" },
  { key: "sabado", label: "S" },
  { key: "domingo", label: "D" },
];

const step1Schema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres"),
  type: z.string().min(1, "Seleccioná un tipo"),
  level: z.string().optional(),
  description: z.string().max(300).optional(),
});

const step3Schema = z.object({
  capacity: z.number().min(1, "Mínimo 1 cupo"),
  waitlist: z.boolean(),
  requiresBooking: z.boolean(),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step3Data = z.infer<typeof step3Schema>;

interface ScheduleState {
  mode: "once" | "recurring";
  chainId: string;
  branchId: string;
  coachId: string;
  salonId: string;
  // Mode once
  date: string;
  startTime: string;
  endTime: string;
  // Mode recurring
  recurDays: string[];
  recurStartDate: string;
  recurEndDate: string;
}

function calcDurationMinutes(start: string, end: string): number {
  if (!start || !end) return 60;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const diff = (eh * 60 + em) - (sh * 60 + sm);
  return diff > 0 ? diff : 60;
}

interface Props {
  open: boolean;
  onClose: () => void;
  defaultBranchId?: string;
  mode?: "create" | "edit";
  initialData?: GymClass;
}

export function CreateClassWizard({ open, onClose, defaultBranchId, mode = "create", initialData }: Props) {
  const { addClass, updateClass } = useClassesStore();
  const coaches = useCoachesStore((s) => s.coaches);
  const branches = useBranchesStore((s) => s.branches);
  const chains = useChainsStore((s) => s.chains);
  const rooms = useRoomsStore((s) => s.rooms);
  const { assignClassToRoom, unassignClassFromRoom } = useRoomsStore();
  const show = useToastStore((s) => s.show);
  const defaultBranch = branches.find((b) => b.id === defaultBranchId);

  const [step, setStep] = useState(0);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [step3Data, setStep3Data] = useState<Step3Data | null>(null);
  const [schedError, setSchedError] = useState("");
  const [schedule, setSchedule] = useState<ScheduleState>({
    mode: "once",
    chainId: defaultBranch?.chainId ?? "",
    branchId: defaultBranchId ?? "",
    coachId: "",
    salonId: "",
    date: "",
    startTime: "",
    endTime: "",
    recurDays: [],
    recurStartDate: "",
    recurEndDate: "",
  });

  const form1 = useForm<Step1Data>({ resolver: zodResolver(step1Schema) });
  const form3 = useForm<Step3Data>({
    resolver: zodResolver(step3Schema),
    defaultValues: { capacity: 20, waitlist: false, requiresBooking: true },
  });

  useEffect(() => {
    if (open && mode === "edit" && initialData) {
      const dt = new Date(initialData.scheduledAt);
      const date = dt.toISOString().slice(0, 10);
      const startTime = dt.toTimeString().slice(0, 5);
      const endDt = new Date(dt.getTime() + initialData.durationMinutes * 60000);
      const endTime = endDt.toTimeString().slice(0, 5);

      const newSchedule = {
        mode: "once" as const,
        chainId: initialData.chainId ?? branches.find((b) => b.id === initialData.branchId)?.chainId ?? "",
        branchId: initialData.branchId ?? "",
        coachId: initialData.coachId ?? "",
        salonId: initialData.salonId ?? "",
        date,
        startTime,
        endTime,
        recurDays: initialData.recurrenceDays ?? [],
        recurStartDate: date,
        recurEndDate: initialData.recurrenceEndDate ?? "",
      };

      const s1: Step1Data = {
        name: initialData.name,
        type: initialData.type ?? "",
        level: initialData.level ?? "",
        description: initialData.description ?? "",
      };

      const s3: Step3Data = {
        capacity: initialData.capacity,
        waitlist: initialData.waitlist ?? false,
        requiresBooking: initialData.requiresBooking ?? true,
      };

      startTransition(() => {
        setSchedule(newSchedule);
        form1.reset(s1);
        setStep1Data(s1);
        form3.reset(s3);
        setStep3Data(s3);
        setStep(0);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleClose = () => {
    setStep(0);
    setStep1Data(null); setStep3Data(null); setSchedError("");
    setSchedule({
      mode: "once",
      chainId: defaultBranch?.chainId ?? "",
      branchId: defaultBranchId ?? "",
      coachId: "",
      salonId: "",
      date: "",
      startTime: "",
      endTime: "",
      recurDays: [],
      recurStartDate: "",
      recurEndDate: "",
    });
    form1.reset();
    form3.reset({ capacity: 20, waitlist: false, requiresBooking: true });
    onClose();
  };

  const toggleRecurDay = (day: string) => {
    setSchedule((prev) => ({
      ...prev,
      recurDays: prev.recurDays.includes(day)
        ? prev.recurDays.filter((d) => d !== day)
        : [...prev.recurDays, day],
    }));
  };

  const validateSchedule = () => {
    if (schedule.mode === "once") {
      if (!schedule.date && !schedule.startTime && !schedule.endTime) {
        setSchedError("");
        return true;
      }
      if (!schedule.date) { setSchedError("Ingresá una fecha o dejá la programación vacía"); return false; }
      if (!schedule.startTime) { setSchedError("Ingresá la hora de inicio o dejá la programación vacía"); return false; }
      if (schedule.endTime && calcDurationMinutes(schedule.startTime, schedule.endTime) <= 0) {
        setSchedError("La hora de fin debe ser posterior a la hora de inicio"); return false;
      }
    } else {
      if (schedule.recurDays.length === 0) { setSchedError("Seleccioná al menos un día"); return false; }
      if (!schedule.startTime) { setSchedError("Ingresá la hora de inicio"); return false; }
      if (schedule.endTime && calcDurationMinutes(schedule.startTime, schedule.endTime) <= 0) {
        setSchedError("La hora de fin debe ser posterior a la hora de inicio"); return false;
      }
    }
    setSchedError("");
    return true;
  };

  const handleScheduleNext = () => {
    if (validateSchedule()) setStep(2);
  };

  const handleConfirm = () => {
    if (!step1Data || !step3Data) return;

    const hasConcreteSchedule = schedule.mode === "once"
      ? !!schedule.date && !!schedule.startTime
      : schedule.recurDays.length > 0 && !!schedule.startTime;

    const scheduledAt = schedule.mode === "once" && hasConcreteSchedule
      ? `${schedule.date}T${schedule.startTime}`
      : schedule.mode === "recurring" && schedule.recurStartDate
        ? `${schedule.recurStartDate}T${schedule.startTime}`
        : hasConcreteSchedule
          ? new Date().toISOString().split("T")[0] + `T${schedule.startTime}`
          : "";

    const durationMinutes = calcDurationMinutes(schedule.startTime, schedule.endTime);

    const classData = {
      name: step1Data.name,
      type: step1Data.type as ClassType,
      level: step1Data.level ? step1Data.level as ClassLevel : undefined,
      description: step1Data.description || undefined,
      coachId: schedule.coachId,
      chainId: schedule.chainId || undefined,
      branchId: schedule.branchId,
      salonId: schedule.salonId || undefined,
      scheduledAt,
      durationMinutes,
      capacity: step3Data.capacity,
      waitlist: step3Data.waitlist,
      requiresBooking: step3Data.requiresBooking,
      recurrence: schedule.mode === "recurring" ? "custom" as const : undefined,
      recurrenceDays: schedule.mode === "recurring" && schedule.recurDays.length > 0 ? schedule.recurDays : undefined,
      recurrenceEndDate: schedule.mode === "recurring" && schedule.recurEndDate ? schedule.recurEndDate : undefined,
    };

    if (mode === "edit" && initialData) {
      updateClass(initialData.id, classData);
      if (initialData.salonId && initialData.salonId !== schedule.salonId) {
        unassignClassFromRoom(initialData.salonId, initialData.id);
      }
      if (schedule.salonId) assignClassToRoom(schedule.salonId, initialData.id);
      show("Clase actualizada correctamente");
    } else {
      const created = addClass({ ...classData, status: schedule.branchId && hasConcreteSchedule ? "scheduled" : "draft" });
      if (schedule.salonId) assignClassToRoom(schedule.salonId, created.id);
      show(schedule.branchId && hasConcreteSchedule ? "Clase creada correctamente" : "Clase guardada como borrador");
    }
    handleClose();
  };

  const coachName = coaches.find((c) => c.id === schedule.coachId)?.name ?? "Sin instructor asignado";
  const selectedBranch = branches.find((b) => b.id === schedule.branchId);
  const branchName = selectedBranch?.name ?? "—";
  const selectedSalon = rooms.find((r) => r.id === schedule.salonId);
  const branchSalons = rooms.filter((r) => r.branchId === schedule.branchId);
  const branchOptions = schedule.chainId ? branches.filter((b) => b.chainId === schedule.chainId) : branches;
  const coachOptions = schedule.branchId
    ? coaches.filter((c) => c.status === "active" && (c.branchId === schedule.branchId || c.branchIds?.includes(schedule.branchId)))
    : coaches.filter((c) => c.status === "active");
  const durationPreview = schedule.startTime && schedule.endTime
    ? `${calcDurationMinutes(schedule.startTime, schedule.endTime)} min`
    : "—";

  return (
    <Modal open={open} onClose={handleClose} title={mode === "edit" ? `EDITAR CLASE — PASO ${step + 1}` : `CREAR CLASE — PASO ${step + 1}`} description={STEPS[step]} size="md">
      <Stepper steps={STEPS} current={step} className="mb-6" />

      {/* Step 1 — Datos básicos */}
      {step === 0 && (
        <form onSubmit={form1.handleSubmit((d) => { setStep1Data(d); setStep(1); })} className="flex flex-col gap-4">
          <FormField label="Nombre de la clase" error={form1.formState.errors.name?.message} required>
            <Input {...form1.register("name")} placeholder="Ej: CrossFit Matutino" error={!!form1.formState.errors.name} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Tipo" error={form1.formState.errors.type?.message} required>
              <Select {...form1.register("type")} error={!!form1.formState.errors.type}>
                <option value="">Tipo</option>
                <option value="functional">Funcional</option>
                <option value="spinning">Spinning</option>
                <option value="musculacion">Musculación</option>
                <option value="yoga">Yoga</option>
                <option value="pilates">Pilates</option>
                <option value="boxeo">Boxeo</option>
                <option value="hiit">HIIT</option>
                <option value="crossfit">CrossFit</option>
                <option value="otro">Otro</option>
              </Select>
            </FormField>
            <FormField label="Nivel (opcional)">
              <Select {...form1.register("level")}>
                <option value="">Sin especificar</option>
                <option value="beginner">Inicial</option>
                <option value="intermediate">Intermedio</option>
                <option value="advanced">Avanzado</option>
              </Select>
            </FormField>
          </div>
          <FormField label="Descripción (opcional)">
            <Textarea {...form1.register("description")} rows={2} placeholder="Descripción breve de la clase..." />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose}>Cancelar</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {/* Step 2 — Programación (merged) */}
      {step === 1 && (
        <div className="flex flex-col gap-5">
          <div className="rounded-xl border border-[#28282C] bg-[#1C1C1F] px-4 py-3">
            <p className="text-[12px] font-semibold text-white">Ubicación opcional</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#555570]">
              Podés crear una clase general sin sede ni salón y asignarla después desde un salón.
            </p>
          </div>

          {/* Cadena + Sede */}
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Cadena (opcional)">
              <Select
                value={schedule.chainId}
                onChange={(e) => setSchedule((s) => ({ ...s, chainId: e.target.value, branchId: "", salonId: "", coachId: "" }))}
              >
                <option value="">Sin cadena</option>
                {chains.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </FormField>
            <FormField label="Sede (opcional)">
              <Select
                value={schedule.branchId}
                onChange={(e) => {
                  const nextBranch = branches.find((b) => b.id === e.target.value);
                  setSchedule((s) => ({ ...s, branchId: e.target.value, chainId: nextBranch?.chainId ?? s.chainId, salonId: "", coachId: "" }));
                }}
              >
                <option value="">Sin sede</option>
                {branchOptions.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </Select>
            </FormField>
          </div>

          {/* Salón + Instructor */}
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Instructor (opcional)">
              <Select
                value={schedule.coachId}
                onChange={(e) => setSchedule((s) => ({ ...s, coachId: e.target.value }))}
              >
                <option value="">Sin instructor</option>
                {coachOptions.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Salón (opcional)">
              <Select
                value={schedule.salonId}
                disabled={!schedule.branchId}
                onChange={(e) => setSchedule((s) => ({ ...s, salonId: e.target.value }))}
              >
                <option value="">Sin salón asignado</option>
                {branchSalons.map((salon) => (
                  <option key={salon.id} value={salon.id}>
                    {salon.name}{salon.capacity ? ` · ${salon.capacity} cupos` : ""}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
          {schedule.branchId && branchSalons.length === 0 && (
            <p className="text-[11px] text-[#F59E0B]">Esta sede todavía no tiene salones creados.</p>
          )}

          {/* Mode selector */}
          <div className="flex gap-2">
            {(["once", "recurring"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setSchedule((s) => ({ ...s, mode: m, recurDays: [] }))}
                className={cn(
                  "flex-1 rounded-xl border px-4 py-3 text-[12px] font-semibold transition-all",
                  schedule.mode === m
                    ? "border-[#9745F5] bg-[#9745F5]/10 text-white"
                    : "border-[#303033] bg-[#1C1C1F] text-[#555570] hover:border-[#3D3D40]"
                )}
              >
                {m === "once" ? "Una sola vez" : "Recurrente"}
              </button>
            ))}
          </div>

          {/* Mode A: One-time */}
          {schedule.mode === "once" && (
            <div className="flex flex-col gap-3">
              <FormField label="Fecha" required>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555570] pointer-events-none z-10" />
                  <Input
                    type="date"
                    className="pl-10"
                    value={schedule.date}
                    onChange={(e) => setSchedule((s) => ({ ...s, date: e.target.value }))}
                  />
                </div>
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Hora de inicio" required>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555570] pointer-events-none z-10" />
                    <Input
                      type="time"
                      className="pl-10"
                      value={schedule.startTime}
                      onChange={(e) => setSchedule((s) => ({ ...s, startTime: e.target.value }))}
                    />
                  </div>
                </FormField>
                <FormField label="Hora de fin">
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555570] pointer-events-none z-10" />
                    <Input
                      type="time"
                      className="pl-10"
                      value={schedule.endTime}
                      onChange={(e) => setSchedule((s) => ({ ...s, endTime: e.target.value }))}
                    />
                  </div>
                </FormField>
              </div>
              {schedule.startTime && schedule.endTime && (
                <p className="text-[11px] text-[#44C8F5]">Duración: {durationPreview}</p>
              )}
            </div>
          )}

          {/* Mode B: Recurring */}
          {schedule.mode === "recurring" && (
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-[11px] font-semibold text-[#8888AA] mb-2">Días de la semana</p>
                <div className="flex gap-2">
                  {WEEK_DAYS.map(({ key, label }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleRecurDay(key)}
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-xl text-[12px] font-bold transition-all",
                        schedule.recurDays.includes(key)
                          ? "bg-[#9745F5] text-white"
                          : "border border-[#303033] bg-[#1C1C1F] text-[#555570] hover:text-white"
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Hora de inicio" required>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555570] pointer-events-none z-10" />
                    <Input
                      type="time"
                      className="pl-10"
                      value={schedule.startTime}
                      onChange={(e) => setSchedule((s) => ({ ...s, startTime: e.target.value }))}
                    />
                  </div>
                </FormField>
                <FormField label="Hora de fin">
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555570] pointer-events-none z-10" />
                    <Input
                      type="time"
                      className="pl-10"
                      value={schedule.endTime}
                      onChange={(e) => setSchedule((s) => ({ ...s, endTime: e.target.value }))}
                    />
                  </div>
                </FormField>
              </div>
              {schedule.startTime && schedule.endTime && (
                <p className="text-[11px] text-[#44C8F5]">Duración: {durationPreview}</p>
              )}
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Fecha de inicio (opcional)">
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555570] pointer-events-none z-10" />
                    <Input
                      type="date"
                      className="pl-10"
                      value={schedule.recurStartDate}
                      onChange={(e) => setSchedule((s) => ({ ...s, recurStartDate: e.target.value }))}
                    />
                  </div>
                </FormField>
                <FormField label="Fecha de fin (opcional)">
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#555570] pointer-events-none z-10" />
                    <Input
                      type="date"
                      className="pl-10"
                      value={schedule.recurEndDate}
                      onChange={(e) => setSchedule((s) => ({ ...s, recurEndDate: e.target.value }))}
                    />
                  </div>
                </FormField>
              </div>
            </div>
          )}

          {schedError && <p className="text-[11px] text-red-400">{schedError}</p>}

          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(0)}>Atrás</Button>
            <Button type="button" onClick={handleScheduleNext}>Siguiente</Button>
          </div>
        </div>
      )}

      {/* Step 3 — Capacidad */}
      {step === 2 && (
        <form onSubmit={form3.handleSubmit((d) => { setStep3Data(d); setStep(3); })} className="flex flex-col gap-4">
          <FormField label="Cupos totales" error={form3.formState.errors.capacity?.message} required>
            <Input {...form3.register("capacity", { valueAsNumber: true })} type="number" error={!!form3.formState.errors.capacity} />
          </FormField>
          <div className="flex flex-col gap-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" {...form3.register("waitlist")} className="h-4 w-4 rounded accent-[#9745F5]" />
              <div>
                <p className="text-[13px] font-medium text-white">Lista de espera</p>
                <p className="text-[11px] text-[#555570]">Permite socios en espera si se llena la clase</p>
              </div>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" {...form3.register("requiresBooking")} className="h-4 w-4 rounded accent-[#9745F5]" />
              <div>
                <p className="text-[13px] font-medium text-white">Requiere reserva previa</p>
                <p className="text-[11px] text-[#555570]">Los socios deben reservar desde la app</p>
              </div>
            </label>
          </div>
          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(1)}>Atrás</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {/* Step 4 — Confirmar */}
      {step === 3 && step1Data && step3Data && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-[#1C1C1F] p-4 flex flex-col gap-2">
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-1">Resumen</p>
            <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Clase</span><span className="text-[12px] font-semibold text-white">{step1Data.name}</span></div>
            <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Tipo</span><span className="text-[12px] text-white capitalize">{step1Data.type}</span></div>
            <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Instructor</span><span className="text-[12px] text-white">{coachName}</span></div>
            <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Sede</span><span className="text-[12px] text-white">{branchName}</span></div>
            <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Salón</span><span className="text-[12px] text-white">{selectedSalon?.name ?? "Sin salón"}</span></div>
            <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Cupos</span><span className="text-[12px] text-white">{step3Data.capacity}</span></div>
            <div className="flex justify-between">
              <span className="text-[12px] text-[#8888AA]">Duración</span>
              <span className="text-[12px] text-white">{durationPreview}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[12px] text-[#8888AA]">Programación</span>
              <span className="text-[12px] text-white">
                {schedule.mode === "once"
                  ? schedule.date ? `Una vez · ${schedule.date}` : "Sin programar"
                  : `Recurrente · ${schedule.recurDays.length} días/sem`}
              </span>
            </div>
            {schedule.mode === "recurring" && (
              <div className="flex justify-between">
                <span className="text-[12px] text-[#8888AA]">Vigencia</span>
                <span className="text-[12px] text-white">
                  {schedule.recurStartDate || "Desde creación"}{" · "}{schedule.recurEndDate || "Sin fecha de fin"}
                </span>
              </div>
            )}
          </div>
          <div className="flex justify-between gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(2)}>Atrás</Button>
            <Button variant="secondary" onClick={handleConfirm}>{mode === "edit" ? "Guardar cambios" : "Crear clase"}</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
