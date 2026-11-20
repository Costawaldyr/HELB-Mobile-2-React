import HomeHeader from "@/components/HomeHeader";
import { fireEvent, render, screen } from "@testing-library/react-native";

describe("HomeHeader", () => {
  it("shows the notification count and opens the notification drawer", async () => {
    const onNotificationPress = jest.fn();
    await render(
      <HomeHeader unreadCount={3} onNotificationPress={onNotificationPress} />,
    );

    expect(screen.getByText("3")).toBeOnTheScreen();
    await fireEvent.press(screen.getByLabelText("3 notifications non lues"));

    expect(onNotificationPress).toHaveBeenCalledTimes(1);
  });
});
