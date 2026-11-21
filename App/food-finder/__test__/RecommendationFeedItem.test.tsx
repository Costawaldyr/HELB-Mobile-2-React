import RecommendationFeedItem from "@/components/recommendation/RecommendationFeedItem";
import type { Recommendation } from "@/types/models";
import { useRestaurantStats } from "@/hooks/useRestaurantStats";
import { fireEvent, render, screen } from "@testing-library/react-native";

// Les statistiques et l'aperçu des commentaires viennent de Firestore : on les simule
jest.mock("@/hooks/useRestaurantStats", () => ({ useRestaurantStats: jest.fn(() => null) }));
jest.mock("@/hooks/useCommentPreview", () => ({
  useCommentPreview: () => [
    { id: "c1", author: { id: "u2", name: "Alice", avatarUrl: null }, message: "So good!", createdAt: "", likes: 0, likedBy: [], parentCommentId: null },
  ],
}));
jest.mock("@/hooks/useCurrentUser", () => ({ useCurrentUser: () => null }));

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
  location: {
    latitude: null,
    longitude: null,
    address: "Rue Neuve 1, Brussels",
  },
  author: { id: "u1", name: "Costa", avatarUrl: null },
  createdAt: new Date().toISOString(),
};

describe("RecommendationFeedItem", () => {
  it("shows the number of reviews and the average of the restaurant", async () => {
    (useRestaurantStats as jest.Mock).mockReturnValueOnce({
      id: "pizzeria-roma",
      name: "Pizzeria Roma",
      reviewCount: 3,
      averageRating: 4.3,
    });
    await render(<RecommendationFeedItem recommendation={RECOMMENDATION} onPress={jest.fn()} />);

    expect(screen.getByText("3 reviews · ★ 4.3 avg")).toBeOnTheScreen();
  });

  it("shows the restaurant, the review and the author", async () => {
    await render(
      <RecommendationFeedItem
        recommendation={RECOMMENDATION}
        onPress={jest.fn()}
      />,
    );

    expect(screen.getByText("Pizzeria Roma")).toBeOnTheScreen();
    expect(
      screen.getByText("Great pasta and friendly staff."),
    ).toBeOnTheScreen();
    expect(screen.getByText(/Costa/)).toBeOnTheScreen();
  });

  it("calls onPress when the card is pressed", async () => {
    const onPress = jest.fn();
    await render(
      <RecommendationFeedItem recommendation={RECOMMENDATION} onPress={onPress} />,
    );

    await fireEvent.press(
      screen.getByLabelText("Pizzeria Roma, rated 4 out of 5"),
    );

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("only shows the delete button when a delete action is given", async () => {
    const onDelete = jest.fn();
    const { rerender } = await render(
      <RecommendationFeedItem
        recommendation={RECOMMENDATION}
        onPress={jest.fn()}
      />,
    );
    expect(screen.queryByLabelText("Delete Pizzeria Roma")).toBeNull();

    await rerender(
      <RecommendationFeedItem
        recommendation={RECOMMENDATION}
        onPress={jest.fn()}
        onDelete={onDelete}
      />,
    );
    await fireEvent.press(screen.getByLabelText("Delete Pizzeria Roma"));

    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("shows the Wi-Fi network only when asked", async () => {
    const { rerender } = await render(
      <RecommendationFeedItem
        recommendation={RECOMMENDATION}
        onPress={jest.fn()}
      />,
    );
    expect(screen.queryByText(/HELB Campus/)).toBeNull();

    await rerender(
      <RecommendationFeedItem
        recommendation={RECOMMENDATION}
        onPress={jest.fn()}
        showNetwork
      />,
    );
    expect(screen.getByText(/HELB Campus/)).toBeOnTheScreen();
  });

  it("hides the address link when there is no address", async () => {
    const withoutAddress = {
      ...RECOMMENDATION,
      location: { latitude: null, longitude: null, address: "" },
    };
    await render(
      <RecommendationFeedItem
        recommendation={withoutAddress}
        onPress={jest.fn()}
      />,
    );

    expect(screen.queryByRole("link")).toBeNull();
  });

  it("shows the latest comments and opens a comment box under the post (like Instagram)", async () => {
    const onComment = jest.fn(() => Promise.resolve(true));
    const onPress = jest.fn();
    await render(
      <RecommendationFeedItem
        recommendation={{ ...RECOMMENDATION, commentCount: 3 }}
        onPress={onPress}
        onComment={onComment}
      />,
    );

    expect(screen.getByText(/Alice\s+So good!/)).toBeOnTheScreen();
    expect(screen.queryByLabelText("Write a comment")).toBeNull();

    await fireEvent.press(screen.getByLabelText("Comments, 3"));
    expect(screen.getByLabelText("Write a comment")).toBeOnTheScreen();

    await fireEvent.press(screen.getByText("View all 3 comments"));
    expect(onPress).toHaveBeenCalled();
  });
});
