import type { ChartDataPoint } from "@/types";

// Monthly series 2026 (Ene–Jun)
// Final values are consistent with branch.membersCount totals and payment mock data

export const globalMembersGrowth: ChartDataPoint[] = [
  { label: "Ene", value: 1780 },
  { label: "Feb", value: 1820 },
  { label: "Mar", value: 1865 },
  { label: "Abr", value: 1900 },
  { label: "May", value: 1935 },
  { label: "Jun", value: 1960 },
];

export const chainMembersGrowth: Record<string, ChartDataPoint[]> = {
  chain_01: [
    { label: "Ene", value: 780 }, { label: "Feb", value: 792 }, { label: "Mar", value: 800 },
    { label: "Abr", value: 808 }, { label: "May", value: 815 }, { label: "Jun", value: 820 },
  ],
  chain_02: [
    { label: "Ene", value: 468 }, { label: "Feb", value: 480 }, { label: "Mar", value: 490 },
    { label: "Abr", value: 497 }, { label: "May", value: 504 }, { label: "Jun", value: 510 },
  ],
  chain_03: [
    { label: "Ene", value: 308 }, { label: "Feb", value: 318 }, { label: "Mar", value: 325 },
    { label: "Abr", value: 330 }, { label: "May", value: 336 }, { label: "Jun", value: 340 },
  ],
  chain_04: [
    { label: "Ene", value: 260 }, { label: "Feb", value: 270 }, { label: "Mar", value: 278 },
    { label: "Abr", value: 283 }, { label: "May", value: 287 }, { label: "Jun", value: 290 },
  ],
};

export const branchMembersGrowth: Record<string, ChartDataPoint[]> = {
  branch_01: [
    { label: "Ene", value: 170 }, { label: "Feb", value: 174 }, { label: "Mar", value: 178 },
    { label: "Abr", value: 181 }, { label: "May", value: 184 }, { label: "Jun", value: 187 },
  ],
  branch_02: [
    { label: "Ene", value: 205 }, { label: "Feb", value: 210 }, { label: "Mar", value: 214 },
    { label: "Abr", value: 217 }, { label: "May", value: 221 }, { label: "Jun", value: 224 },
  ],
  branch_03: [
    { label: "Ene", value: 285 }, { label: "Feb", value: 292 }, { label: "Mar", value: 298 },
    { label: "Abr", value: 304 }, { label: "May", value: 308 }, { label: "Jun", value: 312 },
  ],
  branch_04: [
    { label: "Ene", value: 86 }, { label: "Feb", value: 89 }, { label: "Mar", value: 91 },
    { label: "Abr", value: 93 }, { label: "May", value: 95 }, { label: "Jun", value: 97 },
  ],
  branch_05: [
    { label: "Ene", value: 182 }, { label: "Feb", value: 187 }, { label: "Mar", value: 191 },
    { label: "Abr", value: 194 }, { label: "May", value: 196 }, { label: "Jun", value: 198 },
  ],
  branch_06: [
    { label: "Ene", value: 162 }, { label: "Feb", value: 166 }, { label: "Mar", value: 170 },
    { label: "Abr", value: 172 }, { label: "May", value: 173 }, { label: "Jun", value: 175 },
  ],
  branch_07: [
    { label: "Ene", value: 125 }, { label: "Feb", value: 129 }, { label: "Mar", value: 132 },
    { label: "Abr", value: 134 }, { label: "May", value: 136 }, { label: "Jun", value: 137 },
  ],
  branch_08: [
    { label: "Ene", value: 105 }, { label: "Feb", value: 108 }, { label: "Mar", value: 110 },
    { label: "Abr", value: 112 }, { label: "May", value: 113 }, { label: "Jun", value: 115 },
  ],
  branch_09: [
    { label: "Ene", value: 108 }, { label: "Feb", value: 111 }, { label: "Mar", value: 114 },
    { label: "Abr", value: 115 }, { label: "May", value: 117 }, { label: "Jun", value: 118 },
  ],
  branch_10: [
    { label: "Ene", value: 100 }, { label: "Feb", value: 102 }, { label: "Mar", value: 104 },
    { label: "Abr", value: 105 }, { label: "May", value: 106 }, { label: "Jun", value: 107 },
  ],
  branch_11: [
    { label: "Ene", value: 95 }, { label: "Feb", value: 98 }, { label: "Mar", value: 100 },
    { label: "Abr", value: 101 }, { label: "May", value: 103 }, { label: "Jun", value: 104 },
  ],
  branch_12: [
    { label: "Ene", value: 90 }, { label: "Feb", value: 93 }, { label: "Mar", value: 95 },
    { label: "Abr", value: 96 }, { label: "May", value: 97 }, { label: "Jun", value: 98 },
  ],
  branch_13: [
    { label: "Ene", value: 80 }, { label: "Feb", value: 82 }, { label: "Mar", value: 84 },
    { label: "Abr", value: 85 }, { label: "May", value: 87 }, { label: "Jun", value: 88 },
  ],
};

// Revenue series (in ARS, consistent with payment mock records)
// Total paid in mock: ~$192,000. Series shows growth to that point.
export const globalRevenueGrowth: ChartDataPoint[] = [
  { label: "Ene", value: 145000 },
  { label: "Feb", value: 158000 },
  { label: "Mar", value: 167000 },
  { label: "Abr", value: 174000 },
  { label: "May", value: 183000 },
  { label: "Jun", value: 192000 },
];

export const chainRevenueGrowth: Record<string, ChartDataPoint[]> = {
  chain_01: [
    { label: "Ene", value: 65000 }, { label: "Feb", value: 71000 }, { label: "Mar", value: 76000 },
    { label: "Abr", value: 79000 }, { label: "May", value: 83000 }, { label: "Jun", value: 88000 },
  ],
  chain_02: [
    { label: "Ene", value: 38000 }, { label: "Feb", value: 42000 }, { label: "Mar", value: 45000 },
    { label: "Abr", value: 47000 }, { label: "May", value: 49000 }, { label: "Jun", value: 53000 },
  ],
  chain_03: [
    { label: "Ene", value: 25000 }, { label: "Feb", value: 27000 }, { label: "Mar", value: 29000 },
    { label: "Abr", value: 30000 }, { label: "May", value: 32000 }, { label: "Jun", value: 33000 },
  ],
  chain_04: [
    { label: "Ene", value: 17000 }, { label: "Feb", value: 18000 }, { label: "Mar", value: 17000 },
    { label: "Abr", value: 18000 }, { label: "May", value: 19000 }, { label: "Jun", value: 18000 },
  ],
};

// Classes per month (global simulation)
export const globalClassesGrowth: ChartDataPoint[] = [
  { label: "Ene", value: 120 },
  { label: "Feb", value: 132 },
  { label: "Mar", value: 140 },
  { label: "Abr", value: 145 },
  { label: "May", value: 152 },
  { label: "Jun", value: 158 },
];

// Routines assigned per month
export const globalRoutinesGrowth: ChartDataPoint[] = [
  { label: "Ene", value: 42 },
  { label: "Feb", value: 48 },
  { label: "Mar", value: 53 },
  { label: "Abr", value: 57 },
  { label: "May", value: 61 },
  { label: "Jun", value: 65 },
];
