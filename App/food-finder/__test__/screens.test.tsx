import AddRecommendationScreen from "@/screens/recommendation/AddRecommendationScreen";
import HomeScreen from "@/screens/home/HomeScreen";
import MyRecommendationScreen from "@/screens/recommendation/MyRecommendationsScreen";
import ProfileScreen from "@/screens/profile/ProfileScreen";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMyRecommendations } from "@/hooks/useMyRecommendations";
import { useNetwork } from "@/hooks/useNetwork";
import { useRecommendations } from "@/hooks/useRecommendations";
import { deleteRecommendation } from "@/services/recommendationService";
import type { DetectedNetwork, Recommendation } from "@/types/models";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { Alert } from "react-native";

// Les écrans ne font que composer hooks + composants : on remplace les hooks
// par des données de test pour vérifier ce que l'utilisateur VOIT dans chaque situation.
jest.mock("expo-router", () => ({
  router: { navigate: jest.fn(), push: jest.fn() },
}));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock("@/hooks/useNetwork", () => ({ useNetwork: jest.fn() }));
jest.mock("@/hooks/useCurrentUser", () => ({ useCurrentUser: jest.fn() }));
jest.mock("@/hooks/useRecommendations", () => ({
  useRecommendations: jest.fn(),
}));
jest.mock("@/hooks/useMyRecommendations", () => ({
  useMyRecommendations: jest.fn(),
}));
// Hooks Firestore temps réel de l'accueil : on renvoie des listes vides
jest.mock("@/hooks/useNotifications", () => ({
  useNotifications: () => ({ notifications: [], unreadCount: 0, error: null }),
}));
jest.mock("@/hooks/useRestaurantStats", () => ({ useRestaurantStats: () => null }));
jest.mock("@/hooks/useNetworkCommunity", () => ({
  useNetworkCommunity: () => ({ networkId: null, members: [], error: null }),
}));
// Le nom affiché est celui lu sur le téléphone (cas Android)
jest.mock("@/hooks/useNetworkName", () => ({
  useNetworkName: (network: { ssid: string | null } | null) => ({
    name: network?.ssid ?? null,
    isSharedName: false,
  }),
}));
jest.mock("@/services/notificationService", () => ({
  markNotificationAsRead: jest.fn(),
  markNotificationsAsRead: jest.fn(),
}));
jest.mock("@/services/recommendationService", () => ({
  deleteRecommendation: jest.fn(),
  toggleRecommendationLike: jest.fn(),
}));
jest.mock("@/services/authService", () => ({ signOut: jest.fn() }));
jest.mock("@/services/imageService", () => ({ pickPhotos: jest.fn() }));
jest.mock("@/services/locationService", () => ({
  getCurrentLocation: jest.fn(),
}));

const USER = {
  id: "u1",
  name: "Costa",
  email: "c@x.be",
  initial: "C",
  photoUrl: null,
};

const WIFI_OK: DetectedNetwork = {
  id: "public-abc",
  type: "WIFI",
  isConnected: true,
  isWifi: true,
  ssid: "HELB Campus",
  ssidAvailable: true,
  permissionGranted: true,
  message: "Connected to HELB Campus",
};
const OFFLINE: DetectedNetwork = {
  id: null,
  type: "CELLULAR",
  isConnected: true,
  isWifi: false,
  ssid: null,
  ssidAvailable: false,
  permissionGranted: true,
  message: "Connect to Wi-Fi to see recommendations",
};

const RECOMMENDATION: Recommendation = {
  id: "r1",
  restaurantId: "pizzeria-roma",
  restaurantName: "Pizzeria Roma",
  description: "Great pasta and friendly staff.",
  imageUrls: [],
  rating: 4,
  likeCount: 0,
  likedBy: [],
  network: { ssid: "HELB Campus", id: "public-abc" },
  location: { latitude: null, longitude: null, address: "" },
  author: { id: "u1", name: "Costa", avatarUrl: null },
  createdAt: new Date().toISOString(),
};

function givenNetwork(network: DetectedNetwork | null, loading = false) {
  (useNetwork as jest.Mock).mockReturnValue({
    network,
    loading,
    error: null,
    refresh: jest.fn(),
  });
}
function givenRecommendations(list: Recommendation[], loading = false) {
  (useRecommendations as jest.Mock).mockReturnValue({
    recommendations: list,
    loading,
    error: null,
  });
}
function givenMyRecommendations(list: Recommendation[]) {
  (useMyRecommendations as jest.Mock).mockReturnValue({
    recommendations: list,
    loading: false,
    error: null,
  });
}

