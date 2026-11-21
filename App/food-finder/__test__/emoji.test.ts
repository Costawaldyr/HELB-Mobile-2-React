import { splitEmoji } from "@/utils/emoji";

describe("splitEmoji", () => {
  it("separates emojis from text so they can use the system font", () => {
    expect(splitEmoji("Trying it tomorrow 😋")).toEqual([
      { text: "Trying it tomorrow ", isEmoji: false },
      { text: "😋", isEmoji: true },
    ]);
  });

  it("keeps composed emojis together (heart + variation selector)", () => {
    expect(splitEmoji("I ❤️ it")).toEqual([
      { text: "I ", isEmoji: false },
      { text: "❤️", isEmoji: true },
      { text: " it", isEmoji: false },
    ]);
  });

  it("leaves text without emoji untouched", () => {
    expect(splitEmoji("Crêpe & café")).toEqual([{ text: "Crêpe & café", isEmoji: false }]);
  });
});
