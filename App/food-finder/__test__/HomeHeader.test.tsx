import HomeHeader from "@/components/home/HomeHeader";
import { fireEvent, render, screen } from "@testing-library/react-native";

describe("HomeHeader", () => {
  it("shows the notification count and opens the notification drawer", async () => {
    const onNotificationPress = jest.fn();
    await render(
      <HomeHeader unreadCount={3} onNotificationPress={onNotificationPress} />,
    );

    expect(screen.getByText("3")).toBeOnTheScreen();
    await fireEvent.press(screen.getByLabelText("Notifications, 3 unread"));

    expect(onNotificationPress).toHaveBeenCalledTimes(1);
  });
});
