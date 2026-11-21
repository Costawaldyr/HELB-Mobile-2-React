import { MAX_PHOTOS } from "@/constants/recommendation";
import { useAddRecommendation } from "@/hooks/useAddRecommendation";
import { pickPhotos } from "@/services/imageService";
import { getCurrentLocation, LocationError } from "@/services/locationService";
import { createRecommendation } from "@/services/recommendationService";
import type { UserProfile } from "@/types/models";
import { act, renderHook } from "@testing-library/react-native";

jest.mock("@/services/recommendationService", () => ({
  createRecommendation: jest.fn(),
}));
jest.mock("@/services/imageService", () => ({ pickPhotos: jest.fn() }));
// Les notifications sont envoyées en arrière-plan : testées séparément
jest.mock("@/services/postNotificationService", () => ({
  notifyNewRecommendation: jest.fn(() => Promise.resolve(0)),
}));
jest.mock("@/services/locationService", () => ({
  ...jest.requireActual("@/services/locationService"),
  getCurrentLocation: jest.fn(),
}));

const USER: UserProfile = {
  id: "u1",
  name: "Costa",
  email: "c@x.be",
  initial: "C",
  photoUrl: null,
};

// Remplit le formulaire avec des valeurs valides
async function fillValidForm(result: {
  current: ReturnType<typeof useAddRecommendation>;
}) {
  await act(async () => {
    result.current.actions.setRestaurantName("  Pizzeria Roma ");
    result.current.actions.setDescription("Great pasta and friendly staff.");
    result.current.actions.setRating(5);
  });
}

afterEach(() => jest.clearAllMocks());

describe("useAddRecommendation - submit", () => {
  it("blocks an invalid form and shows the field errors", async () => {
    const { result } = await renderHook(() =>
      useAddRecommendation({ user: USER, networkId: "public-abc", networkName: "HELB" }),
    );

    let outcome;
    await act(async () => {
      outcome = await result.current.actions.submit();
    });

    expect(outcome).toMatchObject({ ok: false });
    expect(createRecommendation).not.toHaveBeenCalled();
    expect(Object.keys(result.current.errors).sort()).toEqual([
      "description",
      "rating",
      "restaurantName",
    ]);
  });

  it("refuses to publish without a Wi-Fi network", async () => {
    const { result } = await renderHook(() =>
      useAddRecommendation({ user: USER, networkId: null, networkName: null }),
    );
    await fillValidForm(result);

    let outcome;
    await act(async () => {
      outcome = await result.current.actions.submit();
    });

    expect(outcome).toMatchObject({
      ok: false,
      message: expect.stringContaining("Wi-Fi"),
    });
    expect(createRecommendation).not.toHaveBeenCalled();
  });

  it("refuses to publish when nobody is logged in", async () => {
    const { result } = await renderHook(() =>
      useAddRecommendation({ user: null, networkId: "public-abc", networkName: "HELB" }),
    );
    await fillValidForm(result);

    let outcome;
    await act(async () => {
      outcome = await result.current.actions.submit();
    });

    expect(outcome).toMatchObject({ ok: false });
    expect(createRecommendation).not.toHaveBeenCalled();
  });

  it("uses a default name when nobody could read the Wi-Fi name (iPhone)", async () => {
    (createRecommendation as jest.Mock).mockResolvedValue("new-id");
    const { result } = await renderHook(() =>
      useAddRecommendation({ user: USER, networkId: "public-abc", networkName: null }),
    );
    await fillValidForm(result);

    await act(async () => {
      await result.current.actions.submit();
    });

    expect(createRecommendation).toHaveBeenCalledWith(
      expect.objectContaining({ network: { ssid: "Wi-Fi community", id: "public-abc" } }),
    );
  });

  it("sends the recommendation linked to the Wi-Fi network, then resets the form", async () => {
    (createRecommendation as jest.Mock).mockResolvedValue("new-id");
    const { result } = await renderHook(() =>
      useAddRecommendation({ user: USER, networkId: "public-abc", networkName: "HELB Campus" }),
    );
    await fillValidForm(result);

    let outcome;
    await act(async () => {
      outcome = await result.current.actions.submit();
    });

    expect(outcome).toEqual({ ok: true });
    expect(createRecommendation).toHaveBeenCalledWith({
      restaurantId: "pizzeria-roma",
      restaurantName: "Pizzeria Roma",
      description: "Great pasta and friendly staff.",
      imageUrls: [],
      rating: 5,
      network: { ssid: "HELB Campus", id: "public-abc" },
      location: { latitude: null, longitude: null, address: "" },
      author: { id: "u1", name: "Costa", avatarUrl: null },
    });
    expect(result.current.values.restaurantName).toBe("");
    expect(result.current.values.rating).toBe(0);
  });

  it("returns the error message when saving fails and keeps what the user typed", async () => {
    (createRecommendation as jest.Mock).mockRejectedValue(
      new Error("Could not reach the server."),
    );
    const { result } = await renderHook(() =>
      useAddRecommendation({ user: USER, networkId: "public-abc", networkName: "HELB" }),
    );
    await fillValidForm(result);

    let outcome;
    await act(async () => {
      outcome = await result.current.actions.submit();
    });

    expect(outcome).toEqual({
      ok: false,
      message: "Could not reach the server.",
    });
    expect(result.current.values.restaurantName).toBe("  Pizzeria Roma ");
    expect(result.current.status.isSubmitting).toBe(false);
  });
});

