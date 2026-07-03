"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { Stepper } from "@/components/ui/stepper";
import { FormField, Input, Select } from "@/components/ui/form-field";
import { MultiSelect } from "@/components/ui/multi-select";
import { Button } from "@/components/ui/button";
import { useChainsStore } from "@/stores/chains-store";
import { useBranchesStore } from "@/stores/branches-store";
import { useToastStore } from "@/stores/toast-store";
import { COUNTRIES, PROVINCES, CITIES, CHAIN_TYPES, SERVICES_OPTIONS } from "@/data/mock-locations";

const STEPS = ["Datos", "Configuración", "Primera sede", "Confirmar"];

const ACCENT_COLORS = ["#44C8F5", "#9745F5", "#22C55E", "#F59E0B", "#EC4899", "#14B8A6", "#EF4444"];

const step1Schema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres"),
  subtitle: z.string().optional(),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  phone: z.string().optional(),
  country: z.string().optional(),
  province: z.string().optional(),
  city: z.string().optional(),
  status: z.enum(["active", "inactive"]),
});

const step2Schema = z.object({
  chainType: z.string().optional(),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  mode?: "create" | "edit";
  initialData?: ReturnType<typeof useChainsStore.getState>["chains"][number];
}

export function CreateChainWizard({ open, onClose, mode = "create", initialData }: Props) {
  const addChain = useChainsStore((s) => s.addChain);
  const updateChain = useChainsStore((s) => s.updateChain);
  const addBranch = useBranchesStore((s) => s.addBranch);
  const show = useToastStore((s) => s.show);

  const [step, setStep] = useState(0);
  const [color, setColor] = useState("#9745F5");
  const [services, setServices] = useState<string[]>([]);
  const [addFirstBranch, setAddFirstBranch] = useState(false);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [step2Data, setStep2Data] = useState<Step2Data | null>(null);

  // First branch location state
  const [branchName, setBranchName] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [branchCountry, setBranchCountry] = useState("");
  const [branchProvince, setBranchProvince] = useState("");
  const [branchCity, setBranchCity] = useState("");
  const [branchPhone, setBranchPhone] = useState("");
  const [branchEmail, setBranchEmail] = useState("");
  const [branchError, setBranchError] = useState("");

  const form1 = useForm<Step1Data>({ resolver: zodResolver(step1Schema), defaultValues: { status: "active" } });
  const form2 = useForm<Step2Data>({ resolver: zodResolver(step2Schema) });

  const isEdit = mode === "edit" && initialData;

  useEffect(() => {
    if (!open || !isEdit) return;
    form1.reset({
      name: initialData.name,
      subtitle: initialData.subtitle ?? "",
      status: initialData.status === "inactive" ? "inactive" : "active",
    });
    setColor(initialData.color ?? "#9745F5");
    setAddFirstBranch(false);
  }, [form1, initialData, isEdit, open]);

  const selectedCountry = form1.watch("country") ?? "";
  const selectedProvince = form1.watch("province") ?? "";

  const provinceOptions = PROVINCES[selectedCountry] ?? [];
  const cityOptions = CITIES[selectedProvince] ?? [];

  const handleClose = () => {
    setStep(0); setColor("#9745F5"); setServices([]); setAddFirstBranch(false);
    setStep1Data(null); setStep2Data(null);
    setBranchName(""); setBranchAddress(""); setBranchCountry("");
    setBranchProvince(""); setBranchCity(""); setBranchPhone(""); setBranchEmail("");
    setBranchError("");
    form1.reset({ status: "active" }); form2.reset();
    onClose();
  };

  const handleStep3Next = () => {
    if (addFirstBranch && !branchName.trim()) {
      setBranchError("El nombre de la sede es obligatorio");
      return;
    }
    setBranchError("");
    setStep(3);
  };

  const handleConfirm = () => {
    if (!step1Data) return;

    const cityLabel = cityOptions.find((c) => c.value === (step1Data.city ?? ""))?.label ?? step1Data.city ?? "";
    const provinceLabel = provinceOptions.find((p) => p.value === (step1Data.province ?? ""))?.label ?? step1Data.province ?? "";
    const countryLabel = COUNTRIES.find((c) => c.value === (step1Data.country ?? ""))?.label ?? step1Data.country ?? "";

    if (isEdit) {
      updateChain(initialData.id, {
        name: step1Data.name,
        subtitle: step1Data.subtitle ?? "",
        initials: step1Data.name.slice(0, 2).toUpperCase(),
        color,
        status: step1Data.status,
      });
      show(`Cadena "${step1Data.name}" actualizada`);
      handleClose();
      return;
    }

    const newChain = addChain({
      name: step1Data.name,
      subtitle: step1Data.subtitle ?? "",
      initials: step1Data.name.slice(0, 2).toUpperCase(),
      color,
      status: step1Data.status,
    });

    if (addFirstBranch && branchName.trim()) {
      const bCountryLabel = COUNTRIES.find((c) => c.value === branchCountry)?.label ?? branchCountry;
      const bProvinceLabel = PROVINCES[branchCountry]?.find((p) => p.value === branchProvince)?.label ?? branchProvince;
      const bCityLabel = CITIES[branchProvince]?.find((c) => c.value === branchCity)?.label ?? branchCity;

      addBranch({
        name: branchName,
        chainId: newChain?.id ?? `c${Date.now()}`,
        address: branchAddress || "—",
        city: bCityLabel || branchCity,
        province: bProvinceLabel || branchProvince || undefined,
        country: bCountryLabel || branchCountry || undefined,
        phone: branchPhone || "—",
        email: branchEmail || undefined,
        status: "active",
        capacity: 0,
        openingHours: "Lun–Vie 06:00–22:00",
        activeDays: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"],
        services,
      });
    }

    const locationParts = [cityLabel, provinceLabel, countryLabel].filter(Boolean);
    show(`Cadena "${step1Data.name}" creada${addFirstBranch && branchName ? ` con sede "${branchName}"` : ""}${locationParts.length ? ` · ${locationParts.join(", ")}` : ""}`);
    handleClose();
  };

  const serviceLabels = services.map(
    (v) => SERVICES_OPTIONS.find((o) => o.value === v)?.label ?? v
  );

  const cityLabel = cityOptions.find((c) => c.value === (step1Data?.city ?? ""))?.label ?? step1Data?.city ?? "";
  const provinceLabel = provinceOptions.find((p) => p.value === (step1Data?.province ?? ""))?.label ?? step1Data?.province ?? "";
  const countryLabel = COUNTRIES.find((c) => c.value === (step1Data?.country ?? ""))?.label ?? step1Data?.country ?? "";

  return (
    <Modal open={open} onClose={handleClose} title={`${isEdit ? "EDITAR CADENA" : "NUEVA CADENA"} — PASO ${step + 1}`} description={STEPS[step]} size="lg">
      <Stepper steps={STEPS} current={step} className="mb-6" />

      {/* Step 1 — Datos */}
      {step === 0 && (
        <form
          onSubmit={form1.handleSubmit((d) => {
            setStep1Data(d);
            setStep(1);
          })}
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Nombre de la cadena" error={form1.formState.errors.name?.message} required className="col-span-2">
              <Input {...form1.register("name")} placeholder="Ej: Iron Forge Group" error={!!form1.formState.errors.name} />
            </FormField>
            <FormField label="Subtítulo / Categoría" className="col-span-2">
              <Input {...form1.register("subtitle")} placeholder="Ej: Alto Rendimiento (opcional)" />
            </FormField>
            <FormField label="Email de contacto" error={form1.formState.errors.email?.message}>
              <Input {...form1.register("email")} type="email" placeholder="contacto@cadena.com" />
            </FormField>
            <FormField label="Teléfono">
              <Input {...form1.register("phone")} placeholder="+54 11 0000-0000" />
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
                disabled={!selectedCountry || provinceOptions.length === 0}
                onChange={(e) => {
                  form1.setValue("province", e.target.value);
                  form1.setValue("city", "");
                }}
              >
                <option value="">Seleccioná una provincia</option>
                {provinceOptions.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </Select>
            </FormField>
            <FormField label="Ciudad principal" className="col-span-2">
              {cityOptions.length > 0 ? (
                <Select {...form1.register("city")} disabled={!selectedProvince}>
                  <option value="">Seleccioná una ciudad</option>
                  {cityOptions.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </Select>
              ) : (
                <Input {...form1.register("city")} placeholder="Ciudad" />
              )}
            </FormField>
            <FormField label="Estado inicial" className="col-span-2">
              <Select {...form1.register("status")}>
                <option value="active">Activa</option>
                <option value="inactive">Borrador</option>
              </Select>
            </FormField>
          </div>
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Color de marca</p>
            <div className="flex gap-2">
              {ACCENT_COLORS.map((c) => (
                <button key={c} type="button" onClick={() => setColor(c)}
                  className="h-7 w-7 rounded-full transition-transform hover:scale-110"
                  style={{ background: c, outline: color === c ? `2px solid ${c}` : "none", outlineOffset: "2px" }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose}>Cancelar</Button>
            <Button type="submit">{isEdit ? "Guardar cambios" : "Siguiente"}</Button>
          </div>
        </form>
      )}

      {/* Step 2 — Configuración */}
      {step === 1 && (
        <form onSubmit={form2.handleSubmit((d) => { setStep2Data(d); setStep(2); })} className="flex flex-col gap-4">
          <FormField label="Tipo de cadena">
            <Select {...form2.register("chainType")}>
              <option value="">Seleccioná un tipo (opcional)</option>
              {CHAIN_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </Select>
          </FormField>
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Servicios principales</p>
            <MultiSelect
              options={SERVICES_OPTIONS}
              value={services}
              onChange={setServices}
              placeholder="Seleccioná los servicios que ofrece..."
            />
          </div>
          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(0)}>Atrás</Button>
            <Button type="submit">Siguiente</Button>
          </div>
        </form>
      )}

      {/* Step 3 — Primera sede (opcional) */}
      {step === 2 && (
        <div className="flex flex-col gap-4">
          <div className="flex gap-3">
            {[false, true].map((val) => (
              <button
                key={String(val)}
                type="button"
                onClick={() => { setAddFirstBranch(val); setBranchError(""); }}
                className={`flex-1 rounded-xl border px-4 py-3 text-[12px] font-semibold transition-all ${
                  addFirstBranch === val
                    ? "border-[#9745F5] bg-[#9745F5]/10 text-white"
                    : "border-[#303033] bg-[#1C1C1F] text-[#555570] hover:border-[#3D3D40]"
                }`}
              >
                {val ? "Agregar primera sede ahora" : "Crear cadena sin sede"}
              </button>
            ))}
          </div>

          {addFirstBranch && (
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Nombre de la sede" required className="col-span-2">
                <Input value={branchName} onChange={(e) => setBranchName(e.target.value)} placeholder="Ej: Shape Centro" error={!!branchError && !branchName} />
              </FormField>
              <FormField label="Dirección" className="col-span-2">
                <Input value={branchAddress} onChange={(e) => setBranchAddress(e.target.value)} placeholder="Av. Corrientes 1234" />
              </FormField>
              <FormField label="País">
                <Select value={branchCountry} onChange={(e) => { setBranchCountry(e.target.value); setBranchProvince(""); setBranchCity(""); }}>
                  <option value="">Seleccioná un país</option>
                  {COUNTRIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </Select>
              </FormField>
              <FormField label="Provincia / Región">
                <Select value={branchProvince} onChange={(e) => { setBranchProvince(e.target.value); setBranchCity(""); }} disabled={!branchCountry}>
                  <option value="">Seleccioná una provincia</option>
                  {(PROVINCES[branchCountry] ?? []).map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </Select>
              </FormField>
              <FormField label="Ciudad">
                {(CITIES[branchProvince] ?? []).length > 0 ? (
                  <Select value={branchCity} onChange={(e) => setBranchCity(e.target.value)} disabled={!branchProvince}>
                    <option value="">Seleccioná una ciudad</option>
                    {(CITIES[branchProvince] ?? []).map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </Select>
                ) : (
                  <Input value={branchCity} onChange={(e) => setBranchCity(e.target.value)} placeholder="Ciudad / barrio" />
                )}
              </FormField>
              <FormField label="Teléfono">
                <Input value={branchPhone} onChange={(e) => setBranchPhone(e.target.value)} placeholder="+54 11 ..." />
              </FormField>
              <FormField label="Email" className="col-span-2">
                <Input type="email" value={branchEmail} onChange={(e) => setBranchEmail(e.target.value)} placeholder="sede@shape.com" />
              </FormField>
              {branchError && <p className="col-span-2 text-[11px] text-red-400">{branchError}</p>}
            </div>
          )}

          <div className="flex justify-between gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(1)}>Atrás</Button>
            <Button onClick={handleStep3Next}>Siguiente</Button>
          </div>
        </div>
      )}

      {/* Step 4 — Confirmar */}
      {step === 3 && step1Data && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-[#1C1C1F] p-4 flex flex-col gap-2.5">
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold"
                style={{ background: color + "33", color }}>
                {step1Data.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-[14px] font-semibold text-white">{step1Data.name}</p>
                {step1Data.subtitle && <p className="text-[11px] text-[#555570]">{step1Data.subtitle}</p>}
              </div>
            </div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#555570]">Resumen</p>
            {countryLabel && <Row label="País" value={countryLabel} />}
            {provinceLabel && <Row label="Provincia" value={provinceLabel} />}
            {cityLabel && <Row label="Ciudad" value={cityLabel} />}
            {step2Data?.chainType && <Row label="Tipo" value={CHAIN_TYPES.find((t) => t.value === step2Data.chainType)?.label ?? step2Data.chainType} />}
            <Row label="Estado" value={step1Data.status === "active" ? "Activa" : "Borrador"} />
            {serviceLabels.length > 0 && <Row label="Servicios" value={serviceLabels.join(", ")} />}
            {addFirstBranch && branchName && (
              <Row label="Primera sede" value={branchName} />
            )}
          </div>
          <p className="text-center text-[12px] text-[#555570]">
            {isEdit
              ? "Se actualizará la cadena con estos datos."
              : addFirstBranch && branchName
              ? "Se crearán la cadena y la primera sede."
              : "La cadena se creará con estos datos. Podés agregar sedes después."}
          </p>
          <div className="flex justify-between gap-3 pt-2">
            <Button variant="outline" onClick={() => setStep(2)}>Atrás</Button>
            <Button variant="secondary" onClick={handleConfirm}>{isEdit ? "Guardar cambios" : "Crear cadena"}</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-[12px] text-[#8888AA]">{label}</span>
      <span className="text-[12px] text-white">{value}</span>
    </div>
  );
}
