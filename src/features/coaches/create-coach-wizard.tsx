"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { Stepper } from "@/components/ui/stepper";
import { FormField, Input, Select, Textarea, NumberInput } from "@/components/ui/form-field";
import { MultiSelect } from "@/components/ui/multi-select";
import { Button } from "@/components/ui/button";
import { useCoachesStore } from "@/stores/coaches-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useToastStore } from "@/stores/toast-store";

const STEPS = ["Datos", "Perfil", "Asignación", "Confirmar"];

const step1Schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
});

const step2Schema = z.object({
  specialty: z.string().min(2),
  bio: z.string().max(300).optional(),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CreateCoachWizard({ open, onClose }: Props) {
  const addCoach = useCoachesStore((s) => s.addCoach);
  const branches = useBranchesStore((s) => s.branches);
  const show = useToastStore((s) => s.show);

  const [step, setStep] = useState(0);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [step2Data, setStep2Data] = useState<Step2Data | null>(null);
  const [experience, setExperience] = useState<number | undefined>(undefined);
  const [branchIds, setBranchIds] = useState<string[]>([]);
  const [assignError, setAssignError] = useState("");

  const form1 = useForm<Step1Data>({ resolver: zodResolver(step1Schema) });
  const form2 = useForm<Step2Data>({ resolver: zodResolver(step2Schema) });

  const handleClose = () => {
    setStep(0);
    setStep1Data(null); setStep2Data(null);
    setExperience(undefined); setBranchIds([]); setAssignError("");
    form1.reset(); form2.reset();
    onClose();
  };

  const handleStep3Next = () => {
    if (branchIds.length === 0) {
      setAssignError("Seleccioná al menos una sede");
      return;
    }
    setAssignError("");
    setStep(3);
  };

  const handleConfirm = () => {
    if (!step1Data || !step2Data || branchIds.length === 0) return;
    addCoach({
      name: step1Data.name,
      email: step1Data.email,
      phone: step1Data.phone,
      specialty: step2Data.specialty,
      bio: step2Data.bio || undefined,
      experience: experience ?? undefined,
      branchId: branchIds[0],
      branchIds,
      status: "active",
    });
    show("Entrenador creado correctamente");
    handleClose();
  };

  const branchOptions = branches.map((b) => ({ value: b.id, label: b.name }));
  const selectedBranchNames = branchIds.map(
    (id) => branches.find((b) => b.id === id)?.name ?? id
  );

  return (
    <Modal open={open} onClose={handleClose} title={`NUEVO ENTRENADOR — PASO ${step + 1}`} description={STEPS[step]} size="md">
      <Stepper steps={STEPS} current={step} className="mb-6" />

      {step === 0 && (
        <form onSubmit={form1.handleSubmit((d) => { setStep1Data(d); setStep(1); })} className="flex flex-col gap-4">
          <FormField label="Nombre completo" error={form1.formState.errors.name?.message} required>
            <Input {...form1.register("name")} placeholder="Ej: Lucas Fernández" error={!!form1.formState.errors.name} />
          </FormField>
          <FormField label="Email" error={form1.formState.errors.email?.message} required>
            <Input {...form1.register("email")} type="email" error={!!form1.formState.errors.email} />
          </FormField>
          <FormField label="Teléfono" error={form1.formState.errors.phone?.message} required>
            <Input {...form1.register("phone")} error={!!form1.formState.errors.phone} />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose}>Cancelar</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {step === 1 && (
        <form onSubmit={form2.handleSubmit((d) => { setStep2Data(d); setStep(2); })} className="flex flex-col gap-4">
          <FormField label="Especialidad" error={form2.formState.errors.specialty?.message} required>
            <Select {...form2.register("specialty")}>
              <option value="">Seleccioná una especialidad</option>
              <option value="Musculación y fuerza">Musculación y fuerza</option>
              <option value="CrossFit">CrossFit</option>
              <option value="Yoga y pilates">Yoga y pilates</option>
              <option value="HIIT y funcional">HIIT y funcional</option>
              <option value="Spinning">Spinning</option>
              <option value="Boxeo">Boxeo</option>
              <option value="Nutrición deportiva">Nutrición deportiva</option>
              <option value="Otro">Otro</option>
            </Select>
          </FormField>
          <FormField label="Años de experiencia (opcional)">
            <NumberInput
              value={experience}
              onChange={setExperience}
              min={0}
              max={50}
              placeholder="Sin especificar"
            />
          </FormField>
          <FormField label="Bio (opcional)" error={form2.formState.errors.bio?.message}>
            <Textarea {...form2.register("bio")} rows={3} placeholder="Breve descripción del entrenador..." />
          </FormField>
          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(0)}>Atrás</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <FormField label="Sedes asignadas" error={assignError} required>
            <MultiSelect
              options={branchOptions}
              value={branchIds}
              onChange={(v) => { setBranchIds(v); setAssignError(""); }}
              placeholder="Seleccioná una o más sedes..."
              error={!!assignError}
            />
          </FormField>
          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(1)}>Atrás</Button>
            <Button onClick={handleStep3Next}>Siguiente</Button>
          </div>
        </div>
      )}

      {step === 3 && step1Data && step2Data && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-[#1C1C1F] p-4 flex flex-col gap-2">
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-1">Resumen</p>
            {[
              { label: "Nombre", value: step1Data.name },
              { label: "Email", value: step1Data.email },
              { label: "Especialidad", value: step2Data.specialty },
              ...(experience !== undefined ? [{ label: "Experiencia", value: `${experience} años` }] : []),
              { label: "Sedes", value: selectedBranchNames.join(", ") },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-3">
                <span className="text-[12px] text-[#8888AA] shrink-0">{label}</span>
                <span className="text-[12px] text-white text-right">{value}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(2)}>Atrás</Button>
            <Button variant="secondary" onClick={handleConfirm}>Crear entrenador</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
