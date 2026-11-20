import { formatAddress } from "@/utils/formatAddress";
import { buildMapsUrl } from "@/utils/maps";

describe("formatAddress", () => {
  it("joins street, number, postal code and city", () => {
    expect(
      formatAddress({
        street: "Rue de la Loi",
        streetNumber: "16",
        postalCode: "1000",
        city: "Brussels",
      }),
    ).toBe("Rue de la Loi 16, 1000 Brussels");
  });

  it("ignores missing parts", () => {
    expect(formatAddress({ street: "Rue Neuve", city: "Brussels" })).toBe(
      "Rue Neuve, Brussels",
    );
  });

  it("returns an empty string when nothing is known", () => {
    expect(formatAddress(undefined)).toBe("");
  });
});

describe("buildMapsUrl", () => {
  it("prefers GPS coordinates", () => {
    expect(
      buildMapsUrl({ latitude: 50.8, longitude: 4.3, address: "Somewhere" }),
    ).toBe("https://www.google.com/maps/search/?api=1&query=50.8,4.3");
  });

  it("falls back to the encoded address", () => {
    expect(
      buildMapsUrl({ latitude: null, longitude: null, address: "Rue Neuve 1" }),
    ).toBe("https://www.google.com/maps/search/?api=1&query=Rue%20Neuve%201");
  });

  it("returns null when there is no location at all", () => {
    expect(
      buildMapsUrl({ latitude: null, longitude: null, address: "  " }),
    ).toBeNull();
  });
});
