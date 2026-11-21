import MemberList from "@/components/community/MemberList";
import { filterMembers, filterRestaurants } from "@/utils/communityFilters";
import type { GraphMember, GraphRestaurant } from "@/utils/networkGraph";
import { fireEvent, render, screen } from "@testing-library/react-native";

function member(id: string, name: string): GraphMember {
  return { id, name, photoUrl: null, platform: null, isActive: false, recommendationCount: 1 };
}

const MEMBERS = ["Chloé B.", "Lucas C.", "Sofia D.", "Noah F.", "Inès G."].map((name, index) => member(`m${index}`, name));

describe("community filters", () => {
  it("finds a member without caring about accents or case", () => {
    expect(filterMembers(MEMBERS, "chloe").map((item) => item.name)).toEqual(["Chloé B."]);
  });

  it("finds a restaurant by name", () => {
    const restaurants = [
      { restaurantId: "a", name: "Sushi Kaze" },
      { restaurantId: "b", name: "Trattoria Luna" },
    ] as GraphRestaurant[];
    expect(filterRestaurants(restaurants, "sushi").map((item) => item.restaurantId)).toEqual(["a"]);
  });
});

describe("MemberList preview", () => {
  it("shows only the first 3 members and a button to see them all", async () => {
    const onSeeAll = jest.fn();
    await render(
      <MemberList members={MEMBERS} colors={new Map()} onMemberPress={jest.fn()} limit={3} onSeeAll={onSeeAll} />,
    );

    expect(screen.getByText("Sofia D.")).toBeOnTheScreen();
    expect(screen.queryByText("Noah F.")).toBeNull();

    await fireEvent.press(screen.getByText("See all 5 members"));
    expect(onSeeAll).toHaveBeenCalled();
  });

  it("shows everything without a limit (full page)", async () => {
    await render(<MemberList members={MEMBERS} colors={new Map()} onMemberPress={jest.fn()} />);
    expect(screen.getByText("Inès G.")).toBeOnTheScreen();
    expect(screen.queryByText(/See all/)).toBeNull();
  });
});
