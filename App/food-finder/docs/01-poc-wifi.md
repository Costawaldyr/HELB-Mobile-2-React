# Étape 1 — POC Wi-Fi : détecter qui est sur le même réseau

> Demande du prof : *« D'abord valider le POC Wi-Fi »* et *« trouver un moyen d'intégrer les iOS au contexte (découverte réseau) »* avec 20 utilisateurs Android et 20 utilisateurs iOS.

## 1. Le problème

FoodFinder montre les recommandations laissées par les personnes **connectées au même Wi-Fi**. Il faut donc qu'un iPhone et un Android sur le même réseau obtiennent **le même identifiant de réseau**.

L'idée la plus simple serait d'utiliser le nom du Wi-Fi (SSID), mais :

| Plateforme | Lire le SSID | Condition |
|---|---|---|
| Android | ✅ Possible | Permission de localisation (`ACCESS_FINE_LOCATION`) accordée |
| iOS | ❌ Bloqué en pratique | Entitlement *Access WiFi Information* → compte Apple Developer payant (99 €/an) + localisation |

Avec le SSID seul, les 20 utilisateurs iOS seraient exclus. Ce n'est pas acceptable.

## 2. La solution choisie

L'identifiant du réseau = **hash SHA-256 de l'adresse IP publique**.

Tous les téléphones derrière la même box / le même routeur sortent sur Internet avec la **même IP publique**. Cette information est accessible sur iOS comme sur Android, sans permission ni compte payant.

