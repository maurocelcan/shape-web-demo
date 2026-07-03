"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { FormField, Input, Textarea } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { useChainsStore } from "@/stores/chains-store";

const schema = z.object({
  name:     z.string().min(2, "Mínimo 2 caracteres").max(80),
  subtitle: z.string().min(2, "Mínimo 2 caracteres").max(80),
  notes:    z.string().max(300).optional(),
});

type FormData = z.infer<typeof schema>;

const ACCENT_COLORS = ["#44C8F5","#9745F5","#22C55E","#F59E0B","#EC4899","#14B8A6","#EF4444"];

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CreateChainModal({ open, onClose }: Props) {
  const addChain = useChainsStore((s) => s.addChain);
  const [selectedColor, setSelectedColor] = useState("#9745F5");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    addChain({
      name: data.name,
      subtitle: data.subtitle,
      initials: data.name.slice(0, 2).toUpperCase(),
      color: selectedColor,
      status: "active",
    });
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="CREAR CADENA" description="Completá los datos para agregar una nueva cadena.">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField label="Nombre de la cadena" error={errors.name?.message} required>
          <Input {...register("name")} placeholder="Ej: Iron Forge Group" error={!!errors.name} />
        </FormField>

        <FormField label="Subtítulo / Categoría" error={errors.subtitle?.message} required>
          <Input {...register("subtitle")} placeholder="Ej: Fisioterapia" error={!!errors.subtitle} />
        </FormField>

        <FormField label="Color de marca">
          <div className="flex gap-2 pt-1">
            {ACCENT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedColor(c)}
                className="h-7 w-7 rounded-full transition-transform hover:scale-110"
                style={{
                  background: c,
                  outline: selectedColor === c ? `2px solid ${c}` : "none",
                  outlineOffset: "2px",
                }}
              />
            ))}
          </div>
        </FormField>

        <FormField label="Notas (opcional)" error={errors.notes?.message}>
          <Textarea {...register("notes")} placeholder="Descripción o notas internas..." rows={3} />
        </FormField>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={isSubmitting}>Crear cadena</Button>
        </div>
      </form>
    </Modal>
  );
}
