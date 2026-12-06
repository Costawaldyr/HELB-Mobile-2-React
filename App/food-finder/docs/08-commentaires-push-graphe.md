# Étape 8 — Commentaires sous le post, notifications push avec son, graphe coloré

## 1. Commentaires dans le fil (comme Instagram)

| Avant (étape 7) | Après |
|---|---|
| L'icône 💬 ouvrait une feuille par-dessus l'écran | L'icône 💬 ouvre un **champ directement sous le post**, prêt à écrire (clavier ouvert) |
| Aucun commentaire visible dans le fil | Les **2 derniers commentaires** s'affichent sous chaque post (« **Alice**  So good! ») |
| « View all » ouvrait la feuille | « **View all N comments** » ouvre l'**écran de détail** (tous les commentaires et les réponses) |

```mermaid
flowchart TD
    I[RecommendationFeedItem] --> P[CommentPreview<br/>2 derniers commentaires]
    I --> V[« View all N comments »] --> D[Écran détail]
    I --> C[💬] --> T[InlineCommentInput<br/>avatar · champ · Post]
    T --> A[useRecommendationActions.comment] --> S[createRecommendationComment]
    P --> H[useCommentPreview] --> Q[subscribeToLatestComments<br/>orderBy createdAt desc · limit]
```

| Fichier | Rôle |
|---|---|
| `components/recommendation/CommentPreview.tsx` | Aperçu « nom + message » |
| `components/recommendation/InlineCommentInput.tsx` | Champ sous le post (avatar, texte, bouton Post) |
| `hooks/useCommentPreview.ts` | Les 2 derniers commentaires en temps réel (pas d'abonnement si la reco n'a aucun commentaire) |
| `services/recommendationService.ts` | `subscribeToLatestComments` ; `toComment` factorisé (plus de copie) |
| `hooks/useRecommendationActions.ts` | Nouvelle action `comment` (toast d'erreur, vibration de succès) |

La feuille de l'étape 7 (`CommentsSheet`) a été supprimée.

## 2. Notifications push (app fermée, avec son)

### Fonctionnement

```mermaid
sequenceDiagram
    participant B as Téléphone de Bob (auteur)
    participant FS as Firestore
    participant EX as Service push Expo (gratuit)
    participant G as FCM (Android) / APNs (iOS)
    participant A as Téléphone d'Alice (app fermée)

    Note over A: Au démarrage : permission + canal Android "default" (son)<br/>→ jeton enregistré dans pushTokens/{uid}
    B->>FS: publie / like / commente
    B->>FS: notifications/{id} (cloche dans l'app)
    B->>FS: lit pushTokens/{Alice}
    B->>EX: POST exp.host/--/api/v2/push/send<br/>{ to, title, body, sound: "default", data }
    EX->>G: transmet
    G-->>A: 🔔 notification + son, même app fermée
    A->>A: toucher → ouvre la recommandation
```

| Événement | Push envoyé à |
|---|---|
| Nouvelle reco sur le réseau | Membres du réseau (`network_post`) |
| Nouvelle reco d'un restaurant aimé | Ceux qui l'ont aimé ailleurs (`restaurant_post`) |
| Like | Auteur de la reco |
| Commentaire / réponse | Auteur de la reco / du commentaire |

| Élément | Détail |
|---|---|
| Son | `sound: "default"` + canal Android `default` en importance **HIGH** (bannière + son + vibration) |
| App ouverte | `setNotificationHandler` : bannière et son aussi |
| Toucher la notification | `useLastNotificationResponse` → ouvre `/recommendation/[id]`, même si l'app était fermée |
| Couleur de l'icône Android | Bleu marine HELB `#12406B` (plugin `expo-notifications` dans `app.json`) |

### ⚠️ Ce qu'il faut faire pour que les push partent

Le code est prêt, mais un jeton push Expo exige un **identifiant de projet EAS**, et l'envoi exige les clés FCM/APNs. Ces étapes demandent **ton** compte Expo :

```bash
npx eas-cli@latest login
npx eas-cli@latest init                # ajoute extra.eas.projectId dans app.json
npx eas-cli@latest credentials -p android  # clé FCM V1 du projet Firebase Android
npx eas-cli@latest credentials -p ios      # clé APNs du bundle iOS
npx firebase-tools deploy --only firestore:rules
```

| Plateforme | Possible ? |
|---|---|
| **Android** | ✅ Oui, gratuit : projet EAS + clé de compte de service Firebase (FCM V1) |
| **iOS** | ❌ Pas sans **compte Apple Developer payant** (APNs). Sans lui, l'iPhone garde les notifications **dans l'app** (cloche, badge, toast) |
| Simulateur | Les jetons push n'existent pas : `registerForPushNotifications` renvoie `simulator` sans erreur |

Pour un projet EAS déjà lié, `EXPO_PUBLIC_EAS_PROJECT_ID` peut aussi fournir son UUID. Après la configuration des clés, installe une build native signée sur chaque téléphone, connecte le même compte et autorise les notifications. Ferme l'app normalement sur les deux téléphones puis, depuis un autre compte, ajoute un commentaire à une recommandation du compte destinataire. Vérifie les bannières système et ouvre la recommandation en touchant la notification. Les réglages de notifications du téléphone et le mode Concentration peuvent modifier l'affichage.

Tant que `projectId` manque, `registerForPushNotifications` renvoie `no-project`.

### Sécurité

| Règle `pushTokens/{uid}` | Effet |
|---|---|
| Écriture seulement par le propriétaire (`uid == auth.uid`), champs `token`, `platform`, `tokensByPlatform`, `updatedAt` | Personne ne peut remplacer le jeton d'un autre |
| Lecture par tout utilisateur connecté | Nécessaire pour qu'un téléphone envoie le push à un autre (pas de serveur) |

**Limite assumée** : un utilisateur connecté peut lire le jeton des autres et leur envoyer un push. La bonne solution est d'envoyer depuis une Cloud Function (serveur), mais elle demande le plan Firebase payant (Blaze).

## 3. Graphe coloré, aux couleurs du logo HELB

**Idée** : comme un plan de métro, **chaque membre a sa couleur**, et ses liens et ses restaurants la reprennent. On voit d'un coup d'œil qui a recommandé quoi. Les couleurs sont celles des **arcs du logo HELB**, mesurées sur les pixels du logo :

| Couleur | Hex | Usage |
|---|---|---|
| Bleu | `#1991CE` | Membre 1, 5, … |
| Vert | `#50A422` | Membre 2, 6, … |
| Rouge | `#DC163D` | Membre 3, 7, … |
| Violet | `#9A158F` | Membre 4, 8, … |
| Orange (texte du logo) | `#F29900` | Restaurant **en commun** (≥ 2 personnes) |
| Bleu marine | `#12406B` | Centre « Wi-Fi » |

- Fond en **zones teintées** (bleu HELB très clair) : zone des membres au centre, zone des restaurants autour, comme les quartiers d'une carte.
- Membre en ligne = cercle plein ; hors ligne = contour de sa couleur. Son nom est écrit dans sa couleur.
- Les listes sous le graphe reprennent les mêmes couleurs : cercle autour de l'avatar du membre, carré coloré devant chaque restaurant (`memberColors`).
- Légende : 4 pastilles « One colour per member », Online, Offline, In common.

### Pourquoi pas une vraie carte (Google Maps) ?

Sur Android, `react-native-maps` et `expo-maps` exigent une **clé API Google Maps** (compte Google Cloud avec facturation). Sans clé, la carte reste vide sur Android. Un affichage qui ne marcherait que sur iPhone irait contre l'objectif multiplateforme demandé par le prof.

## 4. Dépendances

| Paquet | Version | Rôle | Doc |
|---|---|---|---|
| `expo-notifications` | ~58.1.9 | Permission, canal Android, jeton push, réception, toucher | https://docs.expo.dev/versions/v58.0.0/sdk/notifications/ |
| `expo-device` (déjà présent) | ~58.0.5 | Savoir si on est sur un vrai téléphone | https://docs.expo.dev/versions/v58.0.0/sdk/device/ |
| Service push Expo | — | Envoi gratuit vers FCM / APNs | https://docs.expo.dev/push-notifications/sending-notifications/ |

`expo-notifications` est **natif** : il faut recompiler (`npx expo run:ios` / `run:android`).

## 5. Tests

| Fichier | Vérifie |
|---|---|
| `__test__/pushService.test.ts` | Message Expo (son, canal Android, reco à ouvrir) ; destinataires sans jeton ignorés |
| `__test__/graphLayout.test.ts` | 4 couleurs du logo en boucle ; restaurant et lien de la couleur de leur membre |
| `__test__/RecommendationFeedItem.test.tsx` | Aperçu des commentaires, 💬 ouvre le champ, « View all » ouvre le détail |

Résultat : **136 tests réussis**, TypeScript et lint sans erreur. Règles Firestore déployées.
