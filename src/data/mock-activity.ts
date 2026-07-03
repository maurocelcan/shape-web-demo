export interface ActivityEntry {
  id: string;
  name: string;
  action: string;
  detail: string;
  time: string;
  color: string;
  initials: string;
}

export const mockActivity: ActivityEntry[] = [
  { id: "a1", name: "Nuevo Cadena",   action: "Ajax Strength",    detail: "agregó una nueva sede",        time: "hace 2 min",   color: "#44C8F5", initials: "AC" },
  { id: "a2", name: "Sede actualizada", action: "Pro Fit Madrid", detail: "modificó la capacidad",        time: "hace 15 min",  color: "#9745F5", initials: "PM" },
  { id: "a3", name: "Diego Infante",  action: "1.240 nuevos socios", detail: "incorporados este mes",    time: "hace 1 hora",  color: "#22C55E", initials: "DI" },
  { id: "a4", name: "Beatriz Solís",  action: "Pacific Zen Offi", detail: "renovó membresía premium",     time: "hace 2 horas", color: "#F59E0B", initials: "BS" },
  { id: "a5", name: "Sofía Marcelo",  action: "Centro Márquez",   detail: "fue dada de alta",             time: "hace 3 horas", color: "#EC4899", initials: "SM" },
];
