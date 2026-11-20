rnf 
Installe : npx expo install firebase @react-native-async-storage/async-storage
npx expo install expo-network
npx expo install @react-native-community/netinfo expo-location
npx expo install @react-native-community/netinfo
npm install @react-navigation/bottom-tabs

il faut afficher ausssi tout les autre reseau disponibles,et le moment quan que'lquen va publier ces recomendations il doit choisire le reseau

# Food Finder

Application mobile Expo React Native pour trouver et gérer des aliments, avec navigation, authentification, et interface moderne.

## Stack technique

- Expo / React Native
- Expo Router
- Zustand pour l’état global
- Firebase Auth pour l’authentification
- React Native Safe Area Context
- Expo Image / Expo Image Picker / Expo Media Library
- Reanimated
- React Native Gesture Handler

## Dépendances installées

```bash
npx expo install @react-native-firebase/app @react-native-firebase/auth
npx expo install expo-build-properties
npx expo install @expo/vector-icons
npx expo install zustand expo-secure-store
npx expo install react-native-safe-area-context
npx expo install react-native-view-shot expo-media-library
npx expo install expo-image-picker
npx expo install firebase @react-native-async-storage/async-storage
```

## Documentation source / références utilisées

Voici les sources qui ont servi à construire le projet et à comprendre les composants utilisés :

- React Navigation Native Bottom Tabs : https://reactnavigation.org/docs/native-bottom-tab-navigator
- Expo Authentification : https://docs.expo.dev/develop/authentication/
- React Native Firebase Auth Usage : https://rnfirebase.io/auth/usage
- React Icons : https://react-icons.github.io/react-icons/
- Reanimated Getting Started : https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/getting-started/
- React Native Environment Setup : https://reactnative.dev/docs/environment-setup

## Code trace

### 1. Navigation
La navigation est basée sur Expo Router et la structure de fichiers dans `src/app`.

Exemples de références dans le projet :
- `src/app/_layout.tsx`
- `src/app/sign-in.tsx`
- `src/app/sign-up.tsx`
- `src/app/(tabs)/_layout.tsx`

Cela suit la logique de navigation Expo Router avec des écrans protégés et des routes d’authentification.

### 2. Authentification
L’authentification utilise Firebase avec le module React Native Firebase :

- `@react-native-firebase/auth`
- `@react-native-firebase/app`

On retrouve l’usage dans :
- `src/app/sign-in.tsx`
- `src/app/sign-up.tsx`

Les fonctions utilisées incluent :
- `getAuth()`
- `signInWithEmailAndPassword()`
- `createUserWithEmailAndPassword()`

### 3. État global
Le store global est géré avec Zustand et le stockage sécurisé Expo :

- `src/utils/authStore.ts`

Les éléments utilisés :
- `isLoggedIn`
- `shouldCreateAccount`
- `logIn()`
- `logOut()`

### 4. UI / composants
Les composants visuels reposent sur React Native et Expo UI :

- `src/components/PrimaryButton.tsx`
- `src/components/button.tsx`
- `src/app/sign-in.tsx`
- `src/app/sign-up.tsx`

Le style suit les composants standards React Native :
- `Pressable`
- `TextInput`
- `KeyboardAvoidingView`
- `ScrollView`
- `StyleSheet`

### 5. Images et média
Les assets sont gérés par Expo :

- `expo-image`
- `expo-image-picker`
- `expo-media-library`
- `react-native-view-shot`

Utilisés pour le branding, les visuels d’application et les traitements d’image.

### 6. Réactivité / animation
La partie animation et interactions est inspirée de Reanimated et Gesture Handler :

- `react-native-reanimated`
- `react-native-gesture-handler`

## Démarrage du projet

### Installation

```bash
npm install
```

### Lancer l’application

```bash
npx expo start
```

### Lancer sur iOS

```bash
npx expo run:ios
```

### Lancer sur Android

```bash
npx expo run:android
```

## Structure du projet

```bash
food-finder/
├── src/
│   ├── app/
│   ├── components/
│   ├── utils/
│   └── ...
├── assets/
├── app.json
├── package.json
├── tsconfig.json
├── README.md
└── ios/
```

## Notes

- Le projet utilise Expo Router pour la navigation file-based.
- L’authentification est pensée pour une logique d’écran login / signup avec garde de route.
- Les dépendances ont été ajoutées progressivement selon les fonctionnalités du projet.

## Liens utiles

- Expo : https://expo.dev
- Expo Router : https://docs.expo.dev/router/introduction/
- React Native : https://reactnative.dev
- React Navigation : https://reactnavigation.org
- Firebase : https://firebase.google.com
