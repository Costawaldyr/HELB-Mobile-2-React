import RatingPicker from "@/components/recommendation/form/RatingPicker";
import { fireEvent, render, screen } from "@testing-library/react-native";

describe("RatingPicker", () => {
  it("sends the number of the star that was pressed", async () => {
    const onChange = jest.fn();
    await render(<RatingPicker value={0} onChange={onChange} />);

    await fireEvent.press(screen.getByLabelText("4 stars"));

    expect(onChange).toHaveBeenCalledWith(4);
  });

  it("explains the chosen rating with words", async () => {
    await render(<RatingPicker value={5} onChange={jest.fn()} />);

    expect(screen.getByText("Excellent!")).toBeOnTheScreen();
  });

  it("invites the user to rate when nothing is chosen, and shows an error", async () => {
    await render(
      <RatingPicker value={0} onChange={jest.fn()} error="Choose a rating." />,
    );

    expect(screen.getByText("Tap a star to rate")).toBeOnTheScreen();
    expect(screen.getByText("Choose a rating.")).toBeOnTheScreen();
  });
});
