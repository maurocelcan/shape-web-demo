"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { FormField, Input, Select } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useBranchesStore } from "@/stores/branches-store";
import { useChainsStore } from "@/stores/chains-store";
import { useToastStore } from "@/stores/toast-store";
import type { Branch } from "@/types";

const schema = z.object({
  name: z.string().min(2),
  address: z.string().min(5),
  city: z.string().min(2),
  phone: z.string().min(6),
  status: z.enum(["active", "inactive", "pending", "suspended"]),
  capacity: z.number().min(1),
});

type FormData = z.infer<typeof schema>;

interface Props {
  branch: Branch | null;
  open: boolean;
  onClose: () => void;
}

export function EditBranchModal({ branch, open, onClose }: Props) {
  const updateBranch = useBranchesStore((s) => s.updateBranch);
  const chains = useChainsStore((s) => s.chains);
  const show = useToastStore((s) => s.show);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (branch) {
      reset({
        name: branch.name,
        address: branch.address,
        city: branch.city,
        phone: branch.phone,
        status: branch.status,
        capacity: branch.capacity,
      });
    }
  }, [branch, reset]);

  const chainName = chains.find((c) => c.id === branch?.chainId)?.name;

  const onSubmit = async (data: FormData) => {
    if (!branch) return;
    updateBranch(branch.id, data);
    show("Sede actualizada correctamente");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="EDITAR SEDE" size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {chainName && (
          <p className="text-[12px] text-[#555570]">Cadena: <span className="text-white">{chainName}</span></p>
        )}
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Nombre" error={errors.name?.message} required className="col-span-2">
            <Input {...register("name")} error={!!errors.name} />
          </FormField>
          <FormField label="Dirección" error={errors.address?.message} required className="col-span-2">
            <Input {...register("address")} error={!!errors.address} />
          </FormField>
          <FormField label="Ciudad" error={errors.city?.message} required>
            <Input {...register("city")} error={!!errors.city} />
          </FormField>
          <FormField label="Teléfono" error={errors.phone?.message} required>
            <Input {...register("phone")} error={!!errors.phone} />
          </FormField>
          <FormField label="Capacidad" error={errors.capacity?.message} required>
            <Input {...register("capacity", { valueAsNumber: true })} type="number" error={!!errors.capacity} />
          </FormField>
          <FormField label="Estado" required>
            <Select {...register("status")}>
              <option value="active">Activo</option>
              <option value="inactive">Inactivo</option>
              <option value="pending">Pendiente</option>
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
