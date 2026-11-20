import type { NetworkMember } from "@/services/networkPresenceService";
import { countByPlatform, platformLabel } from "@/utils/platformLabel";

// Le POC Wi-Fi doit montrer des iPhone ET des Android sur le même réseau
function member(id: string, platform: NetworkMember["platform"]): NetworkMember {
  return { id, name: id, photoUrl: null, platform, lastSeenAt: 0 };
}

describe("countByPlatform", () => {
  it("counts iPhone and Android members separately", () => {
    const members = [member("a", "ios"), member("b", "android"), member("c", "ios")];
    expect(countByPlatform(members)).toEqual({ ios: 2, android: 1, unknown: 0 });
  });

  it("returns zeros for an empty network", () => {
    expect(countByPlatform([])).toEqual({ ios: 0, android: 0, unknown: 0 });
  });
});

describe("platformLabel", () => {
  it("gives a readable name", () => {
    expect(platformLabel("ios")).toBe("iPhone");
    expect(platformLabel("android")).toBe("Android");
  });
});
