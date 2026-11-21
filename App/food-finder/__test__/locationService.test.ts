import { getCurrentLocation, LocationError } from "@/services/locationService";
import * as Location from "expo-location";
import { Platform } from "react-native";

// expo-location est natif : on simule chaque situation (permission, GPS coupé, intérieur…)
jest.mock("expo-location", () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  enableNetworkProviderAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
}));

const mocked = Location as jest.Mocked<typeof Location>;
const POSITION = { coords: { latitude: 50.84123, longitude: 4.35678 } } as Location.LocationObject;

function givenEverythingWorks() {
  mocked.requestForegroundPermissionsAsync.mockResolvedValue({ granted: true, canAskAgain: true } as never);
  mocked.hasServicesEnabledAsync.mockResolvedValue(true);
  mocked.getCurrentPositionAsync.mockResolvedValue(POSITION);
  mocked.reverseGeocodeAsync.mockResolvedValue([
    { street: "Rue Neuve", streetNumber: "1", postalCode: "1000", city: "Brussels" } as never,
  ]);
}

async function failureOf(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    return error as LocationError;
  }
  throw new Error("expected a failure");
}

beforeEach(() => {
  jest.clearAllMocks();
  givenEverythingWorks();
});

describe("getCurrentLocation", () => {
  it("returns the position and a readable address", async () => {
    await expect(getCurrentLocation()).resolves.toEqual({
      latitude: 50.84123,
      longitude: 4.35678,
      address: "Rue Neuve 1, 1000 Brussels",
    });
  });

  it("says when the permission is blocked for good (Settings needed)", async () => {
    mocked.requestForegroundPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: false } as never);
    expect((await failureOf(getCurrentLocation())).reason).toBe("permission-blocked");
  });

  it("says when location services are turned off", async () => {
    Platform.OS = "ios";
    mocked.hasServicesEnabledAsync.mockResolvedValue(false);
    expect((await failureOf(getCurrentLocation())).reason).toBe("services-disabled");
  });

  it("asks Android to turn on location before giving up", async () => {
    Platform.OS = "android";
    mocked.hasServicesEnabledAsync.mockResolvedValue(false);
    mocked.enableNetworkProviderAsync.mockResolvedValue(undefined);

    await expect(getCurrentLocation()).resolves.toMatchObject({ latitude: 50.84123 });
    expect(mocked.enableNetworkProviderAsync).toHaveBeenCalled();
    Platform.OS = "ios";
  });

  it("falls back to the last known position when no fresh fix arrives", async () => {
    mocked.getCurrentPositionAsync.mockRejectedValue(new Error("no fix"));
    mocked.getLastKnownPositionAsync.mockResolvedValue(POSITION);

    await expect(getCurrentLocation()).resolves.toMatchObject({ longitude: 4.35678 });
  });

  it("fails with a clear reason when no position at all is available", async () => {
    mocked.getCurrentPositionAsync.mockRejectedValue(new Error("no fix"));
    mocked.getLastKnownPositionAsync.mockResolvedValue(null);
    expect((await failureOf(getCurrentLocation())).reason).toBe("unavailable");
  });

  it("uses the Android formatted address when detailed fields are empty", async () => {
    mocked.reverseGeocodeAsync.mockResolvedValue([{ formattedAddress: "Rue Neuve 1, 1000 Bruxelles" } as never]);
    await expect(getCurrentLocation()).resolves.toMatchObject({ address: "Rue Neuve 1, 1000 Bruxelles" });
  });

  it("shows the coordinates when the address lookup fails", async () => {
    mocked.reverseGeocodeAsync.mockRejectedValue(new Error("offline"));
    await expect(getCurrentLocation()).resolves.toMatchObject({ address: "50.84123, 4.35678" });
  });
});
