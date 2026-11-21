# Étape 5 — Design moderne, header commun, graphe SVG, retour utilisateur et corrections

## 1. Objectifs

| Demande | Réponse |
|---|---|
| Un header pour chaque page | Composant `AppHeader` fixe en haut de **tous** les écrans |
| Bouton de retour | Flèche `‹` dans `AppHeader` (`showBack`) sur tous les écrans de la pile |
| Design moderne, peu de cartes | Fond blanc, listes séparées par des lignes fines, fil d'actualité sans cadre |
| Meilleur graphe | Vrai graphe radial dessiné en SVG (`react-native-svg`) |
| Bon retour utilisateur | Toasts (messages courts), vibrations légères, états vides / chargement / erreur |
| Corriger les bugs | 9 bugs corrigés (voir §7) |

## 2. Structure d'un écran

```mermaid
flowchart TB
    subgraph Écran
        H["AppHeader (fixe)<br/>‹ retour · titre · actions"]
        S["ScrollView (défile)<br/>SectionHeader → contenu → séparateurs"]
        T["Toast (au-dessus de tout)"]
    end
    B["Barre d'onglets compacte"]
    H --> S --> B
```

`ScreenContainer` reçoit maintenant une prop `header` : le header reste visible pendant le défilement, et le contenu défile en dessous.

