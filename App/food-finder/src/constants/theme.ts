export const COLORS = {
  primary: "#673AB7",
  primaryDark: "#512DA8",
  primaryLight: "#EDE7F6",
  background: "#FAFAFC",
  card: "#FFFFFF",
  text: "#1A1A1A",
  textMuted: "#6B7280",
  border: "#E4E4E7",
  success: "#22C55E",
  successBackground: "#DCFCE7",
  successText: "#15803D",
  danger: "#EF4444",
  dangerBackground: "#FEE2E2",
  dangerText: "#B91C1C",
  warningBackground: "#FFF7ED",
  warningText: "#B45309",
  star: "#FDBA21",
  white: "#FFFFFF",
} as const;

export const SPACING = {
  xs: 6,
  small: 10,
  medium: 16,
  large: 24,
  xl: 32,
} as const;

export const RADIUS = {
  input: 18,
  button: 999,
  card: 24,
  round: 999,
} as const;

export const FONT_SIZE = {
  caption: 12,
  small: 13,
  body: 15,
  input: 16,
  subtitle: 18,
  title: 26,
  hero: 30,
} as const;

// Ombres partagées : une seule définition pour iOS (shadow*) et Android (elevation)
export const SHADOWS = {
  card: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
} as const;

export const LAYOUT = {
  screenPadding: 24,
  // Espace sous le contenu : la barre d'onglets ne flotte plus, il suffit d'une petite marge
  tabBarClearance: 24,
} as const;

export const AVATAR_SIZE = {
  header: 40,
  profile: 96,
} as const;
