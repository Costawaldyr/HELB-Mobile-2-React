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
