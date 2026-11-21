# Étape 6 — Architecture du code, charte HELB, partage et nouvelles fonctionnalités

## 1. Organisation du code

### Avant / après

| Avant | Après |
|---|---|
| Les écrans étaient écrits directement dans `src/app/` (fichiers de routes) | `src/app/` ne contient plus que des **routes de 2 lignes** ; chaque écran est dans `src/screens/<domaine>/<Nom>Screen.tsx` |
| `src/components/` mélangeait tout (cartes, boutons, détails…) au même niveau | Composants rangés **par domaine** : `common`, `auth`, `home`, `community`, `recommendation`, `network`, `navigation`, `notifications`, `feedback` |
| Noms hérités qui ne correspondaient plus au rôle (`NetworkCard` est devenu un bandeau…) | Noms qui décrivent le rôle : `NetworkStatusBanner`, `RecommendationFeedItem`, `RestaurantRow`, `MemberRow`… |
| Navigation (`router.push(...)`) recopiée dans 5 écrans | Un seul fichier : `src/navigation/routes.ts` |
| Logique du like recopiée dans 3 écrans | Un seul hook : `useRecommendationActions` |

### Arborescence

```
src/
├── app/                      Routes Expo Router (aucune logique)
│   ├── _layout.tsx           Polices, auth, Toast, pile principale
│   ├── (auth)/ (tabs)/ (community)/ recommendation/ …
│   └── index.tsx …           export { default } from "@/screens/…/…Screen"
├── screens/                  Un fichier = un écran (suffixe "Screen")
│   ├── auth/                 LoginScreen, RegisterScreen, ForgotPasswordScreen
│   ├── home/                 HomeScreen
│   ├── recommendation/       AddRecommendationScreen, MyRecommendationsScreen, RecommendationDetailScreen
│   ├── community/            CommunityScreen, MemberScreen
│   ├── profile/              ProfileScreen
│   ├── network/              NetworkCheckScreen
│   └── about/                AboutScreen
├── components/               Composants d'affichage, rangés par domaine
│   ├── common/               AppHeader, ScreenContainer, SectionHeader, ListRow, Avatar, Stat, Rating…
│   ├── auth/ home/ community/ recommendation/{details,form}/ network/ navigation/ notifications/ feedback/
├── hooks/                    État + temps réel (useCommunity, useRecommendationActions…)
├── services/                 Accès Firestore / réseau (une fonction = une opération)
├── navigation/routes.ts      openRecommendation, openMember, openCommunity…
├── utils/                    Fonctions pures testées (graphe, filtres, partage, identifiants…)
├── constants/                theme.ts (charte HELB), firestore.ts, MyGlobals.ts (logos)
└── types/models.ts
```

### Règles de nommage

| Type | Dossier | Nom | Exemple |
|---|---|---|---|
| Écran | `src/screens/<domaine>/` | `PascalCase` + **`Screen`** | `CommunityScreen.tsx` |
| Route | `src/app/` | nom d'URL (imposé par Expo Router) | `network-community.tsx` |
| Composant | `src/components/<domaine>/` | `PascalCase`, nom = rôle | `RestaurantRow.tsx` |
| Hook | `src/hooks/` | `use` + `PascalCase` | `useCommunity.ts` |
| Service | `src/services/` | `camelCase` + `Service` | `recommendationService.ts` |
| Fonction pure | `src/utils/` | `camelCase` | `graphLayout.ts` |

## 2. Séparation des responsabilités (exemple : Communauté)

Avant, `network-community.tsx` lisait 4 hooks, construisait le graphe, gérait la navigation et dessinait tout. Maintenant, chaque couche a un seul rôle :

