export const COUNTRIES = [
  { value: "AR", label: "Argentina" },
  { value: "UY", label: "Uruguay" },
  { value: "CL", label: "Chile" },
];

export const PROVINCES: Record<string, { value: string; label: string }[]> = {
  AR: [
    { value: "ba-pba",    label: "Provincia de Buenos Aires" },
    { value: "ba-caba",   label: "Ciudad Autónoma de Buenos Aires" },
    { value: "cordoba",   label: "Córdoba" },
    { value: "santa-fe",  label: "Santa Fe" },
    { value: "mendoza",   label: "Mendoza" },
    { value: "tucuman",   label: "Tucumán" },
    { value: "salta",     label: "Salta" },
    { value: "entre-rios",label: "Entre Ríos" },
  ],
  UY: [
    { value: "montevideo", label: "Montevideo" },
    { value: "canelones",  label: "Canelones" },
  ],
  CL: [
    { value: "rm", label: "Región Metropolitana" },
    { value: "valparaiso", label: "Valparaíso" },
  ],
};

export const CITIES: Record<string, { value: string; label: string }[]> = {
  "ba-pba": [
    { value: "tandil",        label: "Tandil" },
    { value: "mar-del-plata", label: "Mar del Plata" },
    { value: "la-plata",      label: "La Plata" },
    { value: "olavarria",     label: "Olavarría" },
    { value: "azul",          label: "Azul" },
    { value: "necochea",      label: "Necochea" },
    { value: "bahia-blanca",  label: "Bahía Blanca" },
    { value: "quilmes",       label: "Quilmes" },
    { value: "lanus",         label: "Lanús" },
  ],
  "ba-caba": [
    { value: "palermo",          label: "Palermo" },
    { value: "belgrano",         label: "Belgrano" },
    { value: "caballito",        label: "Caballito" },
    { value: "villa-del-parque", label: "Villa del Parque" },
    { value: "flores",           label: "Flores" },
    { value: "recoleta",         label: "Recoleta" },
    { value: "nunez",            label: "Núñez" },
    { value: "almagro",          label: "Almagro" },
    { value: "san-telmo",        label: "San Telmo" },
  ],
  cordoba: [
    { value: "cordoba-capital",   label: "Córdoba Capital" },
    { value: "villa-carlos-paz",  label: "Villa Carlos Paz" },
    { value: "rio-cuarto",        label: "Río Cuarto" },
    { value: "villa-maria",       label: "Villa María" },
  ],
  "santa-fe": [
    { value: "rosario",            label: "Rosario" },
    { value: "santa-fe-capital",   label: "Santa Fe Capital" },
    { value: "venado-tuerto",      label: "Venado Tuerto" },
  ],
  mendoza: [
    { value: "mendoza-capital", label: "Mendoza Capital" },
    { value: "godoy-cruz",      label: "Godoy Cruz" },
    { value: "san-rafael",      label: "San Rafael" },
  ],
  tucuman: [
    { value: "san-miguel-tucuman", label: "San Miguel de Tucumán" },
    { value: "yerba-buena",        label: "Yerba Buena" },
  ],
  salta: [
    { value: "salta-capital", label: "Salta Capital" },
  ],
  "entre-rios": [
    { value: "parana",    label: "Paraná" },
    { value: "concordia", label: "Concordia" },
  ],
  montevideo: [{ value: "montevideo", label: "Montevideo" }],
  canelones:  [{ value: "las-piedras", label: "Las Piedras" }],
  rm:         [{ value: "santiago",    label: "Santiago" }],
  valparaiso: [{ value: "valparaiso",  label: "Valparaíso" }],
};

export const CHAIN_TYPES = [
  { value: "independiente", label: "Gimnasio independiente" },
  { value: "local",         label: "Cadena local" },
  { value: "regional",      label: "Cadena regional" },
  { value: "nacional",      label: "Cadena nacional" },
  { value: "franquicia",    label: "Franquicia" },
  { value: "boutique",      label: "Boutique / Studio" },
];

export const SERVICES_OPTIONS = [
  { value: "musculacion",        label: "Musculación" },
  { value: "clases-grupales",    label: "Clases grupales" },
  { value: "personal-training",  label: "Personal training" },
  { value: "nutricion",          label: "Nutrición" },
  { value: "crossfit-funcional", label: "CrossFit / Funcional" },
  { value: "spinning",           label: "Spinning" },
  { value: "yoga-pilates",       label: "Yoga / Pilates" },
  { value: "boxeo",              label: "Boxeo" },
  { value: "cardio",             label: "Cardio" },
  { value: "rehabilitacion",     label: "Rehabilitación / Movilidad" },
  { value: "otro",               label: "Otro" },
];
