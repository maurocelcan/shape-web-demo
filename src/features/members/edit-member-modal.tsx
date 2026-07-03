"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { FormField, Input, Select } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useMembersStore } from "@/stores/members-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useToastStore } from "@/stores/toast-store";
import type { Member } from "@/types";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  branchId: z.string().min(1),
  membershipType: z.string().min(1),
  status: z.enum(["active", "inactive", "pending", "suspended"]),
  fitnessGoal: z.enum(["", "hypertrophy", "muscle_gain", "weight_loss", "strength", "endurance", "mobility", "rehabilitation", "wellness", "performance", "maintenance", "other"]).optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  member: Member | null;
  open: boolean;
  onClose: () => void;
}

export function EditMemberModal({ member, open, onClose }: Props) {
  const updateMember = useMembersStore((s) => s.updateMember);
  const branches = useBranchesStore((s) => s.branches);
  const show = useToastStore((s) => s.show);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (member) {
      reset({
        name: member.name,
        email: member.email,
        phone: member.phone,
        branchId: member.branchId,
        membershipType: member.membershipType,
        status: member.status,
        fitnessGoal: member.fitnessGoal ?? "",
      });
    }
  }, [member, reset]);

  const onSubmit = async (data: FormData) => {
    if (!member) return;
    updateMember(member.id, {
      ...data,
      fitnessGoal: (data.fitnessGoal || undefined) as Member["fitnessGoal"],
    });
    show("Socio actualizado correctamente");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="EDITAR SOCIO" size="md">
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
          <FormField label="Plan" required>
            <Select {...register("membershipType")}>
              <option value="Standard">Standard</option>
              <option value="Premium">Premium</option>
              <option value="VIP">VIP</option>
            </Select>
          </FormField>
          <FormField label="Sede" error={errors.branchId?.message} required>
            <Select {...register("branchId")} error={!!errors.branchId}>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Estado">
            <Select {...register("status")}>
              <option value="active">Activo</option>
              <option value="inactive">Inactivo</option>
              <option value="pending">Pendiente</option>
              <option value="suspended">Suspendido</option>
            </Select>
          </FormField>
          <FormField label="Objetivo fitness" className="col-span-2">
            <Select {...register("fitnessGoal")}>
              <option value="">Sin especificar</option>
              <option value="hypertrophy">Hipertrofia</option>
              <option value="muscle_gain">Ganar músculo</option>
              <option value="strength">Fuerza</option>
              <option value="weight_loss">Pérdida de peso</option>
              <option value="endurance">Resistencia</option>
              <option value="mobility">Movilidad</option>
              <option value="rehabilitation">Rehabilitación</option>
              <option value="wellness">Bienestar general</option>
              <option value="performance">Rendimiento</option>
              <option value="maintenance">Mantenimiento</option>
              <option value="other">Otro</option>
            </Select>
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
