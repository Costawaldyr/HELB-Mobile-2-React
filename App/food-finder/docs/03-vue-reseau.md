# Étape 3 — Vue du réseau d'utilisateurs + barre d'onglets compacte

> Demande du prof : *« l'appli n'est pas encore très multi-user, avec par exemple […] la visualisation du réseau d'utilisateurs, il faudra améliorer ça »*.

## 1. Le problème

L'ancien écran Communauté affichait seulement la liste des personnes **connectées en ce moment**. On ne voyait pas :
- qui a recommandé quoi sur ce réseau ;
- quels restaurants relient plusieurs personnes ;
- les membres qui ont posté des recos mais ne sont pas en ligne en ce moment.

## 2. La solution

L'écran **Community** affiche maintenant un graphe à trois niveaux :

```mermaid
flowchart TD
    N(("Réseau Wi-Fi<br/>(nœud central)"))
    N --> M1["Alice<br/>● active · iPhone"]
    N --> M2["Bob<br/>● active · Android"]
    N --> M3["Chloé<br/>absente · 2 recos"]
    M1 --> R1["Pizzeria Roma<br/>🔗 Shared"]
    M2 --> R1
    M2 --> R2["Barracuda"]
    M3 --> R3["Domino's Pizza"]
    M3 --> R1
```

| Niveau | Contenu | Source des données |
|---|---|---|
| Réseau | Nom du Wi-Fi + 4 chiffres : membres, actifs, restaurants, partagés | `useNetworkName`, calcul du graphe |
| Restaurants | Nom, nombre de personnes, note moyenne **sur ce réseau**, avatars superposés, badge **Shared** si au moins 2 personnes | `recommendations` du réseau |
| Membres | Avatar avec point vert si actif, plateforme, nombre de recos | `networkPresence` + auteurs des recos |

Un restaurant **Shared** (recommandé par au moins 2 personnes différentes) est un vrai lien social du réseau : il est affiché en premier, avec une bordure violette.

## 3. Fonctionnement

```mermaid
sequenceDiagram
    participant E as Écran Community
    participant H1 as useRecommendations
    participant H2 as useNetworkCommunity
    participant G as buildNetworkGraph (fonction pure)

    E->>H1: recos du réseau (temps réel)
    E->>H2: membres actifs < 90 s (temps réel)
    H1-->>E: recommendations[]
    H2-->>E: members[]
    E->>G: useMemo(buildNetworkGraph(recos, members))
    G-->>E: { members, restaurants, activeCount, sharedRestaurantCount }
    E->>E: Affiche résumé → restaurants → membres
```

`buildNetworkGraph` ne lit pas Firestore : il ne fait que croiser des données déjà chargées. Il est donc rapide, entièrement testable, et recalculé seulement quand les recos ou les membres changent (`useMemo`).

### Algorithme

1. Chaque membre actif devient un nœud membre (`isActive: true`).
2. Pour chaque reco : l'auteur est ajouté s'il n'existe pas encore (`isActive: false`), son compteur de recos augmente, et la reco est rangée dans le groupe de son `restaurantId` (une `Map`).
3. Pour chaque groupe : les auteurs **uniques** (`new Set`) deviennent `recommendedBy`, la moyenne est calculée et la reco la plus récente est retenue pour la navigation.
4. Tri : restaurants les plus partagés d'abord ; membres actifs d'abord, puis par nombre de recos.

## 4. Navigation

L'app utilise **Expo Router**, construit sur **React Navigation** (pile native : `UINavigationController` sur iOS, `Fragment` sur Android). C'est la solution recommandée par la documentation React Native ; aucune autre bibliothèque de navigation n'a été ajoutée.

| Action | Navigation | Méthode |
|---|---|---|
| Carte « People on this network » de l'accueil | → `/network-community` | `router.push` |
| Appui sur un restaurant | → `/recommendation/[id]` (reco la plus récente) | `router.push({ pathname, params })` |
| Appui sur un membre | → `/member/[id]` | `router.push({ pathname, params })` |
| Bouton « ‹ Home / Back » | écran précédent | `router.back()` dans `BackButton` |

```mermaid
flowchart LR
    T["(tabs) Home"] -->|push| C["/network-community"]
    C -->|push| M["/member/[id]"]
    C -->|push| R["/recommendation/[id]"]
    M -->|push| R
    C -.->|back| T
    M -.->|back| C
```

`BackButton` (`src/components/Buttons/BackButton.tsx`) est un composant réutilisé sur trois écrans (Community, Member, Wi-Fi check), ce qui évite de dupliquer le code.

## 5. Barre d'onglets façon Instagram

| Avant | Après |
|---|---|
| Barre flottante arrondie, 140 px réservés en bas | Barre fine collée en bas, séparée par une ligne de 1 px |
| Icône + texte, pastille violette animée | Icônes seules : **pleine** si actif, **contour** sinon |
| Icône « personne » pour le profil | **Avatar de l'utilisateur**, entouré quand l'onglet est actif |
| `react-native-reanimated` pour l'animation | Plus d'animation : composant plus simple |

