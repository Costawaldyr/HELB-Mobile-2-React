# Étape 9 — Données de démonstration (50 utilisateurs fictifs)

## 1. Pourquoi

Pour montrer l'app « en vrai » (fil rempli, likes, commentaires, graphe de la communauté, restaurants en commun, nombre d'avis), il faut beaucoup plus d'utilisateurs que les 2 ou 3 comptes de test. Un script remplit Firebase avec une communauté fictive sur **le réseau Wi-Fi de l'ordinateur qui lance le script**.

## 2. Ce qui est créé

| Élément | Quantité | Détail |
|---|---|---|
| Comptes | 50 | Prénom + initiale (« Amina B. »), e-mail `demo.…@foodfinder.test` (domaine réservé, aucune vraie boîte mail) |
| Restaurants | 16 | **Noms inventés**, rues réelles de Bruxelles avec numéros fictifs ; 7 « populaires » plus souvent recommandés pour créer des restaurants **In common** |
| Recommandations | 1 à 2 par compte | Note 3 à 5, avis selon le type de cuisine, 1 à 3 photos, date répartie sur 12 jours |
| Likes | 3 à 14 par compte | Uniquement sur les posts des autres |
| Commentaires | 0 à 3 par compte | Arrivent 1 h à 2 jours après le post |
| Membres du réseau | 50 | `networkMembers` : ils apparaissent dans la communauté et le graphe |

Photos : [Unsplash](https://unsplash.com/license) (gratuites et libres d'utilisation), chargées depuis leur CDN.

> Les noms de restaurants sont volontairement inventés : publier de faux avis sur de vrais commerces serait trompeur.

## 3. Comment ça marche

```mermaid
flowchart TD
    E[.env de l'app] --> F[firebaseClient.mjs]
    IP[api.ipify.org] --> N["networkId = public-sha256(IP)<br/>(même calcul que l'app)"]
    subgraph Phase 1 [Phase 1 — pour chaque compte]
        A[Créer / connecter le compte] --> M[networkMembers]
        M --> P[1-2 recos en transaction<br/>+ compteurs du restaurant]
    end
    subgraph Phase 2 [Phase 2 — pour chaque compte]
        L[Likes en transaction] --> C[Commentaires + commentCount]
    end
    F --> A
    N --> P
    P --> L
    P & L & C --> J[.demo-accounts.json<br/>ignoré par git]
```

- Le script utilise le **SDK Firebase de l'app** et **respecte les règles de sécurité** : chaque compte fictif se connecte et n'écrit que ce que l'app lui permettrait (sa reco, son like, son commentaire).
- Le hasard est **reproductible** (graine fixe) : relancer après suppression recrée les mêmes données.
- `restaurantId` utilise le même algorithme que `src/utils/restaurantId.ts`, donc les avis sont bien regroupés.

## 4. Commandes

```bash
npm run seed:demo     # crée les données (refuse si elles existent déjà)
npm run seed:clean    # supprime les recos, les membres du réseau et les 50 comptes
```

| Fichier | Rôle |
|---|---|
| `scripts/seed/demoData.mjs` | Utilisateurs, restaurants, avis et commentaires fictifs |
| `scripts/seed/seedDemoData.mjs` | Création |
| `scripts/seed/cleanDemoData.mjs` | Suppression |
| `scripts/seed/firebaseClient.mjs` | Connexion Firebase commune |
| `scripts/seed/.demo-accounts.json` | Comptes créés, identifiants des recos et mot de passe des comptes fictifs (**ignoré par git**) |

## 5. Limites

- Les données apparaissent seulement pour les téléphones sur **le même Wi-Fi** que l'ordinateur au moment du script (même IP publique).
- `seed:clean` ne peut pas tout effacer : les règles interdisent de supprimer un commentaire ou une fiche restaurant. Les commentaires restent dans des sous-collections orphelines (invisibles), et les fiches restaurants restent avec 0 avis.
- Aucune notification n'est créée pour les données de démo.