| Écran | Header |
|---|---|
| Accueil | Logo + « FoodFinder » + cloche (badge non lus) |
| Add / My recommendations / Profile | Titre seul (écrans d'onglets) |
| Community, Member, Recommendation, Wi-Fi check, Reset password | `‹` + titre |
| Sign in / Create account | Header natif au même style (fond blanc, sans ombre) |

## 3. Moins de cartes : ce qui a changé

| Avant | Après |
|---|---|
| Carte de recommandation encadrée | **Élément de fil** : auteur en haut, photo pleine largeur sans arrondi, texte, actions, ligne fine |
| Carte « Current network » | **Bandeau** d'une ligne sur fond gris clair |
| Carte « People on this network » | **Rangée d'avatars** défilante (style stories) avec point vert « actif » |
| Tuiles de statistiques encadrées | **Chiffres alignés** séparés par des traits fins |
| Boutons « Check Wi-Fi » / « Sign out » | **Liste de réglages** (`ListRow`) : icône, libellé, valeur, `›` |
| Lignes membres / restaurants encadrées | **Lignes de liste** avec séparateur |

Seuls blocs encore « en carte » : le bandeau réseau et le tableau de l'écran Wi-Fi check, sur un fond gris clair (`COLORS.surface`) sans bordure.

## 4. Nouveau graphe du réseau (SVG)

```mermaid
flowchart LR
    G["buildNetworkGraph<br/>(qui a recommandé quoi)"] --> L["layoutRadialGraph<br/>(positions x, y)"] --> V["NetworkGraphView<br/>(dessin SVG)"]
```

| Élément | Forme | Signification |
|---|---|---|
| Centre noir « Wi-Fi » | Cercle | Le réseau |
| Membre | Cercle avec initiale ; plein + contour vert si actif | Une personne |
| Restaurant | Carré ; plein si **partagé** (≥ 2 personnes) | Un lieu recommandé |
| Ligne grise | Réseau → membre | Appartenance au réseau |
| Ligne indigo (épaisse si partagé) | Membre → restaurant | « a recommandé » |

**Calcul des positions** (`src/utils/graphLayout.ts`, fonction pure testée) :
1. Les membres sont répartis régulièrement sur un cercle intérieur (rayon = 24 % de la taille), en commençant en haut.
2. Pour chaque restaurant, on calcule l'**angle moyen** des membres qui l'ont recommandé (moyenne de vecteurs), puis on trie les restaurants selon cet angle et on les répartit sur le cercle extérieur (40 %). Un restaurant se retrouve donc en face de ses membres, ce qui limite les croisements de lignes.
3. Maximum 8 membres et 12 restaurants dessinés ; la liste complète reste en dessous du graphe.

Appuyer sur un membre ouvre son profil, et appuyer sur un restaurant ouvre sa recommandation la plus récente.

## 5. Retour utilisateur

| Situation | Avant | Après |
|---|---|---|
| Publication réussie | `Alert` à 2 boutons (bloquant) | Toast vert « Published… » + vibration de succès + retour au fil |
| Erreur (like, commentaire, photo, localisation) | `Alert` bloquante, parfois en français | Toast rouge + vibration d'erreur |
| Like, appui sur un nœud du graphe | Rien | Vibration légère (`selectionAsync`) |
| Recommandation supprimée | Rien | Toast « "X" deleted. » |
| Notifications toutes lues | Rien | Toast de confirmation |
| Commentaire publié | Rien | Vibration de succès |
| Suppression / déconnexion | `Alert` de confirmation | **Conservée** : une action destructive doit être confirmée |

`ToastProvider` (`src/components/Toast/`) est monté une seule fois dans `src/app/_layout.tsx`. Les écrans appellent `useToast().show(message, type)`. Sans Provider (dans les tests), `useToast` ne fait rien. Les vibrations passent par `src/utils/feedback.ts`, qui ignore les erreurs (mode économie d'énergie, simulateur).

## 6. Technologies et dépendances

| Dépendance | Version | Rôle | Doc |
|---|---|---|---|
| `react-native-svg` | installée avec `npx expo install` | Dessin du graphe (`Svg`, `Circle`, `Line`, `Rect`, `Text`, `G`) | https://docs.expo.dev/versions/v58.0.0/sdk/svg/ |
| `expo-haptics` | installée avec `npx expo install` | Vibrations (`selectionAsync`, `notificationAsync`) | https://docs.expo.dev/versions/v58.0.0/sdk/haptics/ |
| `Animated` (React Native) | intégré | Apparition / disparition du toast | https://reactnative.dev/docs/animated |
| `react-native-safe-area-context` | déjà présent | Marges de l'encoche et du bas d'écran | https://docs.expo.dev/versions/v58.0.0/sdk/safe-area-context/ |

Ces deux modules sont **natifs** : il faut recompiler l'app une fois (`npx expo run:ios` / `npx expo run:android`).

`npx expo install --fix` a aussi aligné 24 paquets sur les versions attendues par le SDK 58 : `expo-doctor` passe maintenant ses 20 vérifications.

## 7. Bugs corrigés

| # | Bug | Correction |
|---|---|---|
| 1 | Écran de détail sans marge de sécurité : le contenu pouvait passer sous l'encoche | `paddingTop: insets.top` + `AppHeader` ; marge du bas pour le champ commentaire |
| 2 | Écran « mot de passe oublié » sans header ni bouton retour (`headerShown: false`) | `AppHeader` avec retour ; retour automatique après envoi |
| 3 | Interface mélangeant français et anglais (alertes, commentaires, notifications, détail) | Tous les textes visibles en anglais |
| 4 | « 1 comments » | Singulier / pluriel |
| 5 | Date des commentaires au format américain (`11/20/2026`) | Même format relatif que le reste de l'app |
| 6 | `useNetworkName` écrivait dans Firestore avant d'avoir lu le nom existant (écriture à chaque ouverture) | Attente de la lecture avant d'écrire |
| 7 | Deux boutons « Retour » sur le détail (natif du composant + nouveau) | Un seul, dans `AppHeader` |
| 8 | 24 paquets en décalage avec le SDK 58 (`expo-doctor` en échec) | `npx expo install --fix` |
| 9 | Code mort : `ScreenHeader`, `SectionTitle`, `BackButton`, `SecondaryButton`, `NetworkRecommendationGraph` | Supprimés, remplacés par `AppHeader`, `SectionHeader`, `ListRow` |

## 8. Fichiers

| Fichier | Nouveau ? | Rôle |
|---|---|---|
| `src/components/AppHeader.tsx` | ✅ | Header commun + `HeaderIconButton` |
| `src/components/SectionHeader.tsx` | ✅ | Titre de section + compteur + lien |
| `src/components/ListRow.tsx` | ✅ | Ligne de réglage + `ListSection` |
| `src/components/Toast/ToastProvider.tsx` | ✅ | Toasts + `useToast` |
| `src/utils/feedback.ts` | ✅ | Vibrations |
| `src/utils/graphLayout.ts` | ✅ | Positions du graphe radial |
| `src/components/NetworkGraph/NetworkGraphView.tsx` | ✅ | Dessin SVG + légende |
| `src/components/ScreenContainer.tsx` | modifié | Prop `header` |
| `src/components/Cards/*`, `NetworkMemberRow`, `RestaurantNode` | modifiés | Style sans cartes |
| Tous les écrans de `src/app/` | modifiés | `AppHeader`, toasts, textes en anglais |

## 9. Tests

| Fichier | Vérifie |
|---|---|
| `__test__/graphLayout.test.ts` | Nœuds dans le dessin, une ligne par recommandation, limite 8 / 12, premier membre en haut |
| `__test__/AppHeader.test.tsx` | Titre affiché, bouton retour → `router.back()` |
| Tests existants mis à jour | Nouveau texte d'accueil, libellé accessible du bouton notifications, nom du réseau à côté de la date |

Résultat : **107 tests réussis**, TypeScript et lint sans erreur, `expo-doctor` 20/20. Vérifié sur simulateur iPhone (iOS 26.3) : accueil, détail (retour), profil, communauté avec graphe SVG.

## 10. Limites

- **Toasts pas vérifiés visuellement** sur simulateur : ils s'affichent lors d'actions réelles (publication, erreur réseau) qui n'ont pas pu être déclenchées ici.
- Le graphe n'affiche que les initiales (pas les photos) pour rester léger.
- Avec beaucoup de restaurants pour un seul membre, des lignes peuvent se croiser.
- Pas de mode sombre.
