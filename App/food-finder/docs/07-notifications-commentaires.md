# Étape 7 — Notifications de publication et commentaires depuis l'accueil

## 1. Demandes

| Demande | Réponse |
|---|---|
| Recevoir une notification quand quelqu'un du **même réseau** publie | Type `network_post` envoyé à tous les membres du réseau |
| …ou quand quelqu'un publie sur un **restaurant que j'ai aimé** dans une autre reco | Type `restaurant_post` envoyé à ceux qui ont liké une autre reco du même restaurant |
| **Commenter depuis l'accueil**, comme sur Instagram | Feuille de commentaires qui glisse du bas, ouverte depuis le fil |

## 2. Notifications de publication

### Qui est prévenu ?

```mermaid
flowchart TD
    P[Alice publie « Pizza Roma »<br/>sur le Wi-Fi HELB] --> A[createRecommendation]
    A --> N[notifyNewRecommendation<br/>en arrière-plan]
    N --> Q1[networkMembers<br/>où networkId = HELB]
    N --> Q2[recommendations<br/>où restaurantId = pizza-roma<br/>→ likedBy]
    Q1 & Q2 --> R[pickPostRecipients<br/>fonction pure]
    R --> W[notifications<br/>par lots de 9]
    W --> B[Bob : « Alice recommended Pizza Roma on your Wi-Fi »]
    W --> C[Chloé : « Alice also recommended Pizza Roma,<br/>a restaurant you liked »]
```

| Règle (`pickPostRecipients`) | Pourquoi |
|---|---|
| L'auteur n'est jamais prévenu | On ne se notifie pas soi-même |
| Une seule notification par personne | Si Chloé est membre du réseau ET a aimé le restaurant, elle ne reçoit que `restaurant_post` (plus précis) |
| Maximum 100 notifications par publication | Évite d'inonder un gros réseau |
| Envoi **après** la publication, sans attendre | Si l'envoi échoue, la recommandation reste publiée |

### Pourquoi une nouvelle collection `networkMembers`

`networkPresence` dit qui est connecté **maintenant** : le document est supprimé quand on quitte l'app. Pour prévenir aussi les membres qui ne sont pas en ligne, il faut une liste qui reste. `networkMembers/{networkId}_{userId}` est écrit une fois à chaque ouverture de l'accueil, et n'est jamais supprimé.

| Collection | Durée de vie | Usage |
|---|---|---|
| `networkPresence` | Pendant que l'app est ouverte (battement toutes les 30 s) | « Active now », point vert |
| `networkMembers` | Permanente | Destinataires des notifications `network_post` |

### Réception en direct

Le tiroir de notifications (cloche + badge) était déjà en temps réel. En plus, quand une notification arrive **pendant que l'app est ouverte**, un toast s'affiche (« Alice recommended "Pizza Roma" on your Wi-Fi ») avec une petite vibration (`useNotificationToasts`). Les notifications déjà présentes à l'ouverture ne sont pas réannoncées.

| Type | Icône dans le tiroir | Message |
|---|---|---|
| `network_post` | 🍽 restaurant | `recommended "X" on your Wi-Fi` |
| `restaurant_post` | ⭐ étoile | `also recommended "X", a restaurant you liked` |

### Sécurité (`firestore.rules`, déployées le 20/11/2026)

| Règle | Effet |
|---|---|
| `network_post` : la reco existe, **son auteur est celui qui envoie**, et `networkMembers/{réseau de la reco}_{destinataire}` existe | Impossible d'envoyer de fausses notifications, ou d'en envoyer à quelqu'un qui n'est pas sur ce réseau |
| `restaurant_post` : la reco existe et son auteur est celui qui envoie | Seul l'auteur prévient |
| `networkMembers` : on ne peut écrire que **son propre** document (`id = réseau_monUid`) | Personne ne peut inscrire quelqu'un d'autre à un réseau |

Les règles lisent 2 documents par notification, et Firestore limite le nombre de lectures par écriture groupée. Les notifications sont donc envoyées par **lots de 9**.

