export const colors = {
  ink: "#081130",
  muted: "#69749B",
  soft: "#F7F8FF",
  mist: "#EEF1FF",
  panel: "#FFFFFF",
  line: "rgba(112, 91, 255, 0.16)",
  lineStrong: "rgba(112, 91, 255, 0.32)",
  violet: "#6D45FF",
  violetDeep: "#4D31E9",
  violetSoft: "#A896FF",
  blue: "#4968FF",
  cyan: "#62D8FF",
  coral: "#FF6B6B",
  coralDeep: "#E94264",
  mint: "#20C997",
  mintSoft: "#CFF8EA",
  amber: "#FFB84D",
  amberDeep: "#D88700",
  steel: "#6F7FA8",
  indigo: "#18245A",
  whiteGlow: "rgba(255,255,255,0.92)",
  success: "#18B875",
  warning: "#FFB443",
  danger: "#FF5D73"
};

export const gradients = {
  brand: [colors.indigo, colors.violet, colors.coral] as const,
  energy: [colors.coralDeep, colors.coral, colors.amber] as const,
  recovery: [colors.mint, "#68E0C2", colors.cyan] as const,
  achievement: [colors.amberDeep, colors.amber, "#FFE08A"] as const,
  focus: [colors.indigo, colors.blue, colors.violet] as const,
  calm: ["#FFFFFF", "#F8FAFF", "#EEF6F8"] as const,
  card: ["#FFFFFF", "#FBFCFF", "#F4F7FF"] as const,
  cardSelected: ["#FFFFFF", "#F7F4FF", "#F3FAF6"] as const,
  violetWash: ["rgba(110,69,255,0.09)", "rgba(255,255,255,0.54)", "rgba(255,255,255,0)"] as const,
  auroraWash: ["rgba(255,107,107,0.10)", "rgba(32,201,151,0.08)", "rgba(255,184,77,0.06)"] as const,
  glow: ["rgba(255,107,107,0.16)", "rgba(32,201,151,0.10)", "rgba(109,69,255,0.07)"] as const
};

export const accents = {
  energy: {
    base: colors.coral,
    deep: colors.coralDeep,
    soft: "rgba(255,107,107,0.14)",
    line: "rgba(255,107,107,0.34)",
    gradient: gradients.energy
  },
  recovery: {
    base: colors.mint,
    deep: "#0B9D74",
    soft: "rgba(32,201,151,0.14)",
    line: "rgba(32,201,151,0.34)",
    gradient: gradients.recovery
  },
  achievement: {
    base: colors.amber,
    deep: colors.amberDeep,
    soft: "rgba(255,184,77,0.18)",
    line: "rgba(255,184,77,0.38)",
    gradient: gradients.achievement
  },
  focus: {
    base: colors.violet,
    deep: colors.indigo,
    soft: "rgba(109,69,255,0.13)",
    line: "rgba(109,69,255,0.30)",
    gradient: gradients.focus
  },
  steel: {
    base: colors.steel,
    deep: colors.indigo,
    soft: "rgba(111,127,168,0.12)",
    line: "rgba(111,127,168,0.26)",
    gradient: [colors.steel, colors.blue, colors.cyan] as const
  }
};

export const radii = {
  sm: 12,
  md: 18,
  lg: 26,
  xl: 34,
  pill: 999
};

export const shadow = {
  boxShadow: "0 14px 34px rgba(35, 51, 103, 0.10)"
};

export const glowShadow = {
  boxShadow: "0 0 12px rgba(255,255,255,0.72), 0 12px 28px rgba(109,69,255,0.16)"
};