describe("useAddRecommendation - photos and location", () => {
  it("never keeps more than the maximum number of photos", async () => {
    (pickPhotos as jest.Mock).mockResolvedValue(["a", "b", "c", "d", "e"]);
    const { result } = await renderHook(() =>
      useAddRecommendation({ user: USER, networkId: "public-abc", networkName: "HELB" }),
    );

    await act(async () => {
      await result.current.actions.addPhotos();
    });

    expect(result.current.values.photos).toHaveLength(MAX_PHOTOS);
  });

  it("removes a photo by position", async () => {
    (pickPhotos as jest.Mock).mockResolvedValue(["a", "b"]);
    const { result } = await renderHook(() =>
      useAddRecommendation({ user: USER, networkId: "public-abc", networkName: "HELB" }),
    );
    await act(async () => {
      await result.current.actions.addPhotos();
    });

    await act(async () => result.current.actions.removePhoto(0));

    expect(result.current.values.photos).toEqual(["b"]);
  });

  it("fills the address and GPS position from the current location", async () => {
    (getCurrentLocation as jest.Mock).mockResolvedValue({
      latitude: 50.8,
      longitude: 4.3,
      address: "Rue Neuve 1",
    });
    const { result } = await renderHook(() =>
      useAddRecommendation({ user: USER, networkId: "public-abc", networkName: "HELB" }),
    );

    let message;
    await act(async () => {
      message = await result.current.actions.fillCurrentLocation();
    });

    expect(message).toBeNull();
    expect(result.current.values.location).toEqual({
      latitude: 50.8,
      longitude: 4.3,
      address: "Rue Neuve 1",
    });
  });

  it("drops the GPS position when the address is edited by hand", async () => {
    (getCurrentLocation as jest.Mock).mockResolvedValue({
      latitude: 50.8,
      longitude: 4.3,
      address: "Rue Neuve 1",
    });
    const { result } = await renderHook(() =>
      useAddRecommendation({ user: USER, networkId: "public-abc", networkName: "HELB" }),
    );
    await act(async () => {
      await result.current.actions.fillCurrentLocation();
    });

    await act(async () => result.current.actions.changeAddress("Rue Neuve 2"));

    expect(result.current.values.location).toEqual({
      latitude: null,
      longitude: null,
      address: "Rue Neuve 2",
    });
  });

  it("returns the message and the reason when the location permission is denied", async () => {
    (getCurrentLocation as jest.Mock).mockRejectedValue(
      new LocationError("Allow location access to use your current position.", "permission-denied"),
    );
    const { result } = await renderHook(() =>
      useAddRecommendation({ user: USER, networkId: "public-abc", networkName: "HELB" }),
    );

    let message;
    await act(async () => {
      message = await result.current.actions.fillCurrentLocation();
    });

    expect(message).toEqual({
      message: "Allow location access to use your current position.",
      reason: "permission-denied",
    });
  });

  it("returns a generic failure for unexpected errors", async () => {
    (getCurrentLocation as jest.Mock).mockRejectedValue(new Error("boom"));
    const { result } = await renderHook(() =>
      useAddRecommendation({ user: USER, networkId: "public-abc", networkName: "HELB" }),
    );

    let message;
    await act(async () => {
      message = await result.current.actions.fillCurrentLocation();
    });

    expect(message).toEqual({ message: "Could not get your position.", reason: "unavailable" });
  });
});