## 3. Commentaires depuis l'accueil (style Instagram)

| Élément du fil | Action |
|---|---|
| Icône 💬 « N comments » | Ouvre la feuille de commentaires |
| Lien « View all N comments » (ou « Add a comment… ») sous la reco | Ouvre la feuille |
| Feuille | Liste en temps réel, répondre, aimer un commentaire, écrire en bas ; se ferme avec ✕ ou en la tirant vers le bas (iOS) |

### Architecture : rien n'est dupliqué

```mermaid
flowchart LR
    UC[useComments<br/>abonnement + publier + répondre + aimer] --> D[RecommendationDetailScreen]
    UC --> S[CommentsSheet<br/>Modal pageSheet]
    S --> F[RecommendationFeed]
    F --> H[HomeScreen]
    F --> M[MemberScreen]
    F --> MR[MyRecommendationsScreen]
```

| Fichier | Rôle |
|---|---|
| `hooks/useComments.ts` | Toute la logique des commentaires, extraite de l'écran de détail |
| `hooks/useRecommendation.ts` | Une recommandation en temps réel (extraite de l'écran de détail) |
| `components/recommendation/CommentsSheet.tsx` | La feuille (`Modal` avec `presentationStyle="pageSheet"`) |
| `components/recommendation/RecommendationFeed.tsx` | Le fil (like, partage, commentaires, détail), utilisé par 3 écrans au lieu de 3 copies |

L'écran de détail ne contient plus que de l'affichage. Son champ commentaire remonte maintenant avec le clavier (`KeyboardAvoidingView`) : avant, le clavier pouvait le cacher.

## 4. Fichiers

| Fichier | Nouveau ? |
|---|---|
| `src/services/postNotificationService.ts` | ✅ |
| `src/hooks/useNotificationToasts.ts` | ✅ |
| `src/hooks/useComments.ts`, `src/hooks/useRecommendation.ts` | ✅ |
| `src/components/recommendation/CommentsSheet.tsx`, `RecommendationFeed.tsx` | ✅ |
| `src/services/networkPresenceService.ts` | modifié (`joinNetwork`) |
| `src/hooks/useAddRecommendation.ts` | modifié (envoi des notifications après publication) |
| `src/types/models.ts`, `src/constants/firestore.ts`, `firestore.rules` | modifiés |
| `RecommendationActions`, `RecommendationFeedItem`, `CommentsSection`, `NotificationDrawer` | modifiés |
| `HomeScreen`, `MemberScreen`, `MyRecommendationsScreen`, `RecommendationDetailScreen` | simplifiés |

## 5. Tests

| Fichier | Vérifie |
|---|---|
| `__test__/postNotifications.test.ts` | Membres du réseau sans l'auteur, personnes qui ont aimé le restaurant, une notification par personne (restaurant prioritaire), limite, messages |
| `__test__/notificationToasts.test.ts` | Seules les notifications nouvelles et non lues sont annoncées |

Résultat : **131 tests réussis**, TypeScript et lint sans erreur. Vérifié sur simulateur iPhone : lien « View all 2 comments », feuille native avec les commentaires en direct (dont un écrit depuis un autre appareil), fermeture.

## 6. Limites

- **Pas de notification push quand l'app est fermée.** Il faudrait `expo-notifications` avec APNs (iOS) et FCM (Android), et APNs exige un compte Apple Developer payant. Les notifications sont donc **dans l'app** : badge, tiroir et toast en direct.
- L'envoi se fait depuis le téléphone de l'auteur : s'il perd la connexion juste après avoir publié, certaines notifications peuvent ne pas partir. Une Cloud Function côté serveur serait plus fiable, mais elle demande le plan Firebase payant (Blaze).
- Les recommandations créées avant l'étape 2 n'ont pas de `restaurantId` enregistré : leurs likes ne déclenchent pas `restaurant_post`.
- Un utilisateur est membre d'un réseau dès qu'il y a ouvert l'app une fois. Il n'y a pas encore de bouton pour quitter un réseau.
