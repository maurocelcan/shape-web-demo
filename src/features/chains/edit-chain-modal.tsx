"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { FormField, Input, Select } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useChainsStore } from "@/stores/chains-store";
import { useToastStore } from "@/stores/toast-store";
import type { ChainEntry } from "@/data/mock-chains";

const schema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres"),
  subtitle: z.string().min(2, "Mínimo 2 caracteres"),
  status: z.enum(["active", "inactive"]),
});

type FormData = z.infer<typeof schema>;

const ACCENT_COLORS = ["#44C8F5", "#9745F5", "#22C55E", "#F59E0B", "#EC4899", "#14B8A6", "#EF4444"];

interface Props {
  chain: ChainEntry | null;
  open: boolean;
  onClose: () => void;
}

export function EditChainModal({ chain, open, onClose }: Props) {
  const updateChain = useChainsStore((s) => s.updateChain);
  const show = useToastStore((s) => s.show);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (chain) reset({ name: chain.name, subtitle: chain.subtitle, status: chain.status });
  }, [chain, reset]);

  const onSubmit = async (data: FormData) => {
    if (!chain) return;
    updateChain(chain.id, data);
    show("Cadena actualizada correctamente");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="EDITAR CADENA" size="sm">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField label="Nombre de la cadena" error={errors.name?.message} required>
          <Input {...register("name")} error={!!errors.name} />
        </FormField>
        <FormField label="Categoría / Subtítulo" error={errors.subtitle?.message} required>
          <Input {...register("subtitle")} error={!!errors.subtitle} />
        </FormField>
        <FormField label="Estado" required>
          <Select {...register("status")}>
            <option value="active">Activo</option>
            <option value="inactive">Inactivo</option>
          </Select>
        </FormField>

        {chain && (
          <FormField label="Color de marca">
            <div className="flex gap-2 pt-1">
              {ACCENT_COLORS.map((c) => (
                <div
                  key={c}
                  className="h-7 w-7 rounded-full"
                  style={{
                    background: c,
                    outline: chain.color === c ? `2px solid ${c}` : "none",
                    outlineOffset: "2px",
                    opacity: chain.color === c ? 1 : 0.5,
                  }}
                />
              ))}
            </div>
          </FormField>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={isSubmitting}>Guardar cambios</Button>
        </div>
      </form>
    </Modal>
  );
}
