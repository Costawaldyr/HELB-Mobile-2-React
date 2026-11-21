import { layoutRadialGraph, MAX_GRAPH_MEMBERS, MAX_GRAPH_RESTAURANTS, memberColor, spreadAngles } from "@/utils/graphLayout";
import type { GraphMember, GraphRestaurant, NetworkGraph } from "@/utils/networkGraph";

// Le dessin du graphe dépend uniquement de ce calcul de positions
function member(id: string): GraphMember {
  return { id, name: id, photoUrl: null, platform: "ios", isActive: true, recommendationCount: 1 };
}

function restaurant(id: string, recommendedBy: GraphMember[]): GraphRestaurant {
  return { restaurantId: id, name: id, recommendedBy, averageRating: 4, latestRecommendationId: `r-${id}` };
}

function graph(members: GraphMember[], restaurants: GraphRestaurant[]): NetworkGraph {
  return { members, restaurants, activeCount: members.length, commonRestaurantCount: 0 };
}

const SIZE = 300;

describe("layoutRadialGraph", () => {
  it("keeps every node inside the drawing", () => {
    const alice = member("alice");
    const bob = member("bob");
    const layout = layoutRadialGraph(graph([alice, bob], [restaurant("roma", [alice, bob])]), SIZE);

    for (const node of [...layout.members, ...layout.restaurants]) {
      expect(node.x).toBeGreaterThanOrEqual(0);
      expect(node.x).toBeLessThanOrEqual(SIZE);
      expect(node.y).toBeGreaterThanOrEqual(0);
      expect(node.y).toBeLessThanOrEqual(SIZE);
    }
    expect(layout.center).toEqual({ x: SIZE / 2, y: SIZE / 2 });
  });

  it("draws one link per member who recommended a restaurant", () => {
    const alice = member("alice");
    const bob = member("bob");
    const layout = layoutRadialGraph(
      graph([alice, bob], [restaurant("roma", [alice, bob]), restaurant("sushi", [bob])]),
      SIZE,
    );

    expect(layout.links).toHaveLength(3);
    expect(layout.links.filter((link) => link.inCommon)).toHaveLength(2);
  });

  it("limits the number of nodes so the drawing stays readable", () => {
    const members = Array.from({ length: 20 }, (_, index) => member(`m${index}`));
    const restaurants = Array.from({ length: 30 }, (_, index) => restaurant(`r${index}`, [members[0]]));

    const layout = layoutRadialGraph(graph(members, restaurants), SIZE);

    expect(layout.members).toHaveLength(MAX_GRAPH_MEMBERS);
    expect(layout.restaurants).toHaveLength(MAX_GRAPH_RESTAURANTS);
  });

  it("places the first member at the top of the circle", () => {
    const layout = layoutRadialGraph(graph([member("alice")], []), SIZE);

    expect(layout.members[0].x).toBeCloseTo(SIZE / 2);
    expect(layout.members[0].y).toBeLessThan(SIZE / 2);
  });
});

describe("spreadAngles", () => {
  const GAP = Math.PI / 5.3;

  it("keeps a lone restaurant exactly behind its member", () => {
    expect(spreadAngles([1])).toEqual([1]);
  });

  it("pushes neighbours apart but keeps them centred on their member", () => {
    const [first, second] = spreadAngles([0, 0]);
    expect(second - first).toBeCloseTo(GAP);
    expect((first + second) / 2).toBeCloseTo(0);
  });

  it("spreads evenly when there are too many restaurants for the gap", () => {
    const angles = spreadAngles(Array.from({ length: 12 }, () => 0));
    expect(angles[1] - angles[0]).toBeCloseTo((2 * Math.PI) / 12);
  });
});

describe("member colours (HELB logo arcs)", () => {
  it("cycles through the 4 colours of the HELB logo", () => {
    expect(memberColor(0)).toBe("#1991CE");
    expect(memberColor(4)).toBe(memberColor(0));
  });

  it("gives a restaurant and its links the colour of the member who recommended it", () => {
    const alice = member("alice");
    const bob = member("bob");
    const layout = layoutRadialGraph(graph([alice, bob], [restaurant("sushi", [bob])]), SIZE);

    expect(layout.restaurants[0].color).toBe(memberColor(1));
    expect(layout.links[0].color).toBe(memberColor(1));
  });
});
