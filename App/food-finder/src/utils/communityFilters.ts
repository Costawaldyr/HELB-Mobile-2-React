import type { GraphMember, GraphRestaurant } from "@/utils/networkGraph";
import { toSlug } from "@/utils/restaurantId";

// Recherche insensible aux accents et à la casse ("chloe" trouve "Chloé B.")
function contains(text: string, query: string): boolean {
  const needle = toSlug(query);
  return !needle || toSlug(text).includes(needle);
}

export function filterRestaurants(restaurants: GraphRestaurant[], query: string): GraphRestaurant[] {
  return restaurants.filter((restaurant) => contains(restaurant.name, query));
}

export function filterMembers(members: GraphMember[], query: string): GraphMember[] {
  return members.filter((member) => contains(member.name, query));
}