```mermaid
flowchart LR
    subgraph Données
        S1[networkService] --> H1[useNetwork]
        S2[networkPresenceService] --> H2[useNetworkCommunity]
        S3[recommendationService] --> H3[useRecommendations]
        S4[networkNameService] --> H4[useNetworkName]
    end
    subgraph Logique
        H1 & H2 & H3 & H4 --> C[useCommunity]
        C --> G[buildNetworkGraph<br/>fonction pure]
        G --> L[layoutRadialGraph<br/>fonction pure]
    end
    subgraph Affichage
        C --> SC[CommunityScreen]
        SC --> V[NetworkGraphView]
        SC --> ST[CommunityStats]
        SC --> RL[RestaurantList]
        SC --> ML[MemberList]
    end
    SC -. navigation .-> R[navigation/routes]
```

| Couche | Fichier | Responsabilité unique |
|---|---|---|
| Données | `services/*`, `hooks/useNetwork…` | Lire Firestore et le réseau |
| Logique | `hooks/useCommunity.ts` | Rassembler les données, calculer le statut (`loading` / `offline` / `ready`) et le graphe |
| Logique pure | `utils/networkGraph.ts`, `utils/graphLayout.ts` | Calculs testés sans React ni Firebase |
| Affichage | `screens/community/CommunityScreen.tsx` | Choisir quoi afficher selon le statut |
| Composants | `components/community/*` | Dessiner une section |
| Navigation | `navigation/routes.ts` | Ouvrir un écran |

## 3. Charte graphique HELB

