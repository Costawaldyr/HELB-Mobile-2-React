// Charte graphique HELB (Haute École Libre de Bruxelles Ilya Prigogine).
// Couleurs relevées sur le logo officiel et sur le site helb-prigogine.be :
//   bleu marine du logo #12406B, orange du logo #F29900, bleu du site #1A80B6.
export const COLORS = {
  primary: "#12406B", // bleu marine HELB : titres, boutons, éléments actifs
  primaryDark: "#0B2C4D",
  primaryLight: "#E8F1F8", // fond très clair dérivé du bleu du site
  accent: "#F29900", // orange HELB : étoiles, éléments mis en avant
  accentLight: "#FEF3E2",
  link: "#1A80B6", // bleu des liens du site HELB
  background: "#FFFFFF",
  surface: "#F6F6F6", // gris clair du site HELB
  card: "#FFFFFF",
  text: "#333333", // couleur de texte du site HELB
  textMuted: "#747474", // gris secondaire du site HELB
  border: "#E0DEDE", // bordures du site HELB
  success: "#22C55E",
  successBackground: "#DCFCE7",
  successText: "#15803D",
  danger: "#D32F2F",
  dangerBackground: "#FDECEA",
  dangerText: "#B71C1C",
  warningBackground: "#FEF3E2",
  warningText: "#B45309",
  star: "#F29900",
  white: "#FFFFFF",
} as const;

// Couleurs des arcs du logo HELB (mesurées sur le logo officiel).
// Utilisées pour distinguer les membres dans le graphe de la communauté.
export const HELB_ARC_COLORS = ["#1991CE", "#50A422", "#DC163D", "#9A158F"] as const;

// Polices de la charte HELB : Montserrat pour le texte, PT Sans pour les titres.
// Chargées au démarrage dans src/app/_layout.tsx (useFonts).
export const FONTS = {
  regular: "Montserrat_400Regular",
  medium: "Montserrat_500Medium",
  semibold: "Montserrat_600SemiBold",
  bold: "Montserrat_700Bold",
  heading: "PTSans_700Bold",
} as const;

export const SPACING = {
  xs: 6,
  small: 10,
  medium: 16,
  large: 24,
  xl: 32,
} as const;

// Arrondis légers et cohérents. Les images restent à angles droits (image: 0).
// `round` est réservé aux avatars et aux petits points d'état.
export const RADIUS = {
  image: 0,
  chip: 6,
  input: 10,
  button: 10,
  card: 12,
  round: 999,
} as const;

export const FONT_SIZE = {
  caption: 12,
  small: 13,
  body: 15,
  input: 16,
  subtitle: 18,
  title: 22,
  hero: 26,
} as const;

// Pas d'ombre portée : les cartes sont séparées par une bordure fine (plus net, plus "pro")
export const SHADOWS = {
  card: {},
} as const;

export const LAYOUT = {
  screenPadding: 16,
  // Hauteur de la barre d'en-tête commune (AppHeader)
  headerHeight: 52,
  // Taille minimale d'une zone tactile (recommandation Apple / Material : 44 pt)
  touchTarget: 44,
  // Espace sous le contenu : la barre d'onglets ne flotte plus, il suffit d'une petite marge
  tabBarClearance: 24,
} as const;

export const AVATAR_SIZE = {
  header: 40,
  profile: 72,
} as const;
