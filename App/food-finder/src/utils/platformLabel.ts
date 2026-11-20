import type { MemberPlatform, NetworkMember } from "@/services/networkPresenceService";

const PLATFORM_LABELS: Record<MemberPlatform, string> = {
  ios: "iPhone",
  android: "Android",
  unknown: "Unknown device",
};

export function platformLabel(platform: MemberPlatform): string {
  return PLATFORM_LABELS[platform];
}

// Nombre de membres par plateforme, ex. { ios: 2, android: 3, unknown: 0 }
export function countByPlatform(members: NetworkMember[]): Record<MemberPlatform, number> {
  const counts: Record<MemberPlatform, number> = { ios: 0, android: 0, unknown: 0 };
  for (const member of members) {
    counts[member.platform] += 1;
  }
  return counts;
}
