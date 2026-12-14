// colors of the light theme
export const lightColors = {
  background: "#ffffff",
  card: "#f5f5f5",
  text: "#111111",
  subtext: "#555555",
  placeholder: "#6b7280",
  border: "#cccccc",
  primary: "#216e39",
  primaryText: "#ffffff",
  danger: "#c0392b",
  grid0: "#ebedf0",
  grid1: "#9be9a8",
  grid2: "#40c463",
  grid3: "#30a14e",
  grid4: "#216e39",
};

// colors of the dark theme (same keys, used later by the theme switch)
export const darkColors = {
  background: "#0d1117",
  card: "#161b22",
  text: "#f0f6fc",
  subtext: "#9da7b3",
  placeholder: "#8b949e",
  border: "#30363d",
  primary: "#39d353",
  primaryText: "#0d1117",
  danger: "#f85149",
  grid0: "#161b22",
  grid1: "#0e4429",
  grid2: "#006d32",
  grid3: "#26a641",
  grid4: "#39d353",
};

// type shared by both palettes
export type Colors = typeof lightColors;