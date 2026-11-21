# Documentation technique — FoodFinder

Une fiche par étape d'implémentation. Chaque fiche contient : le problème, la solution, les diagrammes, les dépendances utilisées, les fichiers modifiés, les tests et les limites.

| # | Étape | Fiche | État |
|---|---|---|---|
| 1 | POC Wi-Fi : identifier le réseau sur iOS et Android | [01-poc-wifi.md](01-poc-wifi.md) | ✅ Simulateur iPhone validé, test Android réel à faire |
| 2 | Modèle Firestore + nombre d'avis par restaurant | [02-modele-firestore.md](02-modele-firestore.md) | ✅ Code, règles déployées, 96 tests |
| 3 | Vue du réseau d'utilisateurs + barre d'onglets compacte | [03-vue-reseau.md](03-vue-reseau.md) | ✅ Simulateur iPhone validé, 101 tests |
| 4 | Refonte UI/UX sobre (tokens, arrondis faibles, images sans arrondi) | [04-ui-ux.md](04-ui-ux.md) | ✅ Simulateur iPhone validé |
| 5 | Design moderne, header commun, graphe SVG, retour utilisateur, 9 bugs corrigés | [05-design-moderne.md](05-design-moderne.md) | ✅ Simulateur iPhone validé, 107 tests |
| 6 | Architecture (screens/, composants par domaine, couches), charte HELB, partage, recherche et tri, page About | [06-architecture-helb.md](06-architecture-helb.md) | ✅ Simulateur iPhone validé, 113 tests |
| 7 | Notifications de publication (réseau + restaurant aimé), commentaires depuis l'accueil | [07-notifications-commentaires.md](07-notifications-commentaires.md) | ✅ Simulateur iPhone validé, 131 tests |
| 8 | Commentaires sous le post, notifications push avec son, graphe aux couleurs du logo HELB | [08-commentaires-push-graphe.md](08-commentaires-push-graphe.md) | ✅ 136 tests ; push Android à activer (EAS) |
| 9 | Données de démo : 50 utilisateurs fictifs, posts, likes, commentaires | [09-donnees-demo.md](09-donnees-demo.md) | ✅ `npm run seed:demo` / `seed:clean` |
| 10 | Nettoyage (dépendances inutiles, README) | à venir | ⏳ |

## Architecture générale

```mermaid
flowchart LR
    subgraph App["App React Native (Expo SDK 58)"]
        A["src/app<br/>routes (Expo Router)"] --> R["src/screens<br/>écrans *Screen.tsx"]
        R --> H["src/hooks<br/>état + temps réel"]
        H --> S["src/services<br/>accès Firestore / réseau"]
        R --> C["src/components<br/>UI réutilisable"]
        S --> U["src/utils<br/>fonctions pures testées"]
    end
    S --> FS[(Cloud Firestore)]
    S --> AU[Firebase Auth]
    S --> IP[api.ipify.org]
```

| Dossier | Contenu | Règle |
|---|---|---|
| `src/app/` | Routes Expo Router (2 lignes chacune) | Aucune logique : `export { default } from "@/screens/..."` |
| `src/screens/` | Écrans `*Screen.tsx`, rangés par domaine | Pas de logique Firestore directe : passer par les hooks |
| `src/hooks/` | `useNetwork`, `useNetworkName`, `useRestaurantStats`… | Gèrent l'état et les abonnements temps réel |
| `src/services/` | Lecture/écriture Firestore, détection réseau | Une fonction = une opération |
| `src/utils/` | Fonctions pures (`toRestaurantId`, `normalizeSsid`…) | Couvertes par des tests unitaires |
| `src/components/` | Composants d'affichage | Pas d'accès direct à Firestore (sauf via un hook) |

## Stack technique

| Technologie | Version | Rôle |
|---|---|---|
| Expo | SDK 58 | Framework React Native, modules natifs |
| React Native | 0.88 | UI mobile multiplateforme |
| Expo Router | ~58.0 | Navigation par fichiers |
| TypeScript | ~6.0 | Typage |
| Firebase (SDK web) | 12 | Auth + Cloud Firestore |
| Zustand | 5 | État de connexion |
| Jest + jest-expo | 30 / 58 | Tests unitaires |

## Sources utilisées

| Source | Lien |
|---|---|
| Expo (SDK 58) | https://expo.dev/ · https://docs.expo.dev/versions/v58.0.0/ |
| React Navigation | https://reactnavigation.org/ |
| React Native — Navigation | https://reactnative.dev/docs/navigation |
| Firebase Firestore | https://firebase.google.com/docs/firestore |
| Stack Overflow | Liens précis dans chaque fiche et en commentaire dans le code concerné |

## Commandes utiles

```bash
npm install                     # installer les dépendances
cp .env.example .env            # puis remplir les clés Firebase
npx expo run:ios                # build natif + lancement iOS
npx expo run:android            # build natif + lancement Android
npx expo start --dev-client     # serveur Metro seul
npm test                        # tests unitaires
npx tsc --noEmit                # vérification des types
npx expo lint                   # lint
npx firebase-tools deploy --only firestore:rules --project food-finder-b35dc
```
