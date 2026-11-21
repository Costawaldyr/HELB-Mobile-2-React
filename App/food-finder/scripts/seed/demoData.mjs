// Données FICTIVES pour la démo de FoodFinder (personnes, restaurants, avis inventés).
// Les noms de restaurants n'existent pas : on ne publie pas de faux avis sur de vrais commerces.
// Photos : Unsplash (licence Unsplash, utilisation gratuite) — https://unsplash.com/license

export const DEMO_EMAIL_DOMAIN = "foodfinder.test"; // domaine réservé : aucune vraie boîte mail

const FIRST_NAMES = [
  "Amina", "Lucas", "Sofia", "Noah", "Inès", "Hugo", "Léa", "Yanis", "Chloé", "Adam",
  "Emma", "Ilyes", "Manon", "Nathan", "Sarah", "Mehdi", "Julie", "Tom", "Zoé", "Rayan",
  "Camille", "Liam", "Nora", "Sami", "Lina", "Victor", "Maya", "Elias", "Clara", "Yasmine",
  "Louis", "Aya", "Arthur", "Salma", "Jules", "Eva", "Bilal", "Alice", "Théo", "Hana",
  "Malik", "Lou", "Ethan", "Rania", "Gabriel", "Jade", "Omar", "Anna", "Kenzo", "Lisa",
];
const LAST_INITIALS = "BCDFGHJKLMNPRSTVW";

// 50 utilisateurs fictifs : "Amina B.", e-mail demo.amina.b@foodfinder.test
export const DEMO_USERS = FIRST_NAMES.map((firstName, index) => {
  const initial = LAST_INITIALS[index % LAST_INITIALS.length];
  const slug = firstName.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  return {
    name: `${firstName} ${initial}.`,
    email: `demo.${slug}.${initial.toLowerCase()}${index}@${DEMO_EMAIL_DOMAIN}`,
  };
});

const photo = (id) => `https://images.unsplash.com/photo-${id}?w=900&q=70`;

// Restaurants inventés, adresses dans des rues réelles de Bruxelles (numéros fictifs)
export const DEMO_RESTAURANTS = [
  { name: "Trattoria Luna", address: "Rue du Midi 41, 1000 Bruxelles", kind: "italian", photos: ["1551183053-bf91a1d81141", "1473093295043-cdd812d0e601"] },
  { name: "Pizzeria Vesuvio Nova", address: "Chaussée d'Ixelles 120, 1050 Ixelles", kind: "pizza", photos: ["1565299624946-b28f40a0ae38", "1513104890138-7c749659a591", "1574071318508-1cdbab80d002"] },
  { name: "Sushi Kaze", address: "Rue Royale 88, 1000 Bruxelles", kind: "sushi", photos: ["1579871494447-9811cf80d66c", "1553621042-f6e147245754"] },
  { name: "Ramen Hikari", address: "Rue de Namur 23, 1000 Bruxelles", kind: "ramen", photos: ["1569718212165-3a8278d5f624"] },
  { name: "Le Petit Burger", address: "Place Flagey 7, 1050 Ixelles", kind: "burger", photos: ["1568901346375-23c9450c58cd", "1571091718767-18b5b1457add", "1550547660-d9450f859349"] },
  { name: "Green Bowl Café", address: "Avenue Louise 210, 1050 Ixelles", kind: "healthy", photos: ["1546069901-ba9599a7e63c", "1512621776951-a57141f2eefd", "1490645935967-10de6ba17061"] },
  { name: "La Brasserie du Parc", address: "Rue des Deux Tours 12, 1210 Saint-Josse-ten-Noode", kind: "brasserie", photos: ["1414235077428-338989a2e8c0", "1559339352-11d035aa65de"] },
  { name: "Steakhouse Atelier", address: "Boulevard Anspach 64, 1000 Bruxelles", kind: "steak", photos: ["1544025162-d76694265947", "1600891964092-4316c288032e"] },
  { name: "Taqueria Sol", address: "Rue Haute 150, 1000 Bruxelles", kind: "mexican", photos: ["1551504734-5ee1c4a1479b"] },
  { name: "Brunch Corner", address: "Rue Saint-Boniface 9, 1050 Ixelles", kind: "brunch", photos: ["1567620905732-2d1ec7ab7445", "1484723091739-30a097e8f929", "1482049016688-2d3e1b311543"] },
  { name: "Maison Douceur", address: "Rue du Bailli 33, 1050 Ixelles", kind: "dessert", photos: ["1565958011703-44f9829ba187", "1529042410759-befb1204b468"] },
  { name: "Grill Côté Jardin", address: "Rue Josaphat 77, 1030 Schaerbeek", kind: "grill", photos: ["1555939594-58d7cb561ad1", "1504674900247-0877df9cc836"] },
  { name: "Bistro Prigogine", address: "Rue Royale Sainte-Marie 15, 1030 Schaerbeek", kind: "bistro", photos: ["1517248135467-4c7edcad34c4", "1540189549336-e6e99c3679fe"] },
  { name: "Curry Lane", address: "Chaussée de Louvain 101, 1210 Saint-Josse-ten-Noode", kind: "indian", photos: ["1563379926898-05f4575a45d8"] },
  { name: "Le Comptoir Gourmand", address: "Rue Neuve 58, 1000 Bruxelles", kind: "bistro", photos: ["1552566626-52f8b828add9", "1555396273-367ea4eb4db5"] },
  { name: "Mezze Garden", address: "Rue de Flandre 44, 1000 Bruxelles", kind: "healthy", photos: ["1504754524776-8f4f37790ca0", "1540189549336-e6e99c3679fe"] },
].map((restaurant) => ({ ...restaurant, photos: restaurant.photos.map(photo) }));

