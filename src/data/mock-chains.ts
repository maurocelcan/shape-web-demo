export interface ChainEntry {
  id: string;
  name: string;
  subtitle: string;
  initials: string;
  color: string;
  sedes: number;
  totalMembers: number;
  ingresos: string;
  status: "active" | "inactive";
}

export const mockChainsList: ChainEntry[] = [
  { id: "chain_01", name: "Shape Fitness",       subtitle: "Red premium de gimnasios",         initials: "SF", color: "#9745F5", sedes: 4, totalMembers: 820,  ingresos: "$4.2M", status: "active" },
  { id: "chain_02", name: "Atlas Gym",            subtitle: "Entrenamiento de élite",           initials: "AG", color: "#44C8F5", sedes: 3, totalMembers: 510,  ingresos: "$2.8M", status: "active" },
  { id: "chain_03", name: "CoreFit",              subtitle: "Funcional y rendimiento",          initials: "CF", color: "#22C55E", sedes: 3, totalMembers: 340,  ingresos: "$1.95M", status: "active" },
  { id: "chain_04", name: "Distrito Fitness",     subtitle: "Fitness de barrio, resultado pro", initials: "DF", color: "#F59E0B", sedes: 3, totalMembers: 290,  ingresos: "$1.6M", status: "active" },
];
