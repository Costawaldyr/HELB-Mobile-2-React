// Crée des données de DÉMO dans Firebase : 50 comptes fictifs, leurs recommandations
// (avec photos), des likes et des commentaires, sur le réseau Wi-Fi de cet ordinateur.
//
//   npm run seed:demo     → crée les données (une seule fois)
//   npm run seed:clean    → supprime tout ce qui a été créé
//
// Le script utilise le SDK Firebase de l'app et RESPECTE les règles de sécurité :
// chaque compte fictif se connecte et n'écrit que ce que l'app lui permettrait d'écrire.
// Les comptes et les identifiants créés sont notés dans scripts/seed/.demo-accounts.json
// (ignoré par git, contient le mot de passe des comptes fictifs).
import { randomBytes, createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  increment,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
} from "firebase/firestore";
import { COMMENTS, DEMO_RESTAURANTS, DEMO_USERS, REVIEWS } from "./demoData.mjs";
import { initFirebase, MANIFEST_PATH } from "./firebaseClient.mjs";

const PUBLIC_IP_URL = "https://api.ipify.org?format=json";
const DAY_MS = 24 * 60 * 60 * 1000;
const POSTS_SPREAD_DAYS = 12; // les posts sont répartis sur les 12 derniers jours
const POPULAR_RESTAURANTS = 7; // les 7 premiers sont plus souvent recommandés ("In common")
const MAX_LIKES_PER_USER = 14;
const MAX_COMMENTS_PER_USER = 3;
const DEFAULT_NETWORK_NAME = "Wi-Fi community";

// --- Outils -----------------------------------------------------------------

// Hasard "reproductible" (même graine = mêmes données) : mulberry32
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const random = createRandom(2026);
const pick = (list) => list[Math.floor(random() * list.length)];
const between = (min, max) => min + Math.floor(random() * (max - min + 1));

// Même algorithme que src/utils/restaurantId.ts (copié ici car le script est en JavaScript)
function toRestaurantId(name, address) {
  const slug =
    name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "restaurant";
  const codes = address.match(/\b\d{4,5}\b/g);
  return codes ? `${slug}-${codes[codes.length - 1]}` : slug;
}

// Même identifiant de réseau que l'app : "public-" + SHA-256 de l'IP publique
async function currentNetworkId() {
  const response = await fetch(PUBLIC_IP_URL);
  const { ip } = await response.json();
  return `public-${createHash("sha256").update(ip.trim().toLowerCase()).digest("hex")}`;
}

function saveManifest(manifest) {
  writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
}

// --- Étapes ------------------------------------------------------------------

async function signInOrCreate(auth, user, password) {
  try {
    return (await signInWithEmailAndPassword(auth, user.email, password)).user;
  } catch {
    const created = (await createUserWithEmailAndPassword(auth, user.email, password)).user;
    await updateProfile(created, { displayName: user.name });
    return created;
  }
}

// Comme createRecommendation dans l'app : reco + compteurs du restaurant dans une transaction
async function publishRecommendation(db, author, restaurant, network, createdAt) {
  const restaurantId = toRestaurantId(restaurant.name, restaurant.address);
  const rating = between(3, 5);
  const recommendationRef = doc(collection(db, "recommendations"));
  const restaurantRef = doc(db, "restaurants", restaurantId);
  const photos = restaurant.photos.slice(0, between(1, restaurant.photos.length));

  await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(restaurantRef);
    if (existing.exists()) {
      transaction.update(restaurantRef, {
        reviewCount: increment(1),
        ratingSum: increment(rating),
        updatedAt: serverTimestamp(),
      });
    } else {
      transaction.set(restaurantRef, {
        name: restaurant.name,
        address: restaurant.address,
        reviewCount: 1,
        ratingSum: rating,
        updatedAt: serverTimestamp(),
      });
    }
    transaction.set(recommendationRef, {
      restaurantId,
      restaurantName: restaurant.name,
      description: pick(REVIEWS[restaurant.kind]),
      imageUrls: photos,
      rating,
      network,
      location: { latitude: null, longitude: null, address: restaurant.address },
      author: { id: author.uid, name: author.displayName, avatarUrl: null },
      likeCount: 0,
      likedBy: [],
      commentCount: 0,
      createdAt: Timestamp.fromDate(createdAt),
    });
  });
  return { id: recommendationRef.id, authorId: author.uid, createdAt: createdAt.toISOString() };
}

