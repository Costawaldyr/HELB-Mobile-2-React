import AppHeader from "@/components/common/AppHeader";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";

jest.mock("expo-router", () => ({ router: { back: jest.fn() } }));

describe("AppHeader", () => {
  it("shows the page title", async () => {
    await render(<AppHeader title="Community" />);
    expect(screen.getByText("Community")).toBeOnTheScreen();
    expect(screen.queryByLabelText("Back")).toBeNull();
  });

  it("goes back to the previous screen", async () => {
    await render(<AppHeader title="Community" showBack />);
    await fireEvent.press(screen.getByLabelText("Back"));
    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
