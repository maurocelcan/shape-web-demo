"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Stepper } from "@/components/ui/stepper";
import { FormField, Input, Select } from "@/components/ui/form-field";
import { NumberInput } from "@/components/ui/form-field";
import { MultiSelect } from "@/components/ui/multi-select";
import { Button } from "@/components/ui/button";
import { useBranchesStore } from "@/stores/branches-store";
import { useChainsStore } from "@/stores/chains-store";
import { useToastStore } from "@/stores/toast-store";
import { cn } from "@/lib/utils";
import { COUNTRIES, PROVINCES, CITIES, SERVICES_OPTIONS } from "@/data/mock-locations";
import type { Branch, DaySchedule } from "@/types";

const STEPS = ["Datos básicos", "Horarios", "Configuración", "Confirmar"];

const DAYS: { key: DaySchedule["day"]; label: string; short: string }[] = [
  { key: "monday",    label: "Lunes",     short: "Lun" },
  { key: "tuesday",   label: "Martes",    short: "Mar" },
  { key: "wednesday", label: "Miércoles", short: "Mié" },
  { key: "thursday",  label: "Jueves",    short: "Jue" },
  { key: "friday",    label: "Viernes",   short: "Vie" },
  { key: "saturday",  label: "Sábado",    short: "Sáb" },
  { key: "sunday",    label: "Domingo",   short: "Dom" },
];

type DayKey = DaySchedule["day"];
type Slot = { open: string; close: string };
type DayConfig = { isOpen: boolean; slots: Slot[] };
type ScheduleMap = Record<DayKey, DayConfig>;

const defaultSlot = (): Slot => ({ open: "06:00", close: "22:00" });

const defaultSchedule = (): ScheduleMap => ({
  monday:    { isOpen: true,  slots: [{ open: "06:00", close: "22:00" }] },
  tuesday:   { isOpen: true,  slots: [{ open: "06:00", close: "22:00" }] },
  wednesday: { isOpen: true,  slots: [{ open: "06:00", close: "22:00" }] },
  thursday:  { isOpen: true,  slots: [{ open: "06:00", close: "22:00" }] },
  friday:    { isOpen: true,  slots: [{ open: "06:00", close: "22:00" }] },
  saturday:  { isOpen: true,  slots: [{ open: "08:00", close: "18:00" }] },
  sunday:    { isOpen: false, slots: [{ open: "09:00", close: "14:00" }] },
});

const step1Schema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres"),
  chainId: z.string().min(1, "Seleccioná una cadena"),
  address: z.string().min(3, "Ingresá una dirección"),
  country: z.string().optional(),
  province: z.string().optional(),
  city: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
});

