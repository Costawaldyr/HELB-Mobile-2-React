# Étape 4 — Refonte UI/UX : style sobre et professionnel

## 1. Objectif

L'interface d'origine utilisait beaucoup d'effets « tendance » : coins très arrondis (jusqu'à 30 px), boutons en pilule, ombres colorées, champs en verre flouté, images arrondies. Le but de cette étape est un rendu **sobre et lisible**, proche d'une application métier écrite par un développeur expérimenté :

- peu d'arrondis, et aucun sur les images ;
- des bordures fines au lieu des ombres ;
- une seule couleur d'accent ;
- des titres moins massifs ;
- toutes les valeurs dans **un seul fichier** (`src/constants/theme.ts`), plus de valeurs codées en dur dans les composants.

## 2. Système de design (design tokens)

```mermaid
flowchart LR
    T["src/constants/theme.ts<br/>COLORS · RADIUS · SPACING<br/>FONT_SIZE · SHADOWS · LAYOUT"] --> C1[Cartes]
    T --> C2[Boutons]
    T --> C3[Champs]
    T --> C4[Étiquettes]
    T --> C5[Écrans]
```

Changer une valeur dans `theme.ts` change toute l'application. C'est la règle « éviter les constantes magiques » de l'énoncé du cours.

### Arrondis (`RADIUS`)

| Token | Avant | Après | Utilisé pour |
|---|---|---|---|
| `image` | 14–18 px | **0** | Photos des cartes, galerie |
| `chip` | — (999, pilule) | **3** | Étiquettes : « Connected », « Shared », nombre d'avis, nombre de photos |
| `input` | 18 | **4** | Champs de saisie |
| `button` | 999 (pilule) | **4** | Boutons |
| `card` | 24 | **6** | Cartes, lignes de liste, tiroir de notifications |
| `round` | 999 | 999 | **Uniquement** les avatars et les petits points d'état |

### Couleurs (`COLORS`)

| Token | Avant | Après |
|---|---|---|
| `primary` | `#673AB7` (violet vif) | `#3730A3` (indigo foncé) |
| `background` | `#FAFAFC` | `#F4F4F5` (gris neutre : les cartes blanches ressortent) |
| `text` | `#1A1A1A` | `#18181B` |
| `textMuted` | `#6B7280` | `#71717A` |
| `star` | `#FDBA21` | `#F59E0B` |

### Autres tokens

| Token | Avant | Après |
|---|---|---|
| `SHADOWS.card` | Ombre portée | **Aucune** (bordure 1 px `COLORS.border`) |
| `FONT_SIZE.title` | 26 | 22 |
| Graisse des titres | 800 | 700 |
| `LAYOUT.screenPadding` | 24 | 16 |
| Bouton principal | 56 px, ombre violette | 48 px, sans ombre |

## 3. Changements par composant

| Composant | Changement |
|---|---|
| `RecommendationCard` | Image **bord à bord** en haut de la carte, 180 px, sans arrondi ; étiquettes à coins droits |
| `RecommendationGallery` | Photos sans arrondi |
| `AuthTextInput` | Plus d'effet verre flouté (`BlurView`) : champ blanc, bordure fine, bordure indigo au focus |
| `PrimaryButton` | Sans ombre, 48 px, texte 16 px semi-gras |
| `HomeHeader`, `EmptyState`, `NetworkCard` | Icônes dans un carré à coins légers au lieu d'un cercle |
| Login, Register, commentaires, notifications, communauté | Rayons codés en dur (14–22 px) remplacés par `RADIUS.card` |
| `login.tsx` | Couleurs codées en dur (`#673AB7`, `#2563eb`, `red`…) remplacées par les tokens |
| `NetworkCommunityCard` | Dernier texte en français traduit, pour une interface entièrement en anglais |

Fichiers supprimés (restes du template Expo, importés nulle part) : `src/components/Buttons/button.tsx`, `src/components/ImageViewer/image-viewer.tsx`.

## 4. Principes UX appliqués

| Principe | Application |
|---|---|
| **Hiérarchie par la typographie**, pas par la décoration | Titres 22 px / 700, texte secondaire gris, pas d'ombres |
| **Contenu en premier** | Photo bord à bord, nom du restaurant juste dessous |
| **Une seule couleur d'action** | L'indigo signale ce qui est cliquable : liens, bouton principal, onglet actif |
| **Formes cohérentes** | Le cercle signifie « une personne » (avatar) ou « un état » (point vert, non lu) ; tout le reste est rectangulaire |
| **Accessibilité** | Contraste texte/fond conservé, `accessibilityLabel` sur les boutons-icônes, zones tactiles de 44 px ou plus |

## 5. Technologies

| Élément | Rôle | Doc |
|---|---|---|
| `StyleSheet` (React Native) | Styles des composants | https://reactnative.dev/docs/stylesheet |
| Design tokens dans `theme.ts` | Source unique des valeurs visuelles | — |
| `@expo/vector-icons` (Ionicons) | Icônes | https://icons.expo.fyi |
| `expo-image` | Affichage des photos | https://docs.expo.dev/versions/v58.0.0/sdk/image/ |

Aucune dépendance ajoutée. `expo-blur` n'est plus utilisé dans `src/` : il pourra être retiré à l'étape de nettoyage.

## 6. Vérifications

- 101 tests réussis, TypeScript et lint sans erreur.
- Vérifié sur simulateur iPhone (iOS 26.3) le 20/11/2026 : accueil, formulaire d'ajout, communauté, barre d'onglets.

## 7. Limites

- Pas de **mode sombre** : les couleurs sont pensées pour un fond clair.
- Le tiroir de notifications et les écrans d'authentification n'ont été retouchés que sur les tokens (arrondis, couleurs), pas dans leur mise en page.
