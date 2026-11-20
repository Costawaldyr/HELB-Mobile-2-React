import { normalizeSsid } from "@/utils/ssid";

// normalizeSsid nettoie le nom du Wi-Fi lu sur Android avant de le partager
// aux autres membres du réseau (les iPhone ne peuvent pas le lire eux-mêmes).
describe("normalizeSsid", () => {
  it("keeps a normal name", () => {
    expect(normalizeSsid("HELB-Campus")).toBe("HELB-Campus");
  });

  it("removes surrounding quotes and spaces (Android)", () => {
    expect(normalizeSsid(' "HELB-Campus" ')).toBe("HELB-Campus");
  });

  it.each([
    null,
    undefined,
    "",
    "   ",
    "<unknown ssid>",
    "<UNKNOWN SSID>",
    "0x",
  ])("returns null for %p", (raw) => {
    expect(normalizeSsid(raw)).toBeNull();
  });
});
