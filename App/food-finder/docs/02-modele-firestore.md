# Étape 2 — Modèle de données Firestore et nombre d'avis par restaurant

> Demandes du prof : *« Ensuite le modèle de données qui sera utilisé sur Firebase »* et *« l'appli n'est pas encore très multi-user, avec par exemple le nombre d'avis »*.

## 1. Le problème

Avant cette étape, chaque recommandation était isolée : si trois personnes recommandaient *Barracuda*, l'app affichait trois cartes sans lien entre elles. Impossible de dire « 3 avis, 4,3 ★ de moyenne ».

## 2. La solution

- Une nouvelle collection **`restaurants`** regroupe les avis d'un même restaurant.
- Chaque recommandation reçoit un champ **`restaurantId`** qui pointe vers son restaurant.
- Le restaurant stocke **`reviewCount`** (nombre d'avis) et **`ratingSum`** (somme des notes). La moyenne est calculée à l'affichage : `ratingSum / reviewCount`.
- La création et la suppression d'une recommandation se font dans une **transaction Firestore** : la recommandation et les compteurs du restaurant sont modifiés ensemble, ou pas du tout.

### Pourquoi stocker la somme et pas la moyenne ?

| Stocker | Ajouter un avis | Retirer un avis | Problème |
|---|---|---|---|
| `averageRating` | Il faut relire toutes les notes | Idem | Lent, risque d'erreur si deux personnes écrivent en même temps |
| `ratingSum` + `reviewCount` (choix) | `increment(note)` et `increment(1)` | `increment(-note)` et `increment(-1)` | Aucun : simple addition |

## 3. Modèle de données complet

```mermaid
erDiagram
    USERS_AUTH ||--o{ RECOMMENDATIONS : "écrit"
    NETWORKS ||--o{ RECOMMENDATIONS : "contient"
    NETWORKS ||--o{ NETWORK_PRESENCE : "membres actifs"
    RESTAURANTS ||--o{ RECOMMENDATIONS : "regroupe les avis"
    RECOMMENDATIONS ||--o{ COMMENTS : "sous-collection"
    RECOMMENDATIONS ||--o{ NOTIFICATIONS : "déclenche"

    USERS_AUTH {
        string uid "Firebase Authentication"
        string displayName
        string email
        string photoURL
    }
    RECOMMENDATIONS {
        string id "auto"
        string restaurantId "FK restaurants"
        string restaurantName
        string description
        int rating "1 à 5"
        string[] imageUrls "data URI"
        map network "id + ssid"
        map location "latitude, longitude, address"
        map author "id, name, avatarUrl"
        int likeCount
        string[] likedBy
        int commentCount
        timestamp createdAt
    }
    RESTAURANTS {
        string id "slug du nom + code postal"
        string name
        string address
        int reviewCount
        int ratingSum
        timestamp updatedAt
    }
    COMMENTS {
        string id "auto"
        map author
        string message "1 à 1000 caractères"
        string parentCommentId "null ou id (réponse)"
        int likes
        string[] likedBy
        timestamp createdAt
    }
    NETWORKS {
        string id "public-sha256(IP)"
        string name "SSID partagé"
        string sharedBy
        timestamp updatedAt
    }
    NETWORK_PRESENCE {
        string id "networkId_userId"
        string networkId
        string userId
        string platform "ios ou android"
        timestamp lastSeen
    }
    NOTIFICATIONS {
        string id "auto"
        string recipientId
        string actorId
        string type "post_like, comment, reply, comment_like"
        string recommendationId
        timestamp readAt
    }
```

### Tableau des collections

| Collection | Identifiant du document | Qui écrit | Lecture | Rôle |
|---|---|---|---|---|
| `recommendations` | automatique | l'auteur | tout utilisateur connecté | Une recommandation (avis) |
| `recommendations/{id}/comments` | automatique | tout utilisateur connecté | tout utilisateur connecté | Commentaires et réponses |
| `restaurants` | `toRestaurantId(nom, adresse)` | transaction lors d'un ajout ou d'une suppression | tout utilisateur connecté | Nombre d'avis + somme des notes |
| `networks` | `public-<sha256 IP>` | un membre Android du réseau | tout utilisateur connecté | Nom lisible du Wi-Fi |
| `networkPresence` | `networkId_userId` | l'utilisateur lui-même | tout utilisateur connecté | Qui est actif sur quel réseau |
| `notifications` | automatique | celui qui like / commente | le destinataire seulement | Notifications in-app |

### Pourquoi les données de l'auteur sont copiées dans la recommandation

Firestore n'a pas de jointure. Copier `author.name` dans chaque recommandation évite une lecture supplémentaire par carte affichée. Contrepartie : si l'utilisateur change de nom, ses anciennes recos gardent l'ancien nom.

## 4. Identifiant d'un restaurant

`src/utils/restaurantId.ts` transforme le nom et l'adresse en un identifiant stable :

```
"Domino's Pizza" + "Rue des Deux Tours 61, 1210 Saint-Josse"
   → slug du nom :  "dominos-pizza"   (minuscules, sans accents ni apostrophes)
   → code postal :  "1210"            (dernier nombre de 4-5 chiffres)
   → identifiant :  "dominos-pizza-1210"
```

| Saisie 1 | Saisie 2 | Même restaurant ? |
|---|---|---|
| `Domino's Pizza`, 1210 Saint-Josse | `dominos pizza`, 1210 Bruxelles | ✅ oui |
| `Domino's Pizza`, 1210 Saint-Josse | `Domino's Pizza`, 1050 Ixelles | ❌ non (deux restaurants de la chaîne) |
| `Crêpe & Café`, sans adresse | `crepe cafe`, sans adresse | ✅ oui |

## 5. Création d'une recommandation (transaction)

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant H as useAddRecommendation
    participant S as recommendationService
    participant FS as Firestore (transaction)

    U->>H: Remplit le formulaire, appuie sur Publish
    H->>H: validateRecommendation + toRestaurantId(nom, adresse)
    H->>S: createRecommendation(data)
    S->>FS: get(restaurants/{restaurantId})
    alt le restaurant existe
        S->>FS: update reviewCount +1, ratingSum +note
    else nouveau restaurant
        S->>FS: set { name, address, reviewCount: 1, ratingSum: note }
    end
    S->>FS: set recommendations/{nouvel id}
    FS-->>S: commit (tout ou rien)
    S-->>H: id de la recommandation
```

La suppression suit le même principe : `reviewCount -1`, `ratingSum -note`, puis suppression de la recommandation. Les recommandations créées **avant** cette étape n'ont pas de `restaurantId` en base : elles ne sont pas comptées, et leur suppression ne touche à aucun compteur.

## 6. Règles de sécurité (`firestore.rules`)

| Collection | Règle principale |
|---|---|
| `restaurants` — création | Champs autorisés : `name`, `address`, `reviewCount`, `ratingSum`, `updatedAt` ; `reviewCount == 1` ; `ratingSum` entre 1 et 5 |
| `restaurants` — mise à jour | Seuls `reviewCount`, `ratingSum`, `updatedAt` changent ; **un avis de plus ou de moins à la fois** ; la note ajoutée ou retirée est entre 1 et 5 ; `reviewCount` jamais négatif |
| `restaurants` — suppression | Interdite |
| `recommendations` | Création par l'auteur avec compteurs à 0 ; seul l'auteur supprime |

Déploiement : `npx firebase-tools deploy --only firestore:rules --project food-finder-b35dc` (fait le 20/11/2026).

## 7. Affichage

| Où | Composant | Ce qui s'affiche |
|---|---|---|
| Carte de recommandation (accueil, mes recos, membre) | `RestaurantStatsBadge` | `3 reviews · ★ 4.3 avg` (rien tant qu'aucun avis n'est compté) |
| Détail d'une recommandation | `RestaurantStatsBadge` | Idem, au-dessus des likes |
| Likes / commentaires | `RecommendationSocialActions` | « reviews » renommé en **« comments »** pour ne pas confondre avec les avis du restaurant |

Le badge écoute le document `restaurants/{id}` en temps réel (`onSnapshot`) : quand quelqu'un ajoute un avis, le nombre se met à jour sans recharger l'écran.

## 8. Technologies et dépendances

| Dépendance | Version | Utilisation | Doc |
|---|---|---|---|
| `firebase` (SDK web modulaire) | ^12.19.0 | `runTransaction`, `increment`, `onSnapshot`, `doc`, `collection` | https://firebase.google.com/docs/firestore/manage-data/transactions |
| Firestore Security Rules | v2 | Validation des compteurs côté serveur | https://firebase.google.com/docs/firestore/security/get-started |
| `firebase-tools` (via `npx`) | dernière | Déploiement des règles | https://firebase.google.com/docs/cli |
| `jest` + `jest-expo` | ~30.5 / ~58.0 | Tests unitaires (transactions simulées) | https://docs.expo.dev/develop/unit-testing/ |

Aucune nouvelle dépendance n'a été installée pour cette étape.

## 9. Fichiers

| Fichier | Nouveau ? | Rôle |
|---|---|---|
| `src/utils/restaurantId.ts` | ✅ | `toSlug`, `findPostalCode`, `toRestaurantId` |
| `src/services/restaurantService.ts` | ✅ | `toRestaurantStats` (calcul de la moyenne), `subscribeToRestaurant` |
| `src/hooks/useRestaurantStats.ts` | ✅ | Statistiques en temps réel d'un restaurant |
| `src/components/RestaurantStatsBadge.tsx` | ✅ | Badge « N reviews · ★ moyenne » |
| `src/services/recommendationService.ts` | modifié | Création / suppression en transaction, `restaurantId` recalculé pour les anciennes recos |
| `src/hooks/useAddRecommendation.ts` | modifié | Calcule le `restaurantId` avant l'envoi |
| `src/types/models.ts` | modifié | `Recommendation.restaurantId`, type `RestaurantStats` |
| `src/constants/firestore.ts` | modifié | `RESTAURANTS_COLLECTION` |
| `firestore.rules` | modifié | Règles de `restaurants` |

## 10. Tests

| Fichier de test | Ce qui est vérifié |
|---|---|
| `__test__/restaurantId.test.ts` | Accents, apostrophes, code postal, regroupement / séparation |
| `__test__/restaurantService.test.ts` | Moyenne arrondie, pas de moyenne à 0 avis |
| `__test__/recommendationService.test.ts` | Création d'un nouveau restaurant, +1 avis sur un existant, suppression −1 avis, anciennes recos non comptées, délai dépassé |
| `__test__/RecommendationCard.test.tsx` | Affichage du badge « 3 reviews · ★ 4.3 avg » |

Résultat : **96 tests réussis**, TypeScript et lint sans erreur.

## 11. Limites

- **Regroupement approximatif** : « Pizza Hut Flagey » et « Pizza Hut », au même code postal, donnent deux restaurants différents.
- **Sans code postal**, deux restaurants homonymes de villes différentes sont fusionnés.
- **Anciennes recommandations** (avant le 20/11/2026) : non comptées dans `restaurants`.
- **Règles** : elles vérifient qu'on ajoute un seul avis avec une note entre 1 et 5, mais ne peuvent pas prouver que cet avis correspond à une vraie recommandation créée dans la même transaction.
- **Photos** stockées en data URI dans le document (limite Firestore : 1 Mo par document).

## 12. Références

- Stack Overflow — *Remove accents/diacritics in a string in JavaScript* (`normalize("NFD")` utilisé dans `toSlug`) : https://stackoverflow.com/questions/990904/remove-accents-diacritics-in-a-string-in-javascript
- Firestore — Transactions et écritures groupées : https://firebase.google.com/docs/firestore/manage-data/transactions
- Firestore — Incrémenter une valeur numérique : https://firebase.google.com/docs/firestore/manage-data/add-data#increment_a_numeric_value
- Firestore — Agrégations à l'écriture : https://firebase.google.com/docs/firestore/solutions/aggregation
- Code écrit avec l'aide d'un assistant IA (Claude), relu et testé par l'étudiant (consigne du cours).