const step3Schema = z.object({
  status: z.enum(["active", "inactive", "pending"]),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step3Data = z.infer<typeof step3Schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  mode?: "create" | "edit";
  initialData?: Branch;
  defaultChainId?: string;
}

export function CreateBranchWizard({ open, onClose, mode = "create", initialData, defaultChainId }: Props) {
  const addBranch = useBranchesStore((s) => s.addBranch);
  const updateBranch = useBranchesStore((s) => s.updateBranch);
  const chains = useChainsStore((s) => s.chains);
  const show = useToastStore((s) => s.show);

  const [step, setStep] = useState(0);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [step3Data, setStep3Data] = useState<Step3Data | null>(null);
  const [schedule, setSchedule] = useState<ScheduleMap>(defaultSchedule());
  const [services, setServices] = useState<string[]>([]);
  const [capacity, setCapacity] = useState<number | undefined>(undefined);

  const isEdit = mode === "edit" && initialData;

  const form1 = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    defaultValues: { chainId: defaultChainId ?? "" },
  });
  const form3 = useForm<Step3Data>({
    resolver: zodResolver(step3Schema),
    defaultValues: { status: "active" },
  });

  const watchCountry = form1.watch("country") ?? "";
  const watchProvince = form1.watch("province") ?? "";
  const provinceOpts = PROVINCES[watchCountry] ?? [];
  const cityOpts = CITIES[watchProvince] ?? [];

  useEffect(() => {
    if (!open) return;
    if (isEdit) {
      form1.reset({
        name: initialData.name,
        chainId: initialData.chainId,
        address: initialData.address,
        country: initialData.country ?? "",
        province: initialData.province ?? "",
        city: initialData.city ?? "",
        phone: initialData.phone ?? "",
        email: initialData.email ?? "",
      });
      form3.reset({ status: initialData.status as Step3Data["status"] });
      setCapacity(initialData.capacity || undefined);
      setServices(initialData.services ?? []);
      return;
    }
    if (defaultChainId) form1.setValue("chainId", defaultChainId);
  }, [defaultChainId, form1, form3, initialData, isEdit, open]);

  const handleClose = () => {
    setStep(0); setStep1Data(null); setStep3Data(null);
    setSchedule(defaultSchedule()); setServices([]); setCapacity(undefined);
    form1.reset({ chainId: defaultChainId ?? "" }); form3.reset({ status: "active" });
    onClose();
  };

  const toggleDay = (day: DayKey) =>
    setSchedule((s) => ({ ...s, [day]: { ...s[day], isOpen: !s[day].isOpen } }));

  const addSlot = (day: DayKey) =>
    setSchedule((s) => ({
      ...s,
      [day]: { ...s[day], slots: [...s[day].slots, defaultSlot()] },
    }));

  const removeSlot = (day: DayKey, idx: number) =>
    setSchedule((s) => ({
      ...s,
      [day]: { ...s[day], slots: s[day].slots.filter((_, i) => i !== idx) },
    }));

  const updateSlot = (day: DayKey, idx: number, field: keyof Slot, val: string) =>
    setSchedule((s) => ({
      ...s,
      [day]: {
        ...s[day],
        slots: s[day].slots.map((sl, i) => (i === idx ? { ...sl, [field]: val } : sl)),
      },
    }));

  const copyToAll = (day: DayKey) => {
    const src = schedule[day].slots;
    setSchedule((s) => {
      const next = { ...s };
      DAYS.filter((d) => s[d.key].isOpen).forEach((d) => {
        next[d.key] = { ...next[d.key], slots: src.map((sl) => ({ ...sl })) };
      });
      return next;
    });
  };

  const scheduleToText = () => {
    const open = DAYS.filter((d) => schedule[d.key].isOpen);
    if (open.length === 0) return "Cerrado todos los días";
    return open
      .map((d) =>
        `${d.short} ${schedule[d.key].slots.map((sl) => `${sl.open}–${sl.close}`).join(", ")}`
      )
      .join(" / ");
  };

  const handleConfirm = () => {
    if (!step1Data || !step3Data) return;
    const openDays = DAYS.filter((d) => schedule[d.key].isOpen).map((d) => d.label);

    const cityLabel = cityOpts.find((c) => c.value === step1Data.city)?.label ?? step1Data.city ?? "";
    const provLabel = provinceOpts.find((p) => p.value === step1Data.province)?.label ?? step1Data.province ?? "";
    const cntLabel = COUNTRIES.find((c) => c.value === step1Data.country)?.label ?? step1Data.country ?? "";

    const payload = {
      name: step1Data.name,
      chainId: step1Data.chainId,
      address: step1Data.address,
      city: cityLabel || step1Data.city || "—",
      province: provLabel || step1Data.province || undefined,
      country: cntLabel || step1Data.country || undefined,
      phone: step1Data.phone || "—",
      email: step1Data.email || undefined,
      status: step3Data.status,
      capacity: capacity ?? 0,
      openingHours: scheduleToText(),
      activeDays: openDays,
      services,
    };
    if (isEdit) {
      updateBranch(initialData.id, payload);
      show("Sede actualizada correctamente");
    } else {
      addBranch(payload);
      show("Sede creada correctamente");
    }
    handleClose();
  };

  const chainName = chains.find((c) => c.id === step1Data?.chainId)?.name ?? "—";
  const statusLabels: Record<string, string> = { active: "Activa", inactive: "Borrador", pending: "Próxima apertura" };

  return (
    <Modal open={open} onClose={handleClose} title={`${isEdit ? "EDITAR SEDE" : "CREAR SEDE"} — PASO ${step + 1}`} description={STEPS[step]} size="lg">
      <Stepper steps={STEPS} current={step} className="mb-6" />

      {/* Step 1 — Datos básicos */}
      {step === 0 && (
        <form
          onSubmit={form1.handleSubmit((d) => {
            setStep1Data(d);
            setStep(1);
          })}
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Nombre de la sede" error={form1.formState.errors.name?.message} required className="col-span-2">
              <Input {...form1.register("name")} placeholder="Ej: Shape Palermo" error={!!form1.formState.errors.name} />
            </FormField>
            <FormField label="Cadena" error={form1.formState.errors.chainId?.message} required className="col-span-2">
              <Select {...form1.register("chainId")} error={!!form1.formState.errors.chainId} disabled={!!defaultChainId && !isEdit}>
                <option value="">Seleccioná una cadena</option>
                {chains.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </FormField>
            <FormField label="Dirección" error={form1.formState.errors.address?.message} required className="col-span-2">
              <Input {...form1.register("address")} placeholder="Av. Corrientes 1234" error={!!form1.formState.errors.address} />
            </FormField>
            <FormField label="País">
              <Select
                {...form1.register("country")}
                onChange={(e) => {
                  form1.setValue("country", e.target.value);
                  form1.setValue("province", "");
                  form1.setValue("city", "");
                }}
              >
                <option value="">Seleccioná un país</option>
                {COUNTRIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </Select>
            </FormField>
            <FormField label="Provincia / Región">
              <Select
                {...form1.register("province")}
                disabled={!watchCountry || provinceOpts.length === 0}
                onChange={(e) => {
                  form1.setValue("province", e.target.value);
                  form1.setValue("city", "");
                }}
              >
                <option value="">Seleccioná una provincia</option>
                {provinceOpts.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </Select>
            </FormField>
            <FormField label="Ciudad" className="col-span-2">
              {cityOpts.length > 0 ? (
                <Select {...form1.register("city")} disabled={!watchProvince}>
                  <option value="">Seleccioná una ciudad</option>
                  {cityOpts.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </Select>
              ) : (
                <Input {...form1.register("city")} placeholder="Ciudad / barrio" />
              )}
            </FormField>
            <FormField label="Teléfono">
              <Input {...form1.register("phone")} placeholder="+54 11 4000-0000" />
            </FormField>
            <FormField label="Email">
              <Input {...form1.register("email")} type="email" placeholder="sede@shape.com" />
            </FormField>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose}>Cancelar</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {/* Step 2 — Horarios */}
      {step === 1 && (
        <div className="flex flex-col gap-4">
          <p className="text-[12px] text-[#555570]">Seleccioná los días activos y configurá las franjas horarias.</p>
          <div className="flex gap-1.5">
            {DAYS.map((d) => (
              <button key={d.key} type="button" onClick={() => toggleDay(d.key)}
                className={cn(
                  "flex-1 rounded-xl py-2 text-[11px] font-semibold transition-all",
                  schedule[d.key].isOpen
                    ? "bg-[#9745F5] text-white"
                    : "bg-[#1C1C1F] text-[#555570] hover:text-white"
                )}>
                {d.short}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3 max-h-64 overflow-y-auto pr-1">
            {DAYS.filter((d) => schedule[d.key].isOpen).map((d) => (
              <div key={d.key} className="rounded-xl bg-[#1C1C1F] px-4 py-3 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-white">{d.label}</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => addSlot(d.key)}
                      className="flex items-center gap-1 text-[10px] text-[#9745F5] hover:text-white transition-colors">
                      <Plus className="h-3 w-3" /> Franja
                    </button>
                    <button type="button" onClick={() => copyToAll(d.key)}
                      className="text-[10px] text-[#555570] hover:text-[#44C8F5] transition-colors">
                      Copiar a todos
                    </button>
                  </div>
                </div>
                {schedule[d.key].slots.map((sl, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input type="time" value={sl.open}
                      onChange={(e) => updateSlot(d.key, idx, "open", e.target.value)}
                      className="h-8 rounded-lg border border-[#303033] bg-[#161618] px-2 text-[12px] text-white focus:outline-none focus:border-[#9745F5]/50" />
                    <span className="text-[11px] text-[#555570]">a</span>
                    <input type="time" value={sl.close}
                      onChange={(e) => updateSlot(d.key, idx, "close", e.target.value)}
                      className="h-8 rounded-lg border border-[#303033] bg-[#161618] px-2 text-[12px] text-white focus:outline-none focus:border-[#9745F5]/50" />
                    {schedule[d.key].slots.length > 1 && (
                      <button type="button" onClick={() => removeSlot(d.key, idx)}
                        className="ml-auto text-[#555570] hover:text-red-400 transition-colors">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ))}
            {DAYS.filter((d) => schedule[d.key].isOpen).length === 0 && (
              <p className="text-center py-4 text-[12px] text-[#555570]">Activá al menos un día.</p>
            )}
          </div>
          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(0)}>Atrás</Button>
            <Button onClick={() => setStep(2)} disabled={DAYS.filter((d) => schedule[d.key].isOpen).length === 0}>
              Siguiente
            </Button>
          </div>
        </div>
      )}

      {/* Step 3 — Configuración */}
      {step === 2 && (
        <form onSubmit={form3.handleSubmit((d) => { setStep3Data(d); setStep(3); })} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Capacidad estimada (opcional)">
              <NumberInput
                value={capacity}
                onChange={setCapacity}
                min={1}
                max={9999}
                placeholder="Sin límite"
              />
            </FormField>
            <FormField label="Estado">
              <Select {...form3.register("status")}>
                <option value="active">Activa</option>
                <option value="pending">Próxima apertura</option>
                <option value="inactive">Borrador</option>
              </Select>
            </FormField>
          </div>
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Servicios disponibles</p>
            <MultiSelect
              options={SERVICES_OPTIONS}
              value={services}
              onChange={setServices}
              placeholder="Seleccioná los servicios..."
            />
          </div>
          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(1)}>Atrás</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {/* Step 4 — Resumen */}
      {step === 3 && step1Data && step3Data && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-[#1C1C1F] p-4 flex flex-col gap-2">
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570] mb-1">Resumen</p>
            {[
              { label: "Sede", value: step1Data.name },
              { label: "Cadena", value: chainName },
              { label: "Dirección", value: step1Data.address },
              ...(step1Data.city || step1Data.province || step1Data.country
                ? [{ label: "Ubicación", value: [
                    cityOpts.find((c) => c.value === step1Data.city)?.label ?? step1Data.city,
                    provinceOpts.find((p) => p.value === step1Data.province)?.label ?? step1Data.province,
                    COUNTRIES.find((c) => c.value === step1Data.country)?.label ?? step1Data.country,
                  ].filter(Boolean).join(", ") }]
                : []),
              { label: "Estado", value: statusLabels[step3Data.status] },
              ...(capacity ? [{ label: "Capacidad", value: `${capacity} personas` }] : []),
              ...(services.length > 0 ? [{ label: "Servicios", value: SERVICES_OPTIONS.filter((o) => services.includes(o.value)).map((o) => o.label).join(", ") }] : []),
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-3">
                <span className="text-[12px] text-[#8888AA] shrink-0">{label}</span>
                <span className="text-[12px] text-white text-right">{value}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(2)}>Atrás</Button>
            <Button variant="secondary" onClick={handleConfirm}>{isEdit ? "Guardar cambios" : "Crear sede"}</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
