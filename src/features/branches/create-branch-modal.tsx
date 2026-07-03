"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { FormField, Input, Select } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useBranchesStore } from "@/stores/branches-store";
import { useChainsStore } from "@/stores/chains-store";

const schema = z.object({
  name:     z.string().min(2, "Mínimo 2 caracteres"),
  address:  z.string().min(5, "Ingresá la dirección completa"),
  city:     z.string().min(2, "Ingresá la ciudad"),
  phone:    z.string().min(6, "Ingresá un teléfono válido"),
  chainId:  z.string().min(1, "Seleccioná una cadena"),
  capacity: z.string().min(1, "Requerido"),
});

type FormData = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CreateBranchModal({ open, onClose }: Props) {
  const addBranch = useBranchesStore((s) => s.addBranch);
  const chains = useChainsStore((s) => s.chains);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    addBranch({
      name: data.name,
      address: data.address,
      city: data.city,
      phone: data.phone,
      chainId: data.chainId,
      status: "active",
      capacity: parseInt(data.capacity, 10) || 0,
    });
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="CREAR SEDE" description="Completá los datos para registrar una nueva sede.">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField label="Nombre de la sede" error={errors.name?.message} required>
          <Input {...register("name")} placeholder="Ej: Shape Palermo Norte" error={!!errors.name} />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Dirección" error={errors.address?.message} required>
            <Input {...register("address")} placeholder="Av. Santa Fe 1200" error={!!errors.address} />
          </FormField>
          <FormField label="Ciudad" error={errors.city?.message} required>
            <Input {...register("city")} placeholder="Buenos Aires" error={!!errors.city} />
          </FormField>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Teléfono" error={errors.phone?.message} required>
            <Input {...register("phone")} placeholder="+54 11 0000-0000" error={!!errors.phone} />
          </FormField>
          <FormField label="Capacidad máx." error={errors.capacity?.message} required>
            <Input {...register("capacity")} type="number" placeholder="200" error={!!errors.capacity} />
          </FormField>
        </div>

        <FormField label="Cadena" error={errors.chainId?.message} required>
          <Select {...register("chainId")} error={!!errors.chainId}>
            <option value="">— Seleccioná una cadena —</option>
            {chains.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </FormField>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={isSubmitting}>Crear sede</Button>
        </div>
      </form>
    </Modal>
  );
}
