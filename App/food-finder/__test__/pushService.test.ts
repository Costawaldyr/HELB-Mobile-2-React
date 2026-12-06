import { ANDROID_CHANNEL_ID, buildExpoMessages } from "@/services/pushService";

jest.mock("firebase/firestore", () => ({}));

describe("buildExpoMessages", () => {
  const tokens = new Map([["alice", ["ExponentPushToken[alice]"]]]);

  it("builds an Expo push message with sound, Android channel and the recommendation to open", () => {
    expect(
      buildExpoMessages(
        [{ recipientId: "alice", title: "Bob", body: 'liked your recommendation "Roma"', recommendationId: "r1" }],
        tokens,
      ),
    ).toEqual([
      {
        to: "ExponentPushToken[alice]",
        title: "Bob",
        body: 'liked your recommendation "Roma"',
        sound: "default",
        priority: "high",
        channelId: ANDROID_CHANNEL_ID,
        data: { recommendationId: "r1" },
      },
    ]);
  });

  it("addresses both phones linked to the same account", () => {
    const iosToken = "ExponentPushToken[ios]";
    const androidToken = "ExponentPushToken[android]";
    const messages = buildExpoMessages(
      [{ recipientId: "alice", title: "Bob", body: "x", recommendationId: "r1" }],
      new Map([["alice", [iosToken, androidToken]]]),
    );

    expect(messages.map((message) => message.to)).toEqual([iosToken, androidToken]);
  });

  it("skips people who did not enable push notifications", () => {
    expect(
      buildExpoMessages([{ recipientId: "carol", title: "Bob", body: "x", recommendationId: "r1" }], tokens),
    ).toEqual([]);
  });
});