| Critère | SSID | IP publique (choix) |
|---|---|---|
| Fonctionne sur iOS sans compte payant | ❌ | ✅ |
| Fonctionne sur Android | ✅ (avec localisation) | ✅ (sans permission) |
| Lisible par un humain | ✅ | ❌ (d'où le partage du nom, voir §3) |
| Respect de la vie privée | — | L'IP n'est jamais stockée, seulement son hash |

Le nom lisible (SSID) devient un **bonus** : un utilisateur Android le lit et le **partage** dans Firestore. Les iPhone du même réseau le récupèrent. Les deux plateformes contribuent donc au même « contexte réseau ».

## 3. Fonctionnement

### Diagramme de séquence

```mermaid
sequenceDiagram
    participant A as Téléphone Android
    participant I as iPhone
    participant IP as api.ipify.org
    participant FS as Firestore

    A->>IP: Quelle est mon IP publique ?
    IP-->>A: 81.x.x.x
    A->>A: SHA-256 → networkId "public-64b3…"
    A->>A: Lecture du SSID (NetInfo, si localisation OK)
    A->>FS: networks/{networkId} = { name: "HELB-Campus" }
    A->>FS: networkPresence/{networkId_userId} (platform: android)

    I->>IP: Quelle est mon IP publique ?
    IP-->>I: 81.x.x.x (la même)
    I->>I: SHA-256 → même networkId
    I->>FS: networkPresence/{networkId_userId} (platform: ios)
    FS-->>I: nom partagé "HELB-Campus" + membres + recos du réseau
```

### Flux de détection (toutes les 5 s et à chaque changement de réseau)

```mermaid
flowchart TD
    A[useNetwork] --> B{Connecté au Wi-Fi ?}
    B -- Non --> X[Pas de networkId<br/>« Connect to Wi-Fi »]
    B -- Oui --> C[IP publique via ipify<br/>cache 60 s]
    C --> D[SHA-256 → networkId]
    D --> E{Android + localisation ?}
    E -- Oui --> F[Lire SSID avec NetInfo]
    F --> G[Partager le nom dans networks/id]
    E -- Non --> H[Lire le nom partagé par un autre membre]
    G --> Z[Afficher recos, membres, nom]
    H --> Z
```

## 4. Technologies et dépendances

| Dépendance | Version | Rôle dans cette étape | Doc |
|---|---|---|---|
| `expo` | ~58.0.19 | SDK Expo | https://docs.expo.dev/versions/v58.0.0/ |
| `expo-network` | ~58.0.4 | Type de connexion (Wi-Fi ou non), IP locale, écoute des changements | https://docs.expo.dev/versions/v58.0.0/sdk/network/ |
| `expo-crypto` | ~58.0.7 | `digestStringAsync(SHA256)` pour hasher l'IP publique | https://docs.expo.dev/versions/v58.0.0/sdk/crypto/ |
| `expo-location` | ~58.0.19 | Permission de localisation (nécessaire pour lire le SSID sur Android) | https://docs.expo.dev/versions/v58.0.0/sdk/location/ |
| `@react-native-community/netinfo` | 12.0.1 | Lecture du SSID sur Android (`details.ssid`) | https://github.com/react-native-netinfo/react-native-netinfo |
| `firebase` (SDK web) | ^12.19.0 | Firestore : `networks`, `networkPresence` | https://firebase.google.com/docs/firestore |
| `expo-router` | ~58.0.26 | Écran `/network-check` | https://docs.expo.dev/router/introduction/ |
| Service externe : ipify | — | Renvoie l'IP publique (`https://api.ipify.org?format=json`) | https://www.ipify.org |

> ⚠️ `expo-crypto` et `netinfo` contiennent du code natif : après leur installation il faut **recompiler** l'app (`npx expo run:ios` / `npx expo run:android`). Sinon : `Cannot find native module 'ExpoCrypto'`.

## 5. Fichiers concernés

| Fichier | Rôle |
|---|---|
| `src/services/networkService.ts` | Détection : IP publique → hash, lecture SSID (Android), permission |
| `src/hooks/useNetwork.ts` | Relance la détection toutes les 5 s et à chaque changement de réseau |
| `src/services/networkNameService.ts` | Lire / écrire le nom partagé dans `networks/{id}` |
| `src/hooks/useNetworkName.ts` | Choisit le nom à afficher : SSID local → nom partagé → aucun |
| `src/services/networkPresenceService.ts` | Présence des membres (avec `platform: ios / android`) |
| `src/hooks/useNetworkCommunity.ts` | Battement de cœur toutes les 30 s, membres actifs < 90 s |
| `src/utils/platformLabel.ts` | Libellé et comptage iPhone / Android |
| `src/app/network-check.tsx` | Écran de test du POC (Profil → *Check Wi-Fi detection*) |
| `firestore.rules` | Règles de sécurité de `networks` et `networkPresence` |

## 6. Données Firestore utilisées

```mermaid
erDiagram
    NETWORKS ||--o{ NETWORK_PRESENCE : "a des membres actifs"
    NETWORKS ||--o{ RECOMMENDATIONS : "contient"
    NETWORKS {
        string id "public-<sha256 de l'IP>"
        string name "SSID partagé par un Android"
        string sharedBy "uid de l'utilisateur"
        timestamp updatedAt
    }
    NETWORK_PRESENCE {
        string id "networkId_userId"
        string networkId
        string userId
        string name
        string photoUrl
        string platform "ios | android"
        timestamp lastSeen
    }
```

## 7. Comment tester (protocole du POC)

| # | Action | Résultat attendu |
|---|---|---|
| 1 | iPhone et Android sur le **même Wi-Fi**, ouvrir Profil → *Check Wi-Fi detection* | Même **Network ID** sur les deux |
| 2 | Sur Android, appuyer sur *Allow reading the Wi-Fi name* | Le vrai nom du Wi-Fi s'affiche |
| 3 | Regarder l'iPhone | *Displayed name* = ce nom + « (shared by another member) » |
| 4 | Ligne *iPhone / Android* | `1 / 1` |
| 5 | Passer un téléphone en 4G | « On Wi-Fi : No », il ne voit plus les recos du réseau |

Résultat vérifié le 19/11/2026 sur simulateur iPhone (iOS 26.3) : Network ID `64b3a57db389`, 1 membre iPhone, 4 recommandations. Test Android réel : **à faire**.

## 8. Limites connues

- **Plusieurs réseaux derrière une même IP** (eduroam, opérateurs en CGNAT) : ils sont vus comme un seul réseau.
- **Un même réseau avec plusieurs IP publiques** (gros campus avec répartition de charge) : il peut être coupé en deux.
- **L'IP publique d'une box peut changer** (souvent la nuit) : les anciennes recos ne sont plus liées au nouvel identifiant.
- **Dépendance à ipify** : sans accès à ce service, le réseau n'est pas identifié.
- **Nom partagé non vérifiable** : Firestore ne peut pas prouver qu'un utilisateur est vraiment sur ce réseau, donc n'importe quel utilisateur connecté pourrait renommer un réseau.

## 9. Références

- Expo Network, Crypto, Location (SDK 58) : liens dans le tableau §4.
- Apple — *Access WiFi Information Entitlement* : https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.networking.wifi-info
- Code écrit avec l'aide d'un assistant IA (Claude), relu et testé par l'étudiant (consigne du cours).
