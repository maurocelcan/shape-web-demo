export const colors = {
  primary: "#44C8F5",
  secondary: "#9745F5",
  white: "#FFFFFF",
  black: "#000000",

  bg: {
    base: "#0C0C0E",
    shell: "#111113",
    surface: "#161618",
    elevated: "#1C1C1F",
    overlay: "#202022",
    border: "#28282C",
  },

  text: {
    primary: "#F0F0F5",
    secondary: "#8888AA",
    muted: "#555566",
  },

  status: {
    success: "#22C55E",
    warning: "#F59E0B",
    error: "#EF4444",
    info: "#44C8F5",
  },
} as const;

export const fonts = {
  heading: "var(--font-bebas)",
  body: "var(--font-montserrat)",
} as const;

export const spacing = {
  xs: "4px",
  sm: "8px",
  md: "16px",
  lg: "24px",
  xl: "32px",
  "2xl": "48px",
  "3xl": "64px",
} as const;

export const radius = {
  sm: "4px",
  md: "8px",
  lg: "12px",
  xl: "16px",
  full: "9999px",
} as const;