Source : logo officiel et site [helb-prigogine.be](https://www.helb-prigogine.be). Les couleurs ont été mesurées sur le logo (pixels) et lues dans la feuille de style du site.

| Rôle | Couleur | Origine |
|---|---|---|
| `primary` — boutons, titres, éléments actifs | `#12406B` bleu marine | Texte « helb » du logo |
| `accent` — étoiles, « In common », étapes | `#F29900` orange | Texte « Ilya Prigogine » du logo |
| `link` | `#1A80B6` | Couleur principale du site |
| `text` / `textMuted` | `#333333` / `#747474` | Textes du site |
| `surface` / `border` | `#F6F6F6` / `#E0DEDE` | Fonds et bordures du site |

| Police | Usage | Origine |
|---|---|---|
| **Montserrat** (400, 500, 600, 700) | Tout le texte | Police du corps de texte du site HELB |
| **PT Sans** Bold | Titres (header, sections, restaurants) | Police des titres du site HELB |

Les polices sont chargées au démarrage avec `useFonts` (`@expo-google-fonts/montserrat`, `@expo-google-fonts/pt-sans`). L'écran de démarrage reste affiché jusqu'à leur chargement (`SplashScreen.preventAutoHideAsync`).

Logo : `assets/images/helb-logo.jpg` (téléchargé depuis le site officiel). Il est affiché en bas des écrans de connexion et sur la page *About*. Le titre « **Food**Finder » reprend les deux couleurs du logo (bleu marine + orange).

## 4. « Shared » → « In common », et le vrai partage

**Ce que voulait dire « Shared »** : un restaurant recommandé par **au moins 2 personnes** du même Wi-Fi. Ce n'était pas un bouton de partage. Le mot prêtait à confusion, il est remplacé par **« In common »** (orange HELB), avec une phrase d'explication au-dessus de la liste.

**Partager pour de vrai** (nouveau) : feuille de partage native du téléphone (WhatsApp, Messages, Mail…), via l'API `Share` de React Native.

| Où | Bouton | Contenu partagé |
|---|---|---|
| Chaque reco du fil (accueil, membre, mes recos) | « Share » à droite des likes | Nom, note, avis, adresse, auteur + lien `foodfinder://recommendation/<id>` |
| Détail d'une reco | Icône dans le header | Idem |
| Communauté | Icône dans le header | Invitation à rejoindre la communauté de ce Wi-Fi |
| Accueil, quand on est seul sur le réseau | « Invite people » | Idem |

Le lien est créé par `expo-linking` avec le schéma `foodfinder://` (déclaré dans `app.json`). Si la personne a l'app, il ouvre directement la recommandation.

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant A as useRecommendationActions
    participant S as utils/share
    participant OS as Feuille de partage (iOS / Android)
    U->>A: appuie sur Share
    A->>S: shareRecommendation(reco)
    S->>S: buildRecommendationMessage + Linking.createURL
    S->>OS: Share.share({ message, title })
    OS-->>S: sharedAction / dismissedAction
    S-->>A: true si partagé
    A->>U: vibration de succès (ou toast d'erreur)
```

## 5. Nouvelles fonctionnalités

| Fonctionnalité | Détail |
|---|---|
| **Recherche** dans le fil | Nom du restaurant, avis et adresse ; insensible aux accents et à la casse (« creperie » trouve « Crêperie ») |
| **Tri** du fil | Newest / Top rated / Most liked |
| **Partage** | Voir §4 |
| **Invitation** | Partager la communauté du Wi-Fi |
| **Page About** | Logos FoodFinder + HELB, version, fonctionnement en 3 étapes, liens HELB / Expo / Firebase (accessible depuis Profil et l'écran de connexion) |

## 6. Bugs corrigés dans cette étape

| Bug | Correction |
|---|---|
| Écrans de connexion : grand vide en haut (marge d'encoche en plus du header natif) | Marge supprimée dans `AuthShell` |
| Initiales des avatars en police fine (style en ligne qui écrasait la police) | Style en ligne réduit à la taille |
| Page *About* vide (« about ») | Vraie page |
| `require('../../assets/…')` relatif cassé par le déplacement de `AuthShell` | Logos centralisés dans `constants/MyGlobals.ts` |

## 7. Dépendances ajoutées

| Paquet | Rôle | Doc |
|---|---|---|
| `@expo-google-fonts/montserrat` | Police Montserrat | https://docs.expo.dev/develop/user-interface/fonts/ |
| `@expo-google-fonts/pt-sans` | Police PT Sans | idem |
| `Share` (React Native, intégré) | Feuille de partage | https://reactnative.dev/docs/share |
| `expo-linking` (déjà présent) | Lien `foodfinder://` | https://docs.expo.dev/versions/v58.0.0/sdk/linking/ |

Pas de nouveau module natif : pas besoin de recompiler pour cette étape (les polices sont chargées en JavaScript).

## 8. Tests

| Fichier | Vérifie |
|---|---|
| `__test__/recommendationFilters.test.ts` | Recherche sans accents, recherche dans l'avis, 3 tris, liste d'origine non modifiée |
| `__test__/share.test.ts` | Message de partage complet ; lignes vides omises |
| Tests existants | Chemins mis à jour (`@/screens/...`, `@/components/<domaine>/...`) |

Résultat : **113 tests réussis**, TypeScript et lint sans erreur. Vérifié sur simulateur iPhone : accueil (recherche, tri, polices HELB), communauté (graphe, « In common »), feuille de partage native.

## 9. Limites

- Le lien `foodfinder://` n'ouvre l'app que si elle est installée ; sinon le texte reste lisible mais le lien est inactif (il faudrait un site web + liens universels).
- La recherche porte sur les recos déjà chargées du réseau (pas de recherche côté serveur).
- Les écrans de connexion n'ont pas été revérifiés visuellement (il aurait fallu se déconnecter et ressaisir un mot de passe).
- Les fiches 01 à 05 citent parfois les anciens chemins de fichiers ; le tableau §1 donne la correspondance.

## 10. Mise à jour : recherche en premier, arrondis, localisation, graphe

### Accueil
La **barre de recherche est le premier élément** de la page (action la plus fréquente). Elle a été séparée en deux composants : `SearchBar` (en haut) et `SortTabs` (juste au-dessus du fil).

### Arrondis
| Token | Valeur | Usage |
|---|---|---|
| `RADIUS.image` | **0** | Toutes les photos (fil, galerie, miniatures du formulaire) |
| `RADIUS.chip` | 6 | Étiquettes, onglets de tri |
| `RADIUS.input` / `RADIUS.button` | 10 | Champs, boutons, recherche |
| `RADIUS.card` | 12 | Bandeau réseau, blocs gris |

### « Use my current location » : correctif iOS + Android

| Problème | Plateforme | Correction |
|---|---|---|
| Services de localisation coupés : échec silencieux | iOS + Android | `hasServicesEnabledAsync()` ; sur Android, `enableNetworkProviderAsync()` propose de les activer |
| Permission refusée définitivement (`canAskAgain: false`) : impossible de redemander | iOS + Android | Alerte avec bouton **Open Settings** (`Linking.openSettings()`) |
| Aucune position en intérieur / émulateur : le bouton tourne sans fin | surtout Android | Délai max de 10 s, puis dernière position connue (`getLastKnownPositionAsync`, moins de 5 min) |
| Adresse vide après géocodage | Android | Utilisation de `formattedAddress` (champ propre à Android) |
| Géocodage impossible (hors ligne) : rien ne s'affiche | iOS + Android | Coordonnées affichées (`50.84123, 4.35678`) à la place de l'adresse |
| Message de permission iOS générique | iOS | `locationWhenInUsePermission` dans `app.json` (appliqué à la prochaine génération du projet natif) |

```mermaid
flowchart TD
    A[Use my current location] --> P{Permission ?}
    P -- refusée, redemandable --> E1[Toast : autoriser la localisation]
    P -- bloquée --> S[Alerte + Open Settings]
    P -- accordée --> L{Localisation activée ?}
    L -- non, Android --> N[Demande d'activation] --> L2{acceptée ?}
    L2 -- non --> S
    L -- non, iOS --> S
    L -- oui --> G[Position actuelle, max 10 s]
    L2 -- oui --> G
    G -- délai dépassé --> K[Dernière position connue]
    K -- aucune --> E2[Toast : taper l'adresse]
    G --> R[Géocodage inverse]
    K --> R
    R --> F[Adresse ou formattedAddress ou coordonnées]
```

Vérifié sur simulateur iPhone (position simulée à Bruxelles) : l'adresse « Grand-Place, 1000 Brussels » est remplie. Android : couvert par les tests unitaires, **pas testé sur appareil**.

### Graphe plus clair, couleurs HELB uniquement
- Couleurs : **bleu marine** (réseau, membres), **orange** (restaurants en commun), **gris** (liens, restaurants). Le vert a été retiré.
- Suppression des lignes centre → membre, qui encombraient le dessin.
- Nom du membre affiché sous son cercle (en ligne = cercle plein, sinon contour).
- **Placement intelligent** (`spreadAngles`) : chaque restaurant est placé à l'angle moyen des membres qui l'ont recommandé, avec un écart minimal entre voisins. Les liens sont courts et ne traversent plus le centre.
- Le symbole des lignes « Restaurants » est le même que dans le graphe.

### Autres corrections
| Bug | Correction |
|---|---|
| `AuthShell` (logo HELB) n'était utilisé par **aucun** écran : Login et Register avaient leur propre mise en page copiée | Login et Register utilisent maintenant `AuthShell` (logo FoodFinder, titre, formulaire, logo HELB en bas) |
| Bouton « Continue with Google » qui affichait « not configured yet » | Retiré (fonction non disponible) |

### Tests ajoutés
| Fichier | Vérifie |
|---|---|
| `__test__/locationService.test.ts` | Permission bloquée, localisation coupée (iOS), activation Android, repli sur la dernière position, aucune position, `formattedAddress` Android, coordonnées en secours |
| `__test__/useAddRecommendation.test.ts` | Échec renvoyé avec sa raison, erreur inattendue |
| `__test__/graphLayout.test.ts` | `spreadAngles` : restaurant seul derrière son membre, voisins écartés et centrés, répartition régulière si trop nombreux |

Résultat : **125 tests réussis**, TypeScript et lint sans erreur.
