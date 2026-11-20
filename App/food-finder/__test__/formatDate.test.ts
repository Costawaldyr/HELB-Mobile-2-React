import { formatRelativeDate } from "@/utils/formatDate";

const NOW = new Date("2026-10-18T12:00:00Z");

function minutesAgo(minutes: number): string {
  return new Date(NOW.getTime() - minutes * 60 * 1000).toISOString();
}

describe("formatRelativeDate", () => {
  it.each([
    [0, "Just now"],
    [5, "5 min ago"],
    [59, "59 min ago"],
    [60, "1 h ago"],
    [180, "3 h ago"],
    [60 * 24, "Yesterday"],
    [60 * 24 * 4, "4 days ago"],
  ])("%p minutes ago -> %p", (minutes, expected) => {
    expect(formatRelativeDate(minutesAgo(minutes), NOW)).toBe(expected);
  });

  it("falls back to a real date after a week", () => {
    expect(formatRelativeDate(minutesAgo(60 * 24 * 10), NOW)).toBe(
      "8 Oct 2026",
    );
  });

  it("returns an empty string for an invalid date", () => {
    expect(formatRelativeDate("not a date", NOW)).toBe("");
  });
});
