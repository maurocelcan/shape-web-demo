"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { Stepper } from "@/components/ui/stepper";
import { FormField, Input, Select, Textarea, NumberInput } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useRoutinesStore } from "@/stores/routines-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useExercisesStore } from "@/stores/exercises-store";
import { useToastStore } from "@/stores/toast-store";
import type { Routine, RoutineDay, RoutineExercise, RoutineObjective, RoutineLevel, RoutineStatus, ExerciseType, MuscleGroup, PrescriptionType } from "@/types";
import { EXERCISE_TYPE_LABELS, MUSCLE_GROUP_LABELS } from "@/data/mock-exercises";
import { Plus, Trash2, Search, ChevronDown, ChevronUp, Pencil, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = ["General", "Días", "Ejercicios", "Confirmar"];
const MAX_DAYS = 7;

const normalizeStr = (s: string) =>
  s.normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase();

const step1Schema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres"),
  objective: z.string().optional(),
  level: z.string().optional(),
  weeksDuration: z.number().optional(),
  description: z.string().max(400).optional(),
  coachId: z.string().optional(),
});

type Step1Data = z.infer<typeof step1Schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  mode?: "create" | "edit";
  initialData?: Routine;
}

export function CreateRoutineWizard({ open, onClose, mode = "create", initialData }: Props) {
  const { addRoutine, updateRoutine } = useRoutinesStore();
  const coaches = useCoachesStore((s) => s.coaches);
  const { exercises, addExercise } = useExercisesStore();
  const show = useToastStore((s) => s.show);

  const [step, setStep] = useState(0);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [days, setDays] = useState<RoutineDay[]>([]);
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [exerciseSearch, setExerciseSearch] = useState("");
  const [expandedExId, setExpandedExId] = useState<string | null>(null);

  // Rename-in-place state for day step
  const [renamingDayIdx, setRenamingDayIdx] = useState<number | null>(null);
  const [renameInput, setRenameInput] = useState("");

  // Duplicate warning state
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [pendingDuplicateId, setPendingDuplicateId] = useState<string | null>(null);

  // Create exercise form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newExName, setNewExName] = useState("");
  const [newExMuscle, setNewExMuscle] = useState("");
  const [newExType, setNewExType] = useState("");
  const [newExEquip, setNewExEquip] = useState("");
  const [newExDescription, setNewExDescription] = useState("");
  const [newPrescriptionType, setNewPrescriptionType] = useState<PrescriptionType>("reps");
  const [newSets, setNewSets] = useState<number | undefined>(undefined);
  const [newReps, setNewReps] = useState("");
  const [newDurationSeconds, setNewDurationSeconds] = useState<number | undefined>(undefined);
  const [newWeight, setNewWeight] = useState("");
  const [newRestSeconds, setNewRestSeconds] = useState<number | undefined>(undefined);
  const [newNotes, setNewNotes] = useState("");
  const [createError, setCreateError] = useState("");

  const form1 = useForm<Step1Data>({ resolver: zodResolver(step1Schema) });

  useEffect(() => {
    if (open && mode === "edit" && initialData) {
      form1.reset({
        name: initialData.name,
        objective: initialData.objective ?? "",
        level: initialData.level ?? "",
        weeksDuration: initialData.weeksDuration,
        description: initialData.description ?? "",
        coachId: initialData.coachId ?? "",
      });
      setDays(initialData.days.map((d) => ({ // eslint-disable-line react-hooks/set-state-in-effect
        ...d,
        exercises: d.exercises.map((e) => ({ ...e })),
      })));
      setStep(0);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleClose = () => {
    setStep(0);
    setStep1Data(null);
    setDays([]);
    setActiveDayIdx(0);
    setExerciseSearch("");
    setExpandedExId(null);
    setRenamingDayIdx(null);
    setRenameInput("");
    setDuplicateWarning(null);
    setPendingDuplicateId(null);
    setShowCreateForm(false);
    setNewExName(""); setNewExMuscle(""); setNewExType(""); setNewExEquip(""); setNewExDescription("");
    setNewPrescriptionType("reps"); setNewSets(undefined); setNewReps(""); setNewDurationSeconds(undefined);
    setNewWeight(""); setNewRestSeconds(undefined); setNewNotes(""); setCreateError("");
    form1.reset();
    onClose();
  };

  const handleStep1 = form1.handleSubmit((data) => {
    setStep1Data(data);
    if (days.length === 0) {
      setDays([{ id: `day_new_0`, name: "Día 1", order: 1, exercises: [] }]);
    }
    setActiveDayIdx(0);
    setStep(1);
  });

  const addDay = () => {
    if (days.length >= MAX_DAYS) return;
    setDays((prev) => [
      ...prev,
      { id: `day_new_${Date.now()}`, name: `Día ${prev.length + 1}`, order: prev.length + 1, exercises: [] },
    ]);
  };

  const removeDay = (idx: number) => {
    setDays((prev) => prev.filter((_, i) => i !== idx));
    if (activeDayIdx >= idx && activeDayIdx > 0) setActiveDayIdx((p) => p - 1);
  };

  const renameDay = (idx: number, name: string) => {
    setDays((prev) => prev.map((d, i) => (i === idx ? { ...d, name } : d)));
  };

  const startRename = (idx: number) => {
    setRenamingDayIdx(idx);
    setRenameInput(days[idx].name);
  };

  const commitRename = () => {
    if (renamingDayIdx !== null && renameInput.trim()) {
      renameDay(renamingDayIdx, renameInput.trim());
    }
    setRenamingDayIdx(null);
    setRenameInput("");
  };

  const cancelRename = () => {
    setRenamingDayIdx(null);
    setRenameInput("");
  };

  const defaultPrescriptionForExercise = (ex: { type?: ExerciseType; defaultReps?: string; defaultRest?: number; defaultSets?: number }): Partial<RoutineExercise> => {
    const repsLooksLikeTime = /\b(seg|sec|min|s)\b/i.test(ex.defaultReps ?? "");
    if (ex.type === "cardio" || ex.type === "mobility" || ex.type === "warmup" || ex.type === "stretch" || repsLooksLikeTime) {
      return {
        prescriptionType: "time",
        sets: ex.defaultSets ?? 3,
        reps: "",
        durationSeconds: repsLooksLikeTime ? Number.parseInt(ex.defaultReps ?? "60", 10) || 60 : 60,
        rest: ex.defaultRest ?? 30,
        restSeconds: ex.defaultRest ?? 30,
      };
    }
    return {
      prescriptionType: "reps",
      sets: ex.defaultSets ?? 3,
      reps: ex.defaultReps ?? "10-12",
      rest: ex.defaultRest ?? 60,
      restSeconds: ex.defaultRest ?? 60,
    };
  };

  const addExerciseToDay = (
    ex: { id: string; name: string; muscleGroup?: MuscleGroup; type?: ExerciseType; defaultSets?: number; defaultReps?: string; defaultRest?: number },
    prescription?: Partial<RoutineExercise>,
  ) => {
    const defaults = prescription ?? defaultPrescriptionForExercise(ex);
    const newEx: RoutineExercise = {
      id: `re_new_${Date.now()}`,
      exerciseId: ex.id,
      dayId: days[activeDayIdx]?.id,
      order: (days[activeDayIdx]?.exercises.length ?? 0) + 1,
      name: ex.name,
      muscleGroup: ex.muscleGroup,
      sets: defaults.sets ?? 3,
      reps: defaults.reps ?? "",
      weight: defaults.weight,
      durationSeconds: defaults.durationSeconds,
      rest: defaults.restSeconds ?? defaults.rest ?? 60,
      restSeconds: defaults.restSeconds ?? defaults.rest ?? 60,
      notes: defaults.notes,
      prescriptionType: defaults.prescriptionType ?? "reps",
    };
    setDays((prev) =>
      prev.map((d, i) => i === activeDayIdx ? { ...d, exercises: [...d.exercises, newEx] } : d)
    );
    setExpandedExId(newEx.id);
    setDuplicateWarning(null);
    setPendingDuplicateId(null);
  };

  const addExerciseFromLibrary = (exerciseId: string, force = false) => {
    const ex = exercises.find((e) => e.id === exerciseId);
    if (!ex) return;

    const alreadyInDay = days[activeDayIdx]?.exercises.some((e) => e.exerciseId === exerciseId);
    if (alreadyInDay && !force) {
      setDuplicateWarning(ex.name);
      setPendingDuplicateId(exerciseId);
      return;
    }

    addExerciseToDay({ id: ex.id, name: ex.name, muscleGroup: ex.muscleGroup, type: ex.type, defaultSets: ex.defaultSets, defaultReps: ex.defaultReps, defaultRest: ex.defaultRest });
  };

  const forceAddFromLibrary = () => {
    if (pendingDuplicateId) addExerciseFromLibrary(pendingDuplicateId, true);
  };

  const handleCreateExercise = () => {
    if (!newExName.trim()) { setCreateError("El nombre es obligatorio"); return; }
    if (newSets !== undefined && newSets <= 0) { setCreateError("Series debe ser mayor a 0"); return; }
    if ((newPrescriptionType === "time" || newPrescriptionType === "mixed") && newDurationSeconds !== undefined && newDurationSeconds <= 0) {
      setCreateError("La duración debe ser mayor a 0");
      return;
    }
    if (newRestSeconds !== undefined && newRestSeconds < 0) { setCreateError("El descanso no puede ser negativo"); return; }
    setCreateError("");

    const created = addExercise({
      name: newExName.trim(),
      muscleGroup: newExMuscle ? newExMuscle as MuscleGroup : undefined,
      type: newExType ? newExType as ExerciseType : undefined,
      equipment: newExEquip.trim() || undefined,
      description: newExDescription.trim() || undefined,
      defaultSets: 3,
      defaultReps: "10",
      defaultRest: 60,
    });

    addExerciseToDay(
      { id: created.id, name: created.name, muscleGroup: created.muscleGroup, type: created.type },
      {
        prescriptionType: newPrescriptionType,
        sets: newSets ?? 3,
        reps: newPrescriptionType === "time" ? "" : (newReps.slice(0, 24) || "10-12"),
        durationSeconds: newPrescriptionType === "reps" ? undefined : newDurationSeconds,
        weight: newWeight.slice(0, 32) || undefined,
        restSeconds: newRestSeconds ?? 60,
        notes: newNotes.slice(0, 160) || undefined,
      },
    );
    setNewExName(""); setNewExMuscle(""); setNewExType(""); setNewExEquip(""); setNewExDescription("");
    setNewPrescriptionType("reps"); setNewSets(undefined); setNewReps(""); setNewDurationSeconds(undefined);
    setNewWeight(""); setNewRestSeconds(undefined); setNewNotes("");
    setShowCreateForm(false);
    show(`"${created.name}" agregado a ${days[activeDayIdx]?.name ?? "el día"}`, "success");
  };

  const removeExercise = (dayIdx: number, exId: string) => {
    if (expandedExId === exId) setExpandedExId(null);
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIdx ? { ...d, exercises: d.exercises.filter((e) => e.id !== exId) } : d
      )
    );
  };

  const updateExercise = (dayIdx: number, exId: string, data: Partial<RoutineExercise>) => {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIdx
          ? { ...d, exercises: d.exercises.map((e) => e.id === exId ? { ...e, ...data } : e) }
          : d
      )
    );
  };

  const handleConfirm = (publishStatus: RoutineStatus) => {
    if (!step1Data) return;
    const payload = {
      name: step1Data.name,
      objective: (step1Data.objective || "general") as RoutineObjective,
      level: (step1Data.level || "beginner") as RoutineLevel,
      weeksDuration: step1Data.weeksDuration || 4,
      daysPerWeek: days.length,
      description: step1Data.description || undefined,
      coachId: step1Data.coachId || "",
      days,
      status: publishStatus,
    };

    if (mode === "edit" && initialData) {
      updateRoutine(initialData.id, payload);
      show("Rutina actualizada correctamente");
    } else {
      addRoutine(payload);
      show(publishStatus === "draft" ? "Rutina guardada como borrador" : "Rutina publicada correctamente");
    }
    handleClose();
  };

  const filteredExercises = exercises.filter((e) =>
    !exerciseSearch ||
    normalizeStr(e.name).includes(normalizeStr(exerciseSearch)) ||
    normalizeStr(e.muscleGroup ? MUSCLE_GROUP_LABELS[e.muscleGroup] ?? "" : "").includes(normalizeStr(exerciseSearch))
  );

  const getPrescriptionType = (ex: RoutineExercise): PrescriptionType => {
    if (ex.prescriptionType) return ex.prescriptionType;
    if (ex.configType === "time") return "time";
    if (ex.configType === "circuit") return "mixed";
    return "reps";
  };

  const exSummary = (ex: RoutineExercise): string => {
    const pt = getPrescriptionType(ex);
    const rest = ex.restSeconds ?? ex.rest;
    if (pt === "reps") {
      const parts = [`${ex.sets || 0}×${ex.reps || "sin reps"}`];
      if (ex.weight) parts.push(ex.weight);
      if (rest || rest === 0) parts.push(`${rest}s descanso`);
      return parts.join(" · ");
    }
    if (pt === "time") {
      const parts = [`${ex.sets || 0}×${ex.durationSeconds ?? 0}s`];
      if (rest || rest === 0) parts.push(`descanso ${rest}s`);
      return parts.join(" · ");
    }
    const parts = [`${ex.sets || 0} series`];
    if (ex.reps) parts.push(`${ex.reps} reps`);
    if (ex.durationSeconds) parts.push(`${ex.durationSeconds}s`);
    if (ex.weight) parts.push(ex.weight);
    if (rest || rest === 0) parts.push(`${rest}s descanso`);
    return parts.length > 1 ? parts.join(" · ") : "Sin parámetros definidos";
  };

  const activeDay = days[activeDayIdx];
  const totalExercises = days.reduce((acc, d) => acc + d.exercises.length, 0);
  const isEdit = mode === "edit";
  const wizardTitle = isEdit ? `EDITAR RUTINA — PASO ${step + 1}` : `CREAR RUTINA — PASO ${step + 1}`;

  return (
    <Modal open={open} onClose={handleClose} title={wizardTitle} description={STEPS[step]} size={step === 2 ? "xl" : "lg"}>
      <Stepper steps={STEPS} current={step} className="mb-6" />

      {/* Step 1 — General */}
      {step === 0 && (
        <form onSubmit={handleStep1} className="flex flex-col gap-4">
          <FormField label="Nombre de la rutina" error={form1.formState.errors.name?.message} required>
            <Input {...form1.register("name")} placeholder="Ej: Fuerza Full Body" error={!!form1.formState.errors.name} />
          </FormField>
          <FormField label="Descripción (opcional)">
            <Textarea {...form1.register("description")} rows={2} placeholder="Descripción breve de la rutina..." />
          </FormField>

          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570] mt-1">Opcionales</p>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Objetivo">
              <Select {...form1.register("objective")}>
                <option value="">Sin especificar</option>
                <option value="strength">Fuerza</option>
                <option value="hypertrophy">Hipertrofia</option>
                <option value="cardio">Cardio</option>
                <option value="mobility">Movilidad</option>
                <option value="endurance">Resistencia</option>
                <option value="general">General</option>
              </Select>
            </FormField>
            <FormField label="Nivel">
              <Select {...form1.register("level")}>
                <option value="">Sin especificar</option>
                <option value="beginner">Inicial</option>
                <option value="intermediate">Intermedio</option>
                <option value="advanced">Avanzado</option>
              </Select>
            </FormField>
            <FormField label="Duración (semanas)">
              <Controller
                name="weeksDuration"
                control={form1.control}
                render={({ field }) => (
                  <NumberInput
                    value={field.value as number | undefined}
                    onChange={field.onChange}
                    min={1}
                    max={52}
                    placeholder="4"
                  />
                )}
              />
            </FormField>
            <FormField label="Entrenador">
              <Select {...form1.register("coachId")}>
                <option value="">Sin asignar</option>
                {coaches.filter((c) => c.status === "active").map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </FormField>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose}>Cancelar</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {/* Step 2 — Days */}
      {step === 1 && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            {days.map((day, i) => (
              <div key={day.id} className="flex items-center gap-2 rounded-xl bg-[#1C1C1F] px-4 py-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#9745F5]/20 text-[9px] font-bold text-[#9745F5]">{i + 1}</span>

                {renamingDayIdx === i ? (
                  <>
                    <input
                      value={renameInput}
                      onChange={(e) => setRenameInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitRename();
                        if (e.key === "Escape") cancelRename();
                      }}
                      autoFocus
                      className="flex-1 bg-transparent text-[13px] font-semibold text-white outline-none border-b border-[#9745F5]/50 pb-0.5 placeholder:text-[#3D3D40]"
                    />
                    <button onClick={commitRename} className="text-[#22C55E] hover:text-green-300 transition-colors shrink-0">
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={cancelRename} className="text-[#555570] hover:text-white transition-colors shrink-0">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : (
                  <>
                    <span className="flex-1 text-[13px] font-semibold text-white">{day.name}</span>
                    <button onClick={() => startRename(i)} className="text-[#3D3D40] hover:text-[#9745F5] transition-colors shrink-0">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => removeDay(i)} className="text-[#555570] hover:text-red-400 transition-colors shrink-0">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
          <Button
            variant="outline" size="sm"
            onClick={addDay}
            disabled={days.length >= MAX_DAYS}
            className="self-start"
          >
            <Plus className="h-3.5 w-3.5" />
            {days.length >= MAX_DAYS ? `Máximo ${MAX_DAYS} días` : "Agregar día"}
          </Button>
          {days.length >= MAX_DAYS && (
            <p className="text-[11px] text-[#F59E0B]">Alcanzaste el máximo de 7 días por semana.</p>
          )}
          <div className="flex justify-between gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(0)}>Atrás</Button>
            <Button disabled={days.length === 0} onClick={() => setStep(2)}>Siguiente</Button>
          </div>
        </div>
      )}

      {/* Step 3 — Exercises */}
      {step === 2 && days.length > 0 && (
        <div className="flex flex-col gap-4">
          {/* Day tabs */}
          <div className="flex gap-1.5 flex-wrap">
            {days.map((d, i) => (
              <button
                key={d.id}
                onClick={() => { setActiveDayIdx(i); setExpandedExId(null); setDuplicateWarning(null); setPendingDuplicateId(null); }}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-all",
                  activeDayIdx === i
                    ? "bg-[#9745F5] text-white"
                    : "bg-[#1C1C1F] text-[#555570] hover:text-white"
                )}
              >
                {d.name} ({d.exercises.length})
              </button>
            ))}
          </div>

          {activeDay && (
            <>
              <div className="rounded-2xl border border-[#28282C] bg-[#161618] p-3">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">
                    {activeDay.name}
                  </p>
                  <span className="rounded-full bg-[#1C1C1F] px-2 py-1 text-[10px] font-semibold text-[#8888AA]">
                    {activeDay.exercises.length} ejercicios
                  </span>
                </div>

                {duplicateWarning && (
                  <div className="mb-3 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2">
                    <p className="text-[11px] text-amber-400 flex-1">
                      &quot;{duplicateWarning}&quot; ya está en este día.
                    </p>
                    <button onClick={forceAddFromLibrary}
                      className="text-[11px] text-amber-400 underline whitespace-nowrap hover:text-amber-300 transition-colors">
                      Agregar igual
                    </button>
                    <button onClick={() => { setDuplicateWarning(null); setPendingDuplicateId(null); }}
                      className="text-[#555570] hover:text-white transition-colors ml-1">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {activeDay.exercises.length === 0 ? (
                  <p className="flex min-h-[160px] items-center justify-center text-center text-[12px] leading-relaxed text-[#3D3D40]">
                    Este día todavía no tiene ejercicios.<br />Agregá ejercicios desde la biblioteca.
                  </p>
                ) : (
                  <div className="max-h-[280px] space-y-2 overflow-y-auto pr-1">
                    {activeDay.exercises.map((ex, i) => {
                      const isExpanded = expandedExId === ex.id;
                      const pt = getPrescriptionType(ex);
                      return (
                        <article
                          key={ex.id}
                          className={cn(
                            "overflow-hidden rounded-xl border border-[#28282C] bg-[#1C1C1F] transition-colors",
                            isExpanded && "border-[#9745F5]/45"
                          )}
                        >
                          <div className="flex min-h-[58px] items-center gap-2 px-3 py-2">
                            <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#9745F5]/15 text-[9px] font-bold text-[#9745F5]">
                              {i + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[12px] font-semibold text-white truncate">{ex.name}</p>
                              <p className="truncate text-[10px] tabular-nums text-[#555570]">{exSummary(ex)}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setExpandedExId(isExpanded ? null : ex.id)}
                              className="text-[#3D3D40] hover:text-[#9745F5] transition-colors shrink-0"
                              aria-label={isExpanded ? "Cerrar configuración" : "Abrir configuración"}
                            >
                              {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeExercise(activeDayIdx, ex.id)}
                              className="text-[#3D3D40] hover:text-red-400 transition-colors shrink-0"
                              aria-label="Eliminar ejercicio"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {isExpanded && (
                            <div className="flex flex-col gap-2 border-t border-[#202022] bg-[#161618] px-3 pb-3 pt-2">
                              <div>
                                <p className="text-[9px] font-semibold uppercase tracking-wide text-[#555570] mb-1">Tipo de prescripción</p>
                                <div className="flex gap-1">
                                  {([
                                    { v: "reps", l: "Repeticiones" },
                                    { v: "time", l: "Tiempo" },
                                    { v: "mixed", l: "Mixto" },
                                  ] as { v: PrescriptionType; l: string }[]).map(({ v, l }) => (
                                    <button
                                      key={v}
                                      type="button"
                                      onClick={() => updateExercise(activeDayIdx, ex.id, {
                                        prescriptionType: v,
                                        reps: v === "time" ? "" : ex.reps,
                                        durationSeconds: v === "reps" ? undefined : ex.durationSeconds,
                                        restSeconds: ex.restSeconds ?? ex.rest,
                                      })}
                                      className={cn(
                                        "flex-1 rounded-lg py-1.5 text-[9px] font-semibold transition-all",
                                        pt === v ? "bg-[#9745F5] text-white" : "bg-[#161618] text-[#555570] hover:text-white border border-[#303033]"
                                      )}
                                    >
                                      {l}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* reps fields */}
                              {pt === "reps" && (
                                <>
                                  <PrescriptionGrid
                                    ex={ex}
                                    activeDayIdx={activeDayIdx}
                                    updateExercise={updateExercise}
                                    fields={["sets", "reps", "weight", "restSeconds"]}
                                  />
                                  <PrescriptionNotes ex={ex} activeDayIdx={activeDayIdx} updateExercise={updateExercise} />
                                </>
                              )}

                              {/* time fields */}
                              {pt === "time" && (
                                <>
                                  <PrescriptionGrid
                                    ex={ex}
                                    activeDayIdx={activeDayIdx}
                                    updateExercise={updateExercise}
                                    fields={["sets", "durationSeconds", "restSeconds"]}
                                  />
                                  <PrescriptionNotes ex={ex} activeDayIdx={activeDayIdx} updateExercise={updateExercise} />
                                </>
                              )}

                              {/* mixed fields */}
                              {pt === "mixed" && (
                                <>
                                  <PrescriptionGrid
                                    ex={ex}
                                    activeDayIdx={activeDayIdx}
                                    updateExercise={updateExercise}
                                    fields={["sets", "reps", "durationSeconds", "weight", "restSeconds"]}
                                  />
                                  <PrescriptionNotes ex={ex} activeDayIdx={activeDayIdx} updateExercise={updateExercise} />
                                </>
                              )}
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Library + Create new exercise side by side */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Biblioteca */}
                <div className="flex flex-col gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Biblioteca</p>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#3D3D40]" />
                    <input
                      value={exerciseSearch}
                      onChange={(e) => setExerciseSearch(e.target.value)}
                      placeholder="Buscar ejercicio..."
                      className="h-8 w-full rounded-xl border border-[#303033] bg-[#161618] pl-9 pr-3 text-[11px] text-white placeholder:text-[#3D3D40] focus:outline-none focus:border-[#9745F5]/50"
                    />
                  </div>
                  <div className="flex max-h-[220px] flex-col gap-1 overflow-y-auto pr-1">
                    {filteredExercises.length === 0 ? (
                      <p className="text-[11px] text-[#3D3D40] text-center py-3">Sin resultados</p>
                    ) : filteredExercises.slice(0, 30).map((ex) => (
                      <button
                        key={ex.id}
                        onClick={() => addExerciseFromLibrary(ex.id)}
                        className="flex items-start gap-2 rounded-lg bg-[#1C1C1F] px-2.5 py-2 text-left hover:bg-[#1A1A1D] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-white truncate">{ex.name}</p>
                          <p className="text-[9px] text-[#555570]">{ex.muscleGroup ? MUSCLE_GROUP_LABELS[ex.muscleGroup] ?? ex.muscleGroup : "Sin grupo"}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Crear ejercicio nuevo */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Crear ejercicio</p>
                    {showCreateForm && (
                      <button onClick={() => { setShowCreateForm(false); setCreateError(""); }}
                        className="text-[#555570] hover:text-white transition-colors">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {!showCreateForm ? (
                    <button
                      onClick={() => setShowCreateForm(true)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#303033] py-6 text-[11px] font-semibold text-[#555570] hover:text-white hover:border-[#9745F5]/40 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Crear ejercicio nuevo
                    </button>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      <input
                        value={newExName}
                        onChange={(e) => setNewExName(e.target.value)}
                        placeholder="Nombre del ejercicio *"
                        className="h-8 w-full rounded-lg border border-[#303033] bg-[#161618] px-2.5 text-[11px] text-white placeholder:text-[#3D3D40] focus:outline-none focus:border-[#9745F5]/50"
                      />
                      <select
                        value={newExMuscle}
                        onChange={(e) => setNewExMuscle(e.target.value)}
                        className="h-8 w-full rounded-lg border border-[#303033] bg-[#161618] px-2 text-[11px] text-[#F0F0F5] focus:outline-none focus:border-[#9745F5]/50"
                      >
                        <option value="">Grupo muscular (opcional)</option>
                        {(Object.entries(MUSCLE_GROUP_LABELS) as [MuscleGroup, string][]).map(([k, v]) => (
                          <option key={k} value={k}>{v}</option>
                        ))}
                      </select>
                      <select
                        value={newExType}
                        onChange={(e) => setNewExType(e.target.value)}
                        className="h-8 w-full rounded-lg border border-[#303033] bg-[#161618] px-2 text-[11px] text-[#F0F0F5] focus:outline-none focus:border-[#9745F5]/50"
                      >
                        <option value="">Tipo (opcional)</option>
                        {Object.entries(EXERCISE_TYPE_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                      <input
                        value={newExEquip}
                        onChange={(e) => setNewExEquip(e.target.value)}
                        placeholder="Equipamiento (opcional)"
                        className="h-8 w-full rounded-lg border border-[#303033] bg-[#161618] px-2.5 text-[11px] text-white placeholder:text-[#3D3D40] focus:outline-none focus:border-[#9745F5]/50"
                      />
                      <input
                        value={newExDescription}
                        onChange={(e) => setNewExDescription(e.target.value)}
                        placeholder="Descripción base (opcional)"
                        className="h-8 w-full rounded-lg border border-[#303033] bg-[#161618] px-2.5 text-[11px] text-white placeholder:text-[#3D3D40] focus:outline-none focus:border-[#9745F5]/50"
                      />
                      <div className="rounded-xl border border-[#28282C] bg-[#1C1C1F] p-2">
                        <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-wide text-[#555570]">Prescripción inicial</p>
                        <div className="mb-2 grid grid-cols-3 gap-1">
                          {(["reps", "time", "mixed"] as PrescriptionType[]).map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => setNewPrescriptionType(type)}
                              className={cn(
                                "rounded-lg py-1 text-[9px] font-semibold",
                                newPrescriptionType === type ? "bg-[#9745F5] text-white" : "border border-[#303033] text-[#555570]"
                              )}
                            >
                              {type === "reps" ? "Reps" : type === "time" ? "Tiempo" : "Mixto"}
                            </button>
                          ))}
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="number"
                            min={1}
                            value={newSets ?? ""}
                            onChange={(e) => setNewSets(e.target.value ? Math.max(1, Number(e.target.value)) : undefined)}
                            className="h-8 rounded-lg border border-[#303033] bg-[#161618] px-2 text-[11px] text-white" placeholder="Series" />
                          {newPrescriptionType !== "time" && (
                            <input maxLength={24} value={newReps} onChange={(e) => setNewReps(e.target.value)}
                              className="h-8 rounded-lg border border-[#303033] bg-[#161618] px-2 text-[11px] text-white" placeholder="Repeticiones" />
                          )}
                          {newPrescriptionType !== "reps" && (
                            <input type="number" min={1} value={newDurationSeconds ?? ""} onChange={(e) => setNewDurationSeconds(e.target.value ? Math.max(1, Number(e.target.value)) : undefined)}
                              className="h-8 rounded-lg border border-[#303033] bg-[#161618] px-2 text-[11px] text-white" placeholder="Duración (s)" />
                          )}
                          {(newPrescriptionType === "reps" || newPrescriptionType === "mixed") && (
                            <input maxLength={32} value={newWeight} onChange={(e) => setNewWeight(e.target.value)}
                              className="h-8 rounded-lg border border-[#303033] bg-[#161618] px-2 text-[11px] text-white" placeholder="Peso opcional" />
                          )}
                          <input
                            type="number"
                            min={0}
                            value={newRestSeconds ?? ""}
                            onChange={(e) => setNewRestSeconds(e.target.value ? Math.max(0, Number(e.target.value)) : undefined)}
                            className="h-8 rounded-lg border border-[#303033] bg-[#161618] px-2 text-[11px] text-white" placeholder="Descanso (s)" />
                        </div>
                        <textarea value={newNotes} onChange={(e) => setNewNotes(e.target.value)}
                          rows={2}
                          placeholder="Notas de esta rutina"
                          className="mt-1.5 w-full resize-none rounded-lg border border-[#303033] bg-[#161618] px-2 py-1.5 text-[11px] text-white placeholder:text-[#3D3D40]" />
                      </div>
                      {createError && <p className="text-[10px] text-red-400">{createError}</p>}
                      <Button size="sm" variant="secondary" onClick={handleCreateExercise} className="mt-0.5">
                        <Plus className="h-3.5 w-3.5" />
                        Agregar
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          <div className="flex justify-between gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(1)}>Atrás</Button>
            <Button onClick={() => setStep(3)}>Siguiente</Button>
          </div>
        </div>
      )}

      {/* Step 4 — Confirm */}
      {step === 3 && step1Data && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-[#1C1C1F] p-4 flex flex-col gap-2">
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-1">Resumen</p>
            <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Rutina</span><span className="text-[12px] font-semibold text-white">{step1Data.name}</span></div>
            {step1Data.objective && <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Objetivo</span><span className="text-[12px] text-white capitalize">{step1Data.objective}</span></div>}
            {step1Data.level && <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Nivel</span><span className="text-[12px] text-white capitalize">{step1Data.level}</span></div>}
            {step1Data.weeksDuration && <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Duración</span><span className="text-[12px] text-white">{step1Data.weeksDuration} semanas</span></div>}
            <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Días</span><span className="text-[12px] text-white">{days.length}</span></div>
            <div className="flex justify-between"><span className="text-[12px] text-[#8888AA]">Ejercicios</span><span className="text-[12px] text-white">{totalExercises}</span></div>
          </div>
          <div className="max-h-72 overflow-y-auto rounded-xl bg-[#1C1C1F] p-4">
            <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Programa</p>
            <div className="flex flex-col gap-3">
              {days.map((day) => (
                <div key={day.id} className="rounded-xl bg-[#161618] p-3">
                  <p className="text-[12px] font-semibold text-white">{day.name}</p>
                  {day.exercises.length === 0 ? (
                    <p className="mt-1 text-[11px] text-[#555570]">Sin ejercicios.</p>
                  ) : (
                    <div className="mt-2 flex flex-col gap-1.5">
                      {day.exercises.map((exercise, index) => (
                        <div key={exercise.id} className="flex gap-2 text-[11px]">
                          <span className="shrink-0 text-[#555570]">{index + 1}.</span>
                          <span className="min-w-0 flex-1 text-white">{exercise.name}</span>
                          <span className="shrink-0 text-right text-[#8888AA]">{exSummary(exercise)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-between gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(2)}>Atrás</Button>
            <div className="flex gap-2">
              {!isEdit && (
                <Button variant="outline" onClick={() => handleConfirm("draft")}>Guardar borrador</Button>
              )}
              <Button variant="secondary" onClick={() => handleConfirm(isEdit ? (initialData?.status ?? "active") : "active")}>
                {isEdit ? "Guardar cambios" : "Publicar rutina"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

type PrescriptionField = "sets" | "reps" | "durationSeconds" | "weight" | "restSeconds";

function PrescriptionGrid({
  ex,
  activeDayIdx,
  updateExercise,
  fields,
}: {
  ex: RoutineExercise;
  activeDayIdx: number;
  updateExercise: (dayIdx: number, exId: string, data: Partial<RoutineExercise>) => void;
  fields: PrescriptionField[];
}) {
  const config: Record<PrescriptionField, { label: string; type: "number" | "text"; placeholder: string; value: string | number }> = {
    sets: { label: "Series", type: "number", placeholder: "3", value: ex.sets || 3 },
    reps: { label: "Reps", type: "text", placeholder: "8-10, AMRAP", value: ex.reps ?? "" },
    durationSeconds: { label: "Duración (s)", type: "number", placeholder: "60", value: ex.durationSeconds ?? "" },
    weight: { label: "Peso", type: "text", placeholder: "80kg, RPE 8", value: ex.weight ?? "" },
    restSeconds: { label: "Descanso (s)", type: "number", placeholder: "60", value: ex.restSeconds ?? ex.rest ?? 0 },
  };

  return (
    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
      {fields.map((field) => {
        const cfg = config[field];
        return (
          <label key={field} className="min-w-0">
            <span className="mb-0.5 block text-[9px] text-[#555570]">{cfg.label}</span>
            <input
              type={cfg.type}
              min={field === "restSeconds" ? 0 : 1}
              maxLength={field === "reps" ? 24 : field === "weight" ? 32 : undefined}
              defaultValue={cfg.value}
              placeholder={cfg.placeholder}
              onBlur={(event) => {
                if (cfg.type === "number") {
                  const fallback = field === "restSeconds" ? 0 : 1;
                  const value = Math.max(fallback, Number(event.target.value || fallback));
                  updateExercise(activeDayIdx, ex.id, {
                    [field]: value,
                    ...(field === "restSeconds" ? { rest: value } : {}),
                  } as Partial<RoutineExercise>);
                  return;
                }
                updateExercise(activeDayIdx, ex.id, { [field]: event.target.value.slice(0, field === "reps" ? 24 : 32) || undefined } as Partial<RoutineExercise>);
              }}
              className="h-8 w-full rounded-lg border border-[#303033] bg-[#161618] px-2 text-[11px] text-white placeholder:text-[#3D3D40] focus:border-[#9745F5]/50 focus:outline-none"
            />
          </label>
        );
      })}
    </div>
  );
}

function PrescriptionNotes({
  ex,
  activeDayIdx,
  updateExercise,
}: {
  ex: RoutineExercise;
  activeDayIdx: number;
  updateExercise: (dayIdx: number, exId: string, data: Partial<RoutineExercise>) => void;
}) {
  return (
    <label>
      <span className="mb-0.5 block text-[9px] text-[#555570]">Notas</span>
      <textarea
        defaultValue={ex.notes ?? ""}
        rows={2}
        maxLength={160}
        onBlur={(event) => updateExercise(activeDayIdx, ex.id, { notes: event.target.value.slice(0, 160) || undefined })}
        placeholder="Técnica, tempo, indicaciones especiales..."
        className="w-full resize-none rounded-lg border border-[#303033] bg-[#161618] px-2 py-1.5 text-[11px] text-white placeholder:text-[#3D3D40] focus:border-[#9745F5]/50 focus:outline-none"
      />
    </label>
  );
}