async function like(db, uid, recommendationId) {
  const ref = doc(db, "recommendations", recommendationId);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists() || (snapshot.data().likedBy ?? []).includes(uid)) return;
    transaction.update(ref, { likedBy: arrayUnion(uid), likeCount: increment(1) });
  });
}

async function comment(db, author, recommendation) {
  const recommendationRef = doc(db, "recommendations", recommendation.id);
  const batch = writeBatch(db);
  // Le commentaire arrive après le post (entre 1 h et 2 jours plus tard, sans dépasser maintenant)
  const after = new Date(recommendation.createdAt).getTime() + between(1, 48) * 60 * 60 * 1000;
  batch.set(doc(collection(recommendationRef, "comments")), {
    author: { id: author.uid, name: author.displayName, avatarUrl: null },
    message: pick(COMMENTS),
    likes: 0,
    likedBy: [],
    parentCommentId: null,
    createdAt: Timestamp.fromDate(new Date(Math.min(after, Date.now()))),
  });
  batch.update(recommendationRef, { commentCount: increment(1) });
  await batch.commit();
}

// --- Programme principal -----------------------------------------------------------

async function main() {
  const manifest = existsSync(MANIFEST_PATH)
    ? JSON.parse(readFileSync(MANIFEST_PATH, "utf8"))
    : { password: `${randomBytes(12).toString("base64url")}Aa1!`, accounts: [], recommendations: [] };
  if (manifest.recommendations.length > 0) {
    console.log("Demo data already exists. Run `npm run seed:clean` first to recreate it.");
    return;
  }

  const { auth, db } = initFirebase();
  const networkId = await currentNetworkId();
  manifest.networkId = networkId;
  console.log(`Network: ${networkId.slice(0, 19)}…`);
  let network = null;

  // Phase 1 : comptes + membre du réseau + 1 ou 2 recommandations chacun
  for (const demoUser of DEMO_USERS) {
    const user = await signInOrCreate(auth, demoUser, manifest.password);
    if (!network) {
      // Nom du Wi-Fi déjà partagé par un membre Android, sinon le nom par défaut de l'app
      const sharedName = (await getDoc(doc(db, "networks", networkId))).data()?.name;
      network = { id: networkId, ssid: sharedName ?? DEFAULT_NETWORK_NAME };
    }
    await setDoc(doc(db, "networkMembers", `${networkId}_${user.uid}`), {
      networkId,
      userId: user.uid,
      name: demoUser.name,
      lastSeen: serverTimestamp(),
    });
    manifest.accounts.push({ email: demoUser.email, uid: user.uid, name: demoUser.name });

    const postCount = between(1, 2);
    for (let index = 0; index < postCount; index += 1) {
      const restaurant = random() < 0.6
        ? DEMO_RESTAURANTS[between(0, POPULAR_RESTAURANTS - 1)]
        : pick(DEMO_RESTAURANTS);
      const createdAt = new Date(Date.now() - random() * POSTS_SPREAD_DAYS * DAY_MS);
      manifest.recommendations.push(await publishRecommendation(db, user, restaurant, network, createdAt));
    }
    saveManifest(manifest);
    await signOut(auth);
    console.log(`✓ ${demoUser.name}`);
  }

  // Phase 2 : likes et commentaires sur les posts des autres
  let likeCount = 0;
  let commentCount = 0;
  for (const account of manifest.accounts) {
    const user = await signInOrCreate(auth, account, manifest.password);
    const others = manifest.recommendations.filter((item) => item.authorId !== user.uid);
    const shuffled = [...others].sort(() => random() - 0.5);

    for (const recommendation of shuffled.slice(0, between(3, MAX_LIKES_PER_USER))) {
      await like(db, user.uid, recommendation.id);
      likeCount += 1;
    }
    for (const recommendation of shuffled.slice(0, between(0, MAX_COMMENTS_PER_USER))) {
      await comment(db, user, recommendation);
      commentCount += 1;
    }
    await signOut(auth);
  }

  console.log(
    `Done: ${manifest.accounts.length} users, ${manifest.recommendations.length} recommendations, ` +
      `${likeCount} likes, ${commentCount} comments.`,
  );
  process.exit(0);
}

main().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