Le nom de chaque onglet reste lu par VoiceOver / TalkBack (`accessibilityLabel`), même s'il n'est plus affiché.

## 6. Technologies et dépendances

| Dépendance | Version | Utilisation | Doc |
|---|---|---|---|
| `expo-router` | ~58.0.26 | `router.push`, `router.back`, routes dynamiques `[id]`, onglets `Tabs` | https://docs.expo.dev/router/navigating-pages/ |
| React Navigation (via Expo Router) | 7 | Pile native, `BottomTabBarProps` pour la barre personnalisée | https://reactnavigation.org/docs/bottom-tab-navigator |
| `@expo/vector-icons` (Ionicons) | ^15.0.2 | Icônes pleines / contour des onglets | https://icons.expo.fyi |
| `firebase` | ^12.19.0 | Données temps réel (déjà en place) | https://firebase.google.com/docs/firestore |
| React `useMemo` | 19 | Ne recalculer le graphe que si les données changent | https://react.dev/reference/react/useMemo |

Aucune nouvelle dépendance, et pas de module natif : **pas besoin de recompiler** l'app.

## 7. Fichiers

| Fichier | Nouveau ? | Rôle |
|---|---|---|
| `src/utils/networkGraph.ts` | ✅ | `buildNetworkGraph`, `isSharedRestaurant` |
| `src/components/NetworkGraph/NetworkGraphSummary.tsx` | ✅ | Nœud réseau + 4 chiffres |
| `src/components/NetworkGraph/RestaurantNode.tsx` | ✅ | Restaurant + avatars superposés + badge Shared |
| `src/components/Buttons/BackButton.tsx` | ✅ | Retour réutilisable |
| `src/components/TabBar/TabBarButton.tsx` | ✅ (remplace `TabBarBotton.tsx`) | Un onglet : icône ou avatar |
| `src/components/TabBar/TabBar.tsx` | modifié | Barre compacte |
| `src/utils/icons.tsx` | modifié | `TAB_ICONS` : icône pleine / contour |
| `src/components/NetworkMemberRow.tsx` | modifié | Point vert actif, plateforme, nombre de recos |
| `src/app/(community)/network-community.tsx` | réécrit | Écran graphe (en anglais, comme le reste de l'app) |
| `src/app/(community)/member/[id].tsx`, `src/app/network-check.tsx` | modifiés | `BackButton` |
| `src/constants/theme.ts` | modifié | `tabBarClearance` : 140 → 24 |

## 8. Tests

| Fichier | Ce qui est vérifié |
|---|---|
| `__test__/networkGraph.test.ts` | Liens restaurant ↔ membres, moyenne, restaurant partagé, membre compté une seule fois, fusion actifs/auteurs, tri, reco la plus récente |

Résultat : **101 tests réussis**, TypeScript et lint sans erreur. Vérifié sur simulateur iPhone le 20/11/2026 : 2 membres (1 actif sur iPhone), 4 restaurants, navigation retour OK, barre d'onglets compacte.

## 9. Limites

- **Pas de vrai dessin de graphe** (lignes entre nœuds) : il faudrait `react-native-svg`, donc un module natif et une recompilation. Le choix d'une liste « restaurant + avatars » reste lisible sur petit écran.
- **Membres absents** : on ne connaît leur plateforme que lorsqu'ils sont connectés.
- **Moyenne « here »** : calculée sur les recos de ce réseau uniquement ; la moyenne globale du restaurant est dans le badge des cartes (étape 2).
- **Réseau très actif** : toutes les recos du réseau sont chargées ; au-delà de quelques centaines, il faudrait paginer.

## 10. Références

| Source | Utilisation dans le code |
|---|---|
| Stack Overflow — *Most efficient method to groupby on an array of objects* : https://stackoverflow.com/questions/14446511/most-efficient-method-to-groupby-on-an-array-of-objects | Regroupement des recos par restaurant avec une `Map` (`networkGraph.ts`) |
| Stack Overflow — *Get all unique values in a JavaScript array (remove duplicates)* : https://stackoverflow.com/questions/1960473/get-all-unique-values-in-a-javascript-array-remove-duplicates | `[...new Set()]` pour compter chaque membre une seule fois (`networkGraph.ts`) |
| Expo Router — Navigating between pages : https://docs.expo.dev/router/navigating-pages/ | `router.push({ pathname, params })` |
| React Native — Navigating Between Screens : https://reactnative.dev/docs/navigation | Choix de React Navigation (via Expo Router) |
| React Navigation : https://reactnavigation.org/ | Barre d'onglets personnalisée (`tabBar`) |
| Expo : https://expo.dev/ | SDK 58 |

Code écrit avec l'aide d'un assistant IA (Claude), relu et testé par l'étudiant (consigne du cours).
