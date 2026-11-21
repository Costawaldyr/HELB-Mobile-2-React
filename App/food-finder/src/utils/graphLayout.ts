import { HELB_ARC_COLORS } from "@/constants/theme";
import { isCommonRestaurant, type GraphMember, type GraphRestaurant, type NetworkGraph } from "@/utils/networkGraph";

// Au-delà, le dessin devient illisible sur un téléphone : le reste est dans les listes
export const MAX_GRAPH_MEMBERS = 8;
export const MAX_GRAPH_RESTAURANTS = 12;

// Rayons des deux cercles, en proportion de la taille du dessin
const MEMBER_RING_RATIO = 0.24;
const RESTAURANT_RING_RATIO = 0.4;
// On commence en haut du cercle (-90°) plutôt qu'à droite
const START_ANGLE = -Math.PI / 2;
// Écart minimal souhaité entre deux restaurants voisins (environ 34°), pour que les noms ne se chevauchent pas
const MIN_RESTAURANT_GAP = Math.PI / 5.3;
const FULL_TURN = 2 * Math.PI;

export type Point = { x: number; y: number };
// color : couleur du membre (arcs du logo HELB) ; ses liens et ses restaurants la reprennent
export type PlacedMember = Point & { member: GraphMember; angle: number; color: string };
export type PlacedRestaurant = Point & { restaurant: GraphRestaurant; inCommon: boolean; color: string };
export type Edge = { from: Point; to: Point; inCommon: boolean; color: string };

// Couleur du n-ième membre : on fait le tour des 4 couleurs du logo HELB
export function memberColor(index: number): string {
  return HELB_ARC_COLORS[index % HELB_ARC_COLORS.length];
}

// Couleur de chaque membre, dans l'ordre du graphe (mêmes couleurs dans le dessin et les listes)
export function memberColors(members: GraphMember[]): Map<string, string> {
  return new Map(members.map((member, index) => [member.id, memberColor(index)]));
}

export type GraphLayout = {
  size: number;
  center: Point;
  // Rayons des deux cercles (dessinés en pointillés comme repères)
  memberRadius: number;
  restaurantRadius: number;
  members: PlacedMember[];
  restaurants: PlacedRestaurant[];
  // Lignes membre → restaurant recommandé
  links: Edge[];
};

function pointOnCircle(center: Point, radius: number, angle: number): Point {
  return { x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) };
}

function evenAngle(index: number, count: number): number {
  return START_ANGLE + (2 * Math.PI * index) / Math.max(count, 1);
}

// Moyenne d'angles (moyenne des vecteurs), pour placer un restaurant près de ses membres
function meanAngle(angles: number[]): number {
  const x = angles.reduce((sum, angle) => sum + Math.cos(angle), 0);
  const y = angles.reduce((sum, angle) => sum + Math.sin(angle), 0);
  return Math.atan2(y, x);
}

// Place les restaurants le plus près possible de l'angle voulu (celui de leurs membres)
// tout en gardant un écart minimal entre voisins. Les angles reçus doivent être triés.
//  1. on pousse chaque restaurant pour respecter l'écart avec le précédent ;
//  2. on décale tout le groupe pour qu'il reste centré sur les angles voulus.
// S'il y a trop de restaurants pour respecter l'écart, on les répartit régulièrement.
export function spreadAngles(wantedAngles: number[]): number[] {
  const count = wantedAngles.length;
  if (count === 0) return [];
  const gap = Math.min(MIN_RESTAURANT_GAP, FULL_TURN / count);

  const placed = [...wantedAngles];
  for (let index = 1; index < count; index += 1) {
    placed[index] = Math.max(placed[index], placed[index - 1] + gap);
  }
  const shift =
    placed.reduce((sum, angle, index) => sum + (angle - wantedAngles[index]), 0) / count;
  const centered = placed.map((angle) => angle - shift);

  // Le premier et le dernier sont aussi voisins sur le cercle
  const wrapGap = centered[0] + FULL_TURN - centered[count - 1];
  if (wrapGap < gap) {
    return wantedAngles.map((_, index) => centered[0] + (FULL_TURN * index) / count);
  }
  return centered;
}

// Calcule la position de chaque nœud du graphe radial (sans rien dessiner).
// Chaque restaurant est placé à l'angle moyen des membres qui l'ont recommandé :
// il se retrouve juste derrière eux, les lignes sont courtes et ne traversent pas le centre.
export function layoutRadialGraph(graph: NetworkGraph, size: number): GraphLayout {
  const center = { x: size / 2, y: size / 2 };
  const memberRadius = size * MEMBER_RING_RATIO;
  const restaurantRadius = size * RESTAURANT_RING_RATIO;

  const visibleMembers = graph.members.slice(0, MAX_GRAPH_MEMBERS);
  const colors = memberColors(graph.members);
  const members: PlacedMember[] = visibleMembers.map((member, index) => {
    const angle = evenAngle(index, visibleMembers.length);
    return {
      ...pointOnCircle(center, memberRadius, angle),
      member,
      angle,
      color: colors.get(member.id) ?? memberColor(index),
    };
  });
  const memberById = new Map(members.map((placed) => [placed.member.id, placed]));

  const visibleRestaurants = graph.restaurants
    .slice(0, MAX_GRAPH_RESTAURANTS)
    .map((restaurant) => {
      const angles = restaurant.recommendedBy
        .map((member) => memberById.get(member.id)?.angle)
        .filter((angle): angle is number => angle !== undefined);
      return { restaurant, sortAngle: angles.length ? meanAngle(angles) : START_ANGLE };
    })
    .sort((a, b) => a.sortAngle - b.sortAngle);

  const restaurantAngles = spreadAngles(visibleRestaurants.map(({ sortAngle }) => sortAngle));
  const restaurants: PlacedRestaurant[] = visibleRestaurants.map(({ restaurant }, index) => ({
    ...pointOnCircle(center, restaurantRadius, restaurantAngles[index]),
    restaurant,
    inCommon: isCommonRestaurant(restaurant),
    // Couleur du premier membre visible qui l'a recommandé
    color: memberById.get(restaurant.recommendedBy[0]?.id ?? "")?.color ?? HELB_ARC_COLORS[0],
  }));

  const links: Edge[] = restaurants.flatMap((placed) =>
    placed.restaurant.recommendedBy
      .map((member) => memberById.get(member.id))
      .filter((member): member is PlacedMember => member !== undefined)
      .map((member) => ({ from: member, to: placed, inCommon: placed.inCommon, color: member.color })),
  );

  return { size, center, memberRadius, restaurantRadius, members, restaurants, links };
}
