// Configuration commune à tous les tests
import "@testing-library/react-native/matchers";

// Firebase ne doit jamais être initialisé pendant les tests (pas de réseau, pas de clés).
// Chaque test qui a besoin de Firestore mocke aussi "firebase/firestore".
jest.mock("@/firebase/firebase", () => ({ auth: {}, db: {} }));

// Les icônes chargent une police (asset) qui n'existe pas dans Jest :
// on les remplace par un simple texte avec le nom de l'icône.
jest.mock("@expo/vector-icons", () => {
  const React = require("react");
  const { Text } = require("react-native");
  const Icon = ({ name }: { name: string }) => React.createElement(Text, null, name);
  return { Ionicons: Icon, MaterialIcons: Icon, FontAwesome: Icon, Feather: Icon };
});

// Le retour haptique est natif : dans Jest on le remplace par des fonctions vides
jest.mock("expo-haptics", () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: "success", Warning: "warning", Error: "error" },
}));