beforeEach(() => {
  (useCurrentUser as jest.Mock).mockReturnValue(USER);
  givenNetwork(WIFI_OK);
  givenRecommendations([]);
  givenMyRecommendations([]);
});
afterEach(() => jest.clearAllMocks());

describe("Home screen", () => {
  it("greets the user and shows the recommendations of the current network", async () => {
    givenRecommendations([RECOMMENDATION]);
    await render(<HomeScreen />);

    expect(screen.getByText(/Hi Costa/)).toBeOnTheScreen();
    expect(screen.getAllByText("HELB Campus").length).toBeGreaterThan(0);
    expect(screen.getByText("Pizzeria Roma")).toBeOnTheScreen();
  });

  it("asks the user to connect to Wi-Fi when offline", async () => {
    givenNetwork(OFFLINE);
    await render(<HomeScreen />);

    expect(screen.getByText("You're not on Wi-Fi")).toBeOnTheScreen();
    expect(screen.queryByText("Pizzeria Roma")).toBeNull();
  });

  it("invites the user to be the first to recommend when the network has none", async () => {
    await render(<HomeScreen />);
    expect(screen.getByText("No recommendations here yet")).toBeOnTheScreen();

    await fireEvent.press(screen.getByText("Add a recommendation"));
    expect(router.navigate).toHaveBeenCalledWith("/add-recommendation");
  });

  it("opens the recommendation details when a card is pressed", async () => {
    givenRecommendations([RECOMMENDATION]);
    await render(<HomeScreen />);

    await fireEvent.press(
      screen.getByLabelText("Pizzeria Roma, rated 4 out of 5"),
    );

    expect(router.push).toHaveBeenCalledWith({ pathname: "/recommendation/[id]", params: { id: "r1" } });
  });
});

describe("My recommendations screen", () => {
  it("shows an empty state with a shortcut to the form", async () => {
    await render(<MyRecommendationScreen />);

    expect(screen.getByText("Nothing here yet")).toBeOnTheScreen();
    await fireEvent.press(screen.getByText("Add your first recommendation"));
    expect(router.navigate).toHaveBeenCalledWith("/add-recommendation");
  });

  it("asks for confirmation before deleting, then deletes", async () => {
    givenMyRecommendations([RECOMMENDATION]);
    (deleteRecommendation as jest.Mock).mockResolvedValue(undefined);
    const alert = jest
      .spyOn(Alert, "alert")
      .mockImplementation(() => undefined);
    await render(<MyRecommendationScreen />);

    await fireEvent.press(screen.getByLabelText("Delete Pizzeria Roma"));

    expect(deleteRecommendation).not.toHaveBeenCalled();
    const buttons = alert.mock.calls[0][2] ?? [];
    buttons.find((button) => button.text === "Delete")?.onPress?.();
    expect(deleteRecommendation).toHaveBeenCalledWith("r1");
  });
});

describe("Add recommendation screen", () => {
  it("shows the whole form", async () => {
    await render(<AddRecommendationScreen />);

    expect(screen.getByText("New recommendation")).toBeOnTheScreen();
    expect(screen.getByLabelText("Restaurant name")).toBeOnTheScreen();
    expect(screen.getByLabelText("Your review")).toBeOnTheScreen();
    expect(screen.getByLabelText("Add photo")).toBeOnTheScreen();
    expect(screen.getByLabelText("Use my current location")).toBeOnTheScreen();
  });

  it("disables publishing when not on Wi-Fi", async () => {
    givenNetwork(OFFLINE);
    await render(<AddRecommendationScreen />);

    expect(
      screen.getByRole("button", { name: "Publish recommendation" }),
    ).toBeDisabled();
  });
});

describe("Profile screen", () => {
  it("shows the user, the number of recommendations and the average rating", async () => {
    givenMyRecommendations([
      RECOMMENDATION,
      { ...RECOMMENDATION, id: "r2", rating: 5 },
    ]);
    await render(<ProfileScreen />);

    expect(screen.getByText("Costa")).toBeOnTheScreen();
    expect(screen.getByText("c@x.be")).toBeOnTheScreen();
    expect(screen.getByLabelText("Shared: 2")).toBeOnTheScreen();
    expect(screen.getByLabelText("Average rating: 4.5")).toBeOnTheScreen();
  });
});