// Avis selon le type de cuisine (choisis au hasard, puis note entre 3 et 5)
export const REVIEWS = {
  italian: ["Homemade pasta, generous portions and a lovely terrace.", "The carbonara is the real deal, no cream!", "Perfect for a quick lunch between two classes."],
  pizza: ["Thin crust, real mozzarella, cooked in a wood oven.", "Best margherita near campus, and good student prices.", "The truffle pizza is worth the wait."],
  sushi: ["Very fresh fish, the salmon nigiri melt in your mouth.", "Great lunch menu, fast service.", "Try the spicy tuna roll, amazing."],
  ramen: ["Rich tonkotsu broth, perfect on a rainy Brussels day.", "Generous bowls and friendly staff.", "The vegan ramen is surprisingly good."],
  burger: ["Juicy burger, crispy fries, homemade sauces.", "The cheddar bacon burger is a must.", "Good veggie option too!"],
  healthy: ["Fresh bowls, lots of choice, great for lunch.", "Healthy and tasty, the hummus is excellent.", "Nice place to study with a coffee."],
  brasserie: ["Classic Belgian dishes, the stoemp is great.", "Huge beer menu and good carbonnade.", "Friendly service, cosy atmosphere."],
  steak: ["Steak cooked exactly as asked, great fries.", "A bit pricey but worth it for a special night.", "The béarnaise sauce is homemade."],
  mexican: ["Real tacos al pastor, very tasty.", "Spicy salsa bar, nice and cheap.", "Good nachos to share with friends."],
  brunch: ["Fluffy pancakes and great coffee.", "Weekend brunch is busy but worth it.", "Avocado toast and eggs done right."],
  dessert: ["Best waffles and pastries in the area.", "The chocolate cake is incredible.", "Perfect stop for a sweet break."],
  grill: ["Nice grilled skewers and a sunny terrace.", "Generous mixed grill plate.", "Good value lunch formula."],
  bistro: ["Daily specials, everything homemade.", "Small menu but everything is good.", "Great place close to school for lunch."],
  indian: ["Butter chicken full of flavour, great naan.", "Spicy and authentic, good vegetarian choice.", "Cheap lunch menu for students."],
};

export const COMMENTS = [
  "Totally agree, went there last week!",
  "Thanks for the tip, trying it tomorrow 😋",
  "Is it expensive?",
  "Best place around campus honestly.",
  "Their dessert is also amazing.",
  "Do they have vegetarian options?",
  "Went with friends, we loved it!",
  "Service was a bit slow when I went, but food was great.",
  "Adding this to my list!",
  "+1, the portions are huge.",
  "Is it open on Sundays?",
  "Good recommendation, thanks!",
];
