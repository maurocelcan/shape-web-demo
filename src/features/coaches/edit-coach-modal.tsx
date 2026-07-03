"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { FormField, Input, Select, Textarea } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useCoachesStore } from "@/stores/coaches-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useToastStore } from "@/stores/toast-store";
import type { Coach } from "@/types";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  specialty: z.string().min(2),
  bio: z.string().max(300).optional(),
  experience: z.number().min(0),
  branchId: z.string().min(1),
  status: z.enum(["active", "inactive", "pending", "suspended"]),
});

type FormData = z.infer<typeof schema>;

interface Props {
  coach: Coach | null;
  open: boolean;
  onClose: () => void;
}

export function EditCoachModal({ coach, open, onClose }: Props) {
  const updateCoach = useCoachesStore((s) => s.updateCoach);
  const branches = useBranchesStore((s) => s.branches);
  const show = useToastStore((s) => s.show);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (coach) {
      reset({
        name: coach.name,
        email: coach.email,
        phone: coach.phone,
        specialty: coach.specialty,
        bio: coach.bio ?? "",
        experience: coach.experience ?? 0,
        branchId: coach.branchId,
        status: coach.status,
      });
    }
  }, [coach, reset]);

  const onSubmit = async (data: FormData) => {
    if (!coach) return;
    updateCoach(coach.id, { ...data, bio: data.bio || undefined });
    show("Entrenador actualizado correctamente");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="EDITAR ENTRENADOR" size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Nombre completo" error={errors.name?.message} required className="col-span-2">
            <Input {...register("name")} error={!!errors.name} />
          </FormField>
          <FormField label="Email" error={errors.email?.message} required className="col-span-2">
            <Input {...register("email")} type="email" error={!!errors.email} />
          </FormField>
          <FormField label="Teléfono" error={errors.phone?.message} required>
            <Input {...register("phone")} error={!!errors.phone} />
          </FormField>
          <FormField label="Experiencia (años)" error={errors.experience?.message}>
            <Input {...register("experience", { valueAsNumber: true })} type="number" />
          </FormField>
          <FormField label="Especialidad" error={errors.specialty?.message} required className="col-span-2">
            <Select {...register("specialty")}>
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
          <FormField label="Sede" error={errors.branchId?.message} required>
            <Select {...register("branchId")}>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Estado">
            <Select {...register("status")}>
              <option value="active">Activo</option>
              <option value="inactive">Inactivo</option>
            </Select>
          </FormField>
          <FormField label="Bio" className="col-span-2">
            <Textarea {...register("bio")} rows={3} placeholder="Descripción breve..." />
          </FormField>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={isSubmitting}>Guardar cambios</Button>
        </div>
      </form>
    </Modal>
  );
}
