// Supprime les données de démo créées par seedDemoData.mjs :
// recommandations (et leurs compteurs de restaurant), membres du réseau, comptes fictifs.
//
// Limite : les règles de sécurité interdisent de supprimer un commentaire. Les commentaires
// des posts de démo restent dans des sous-collections orphelines (invisibles dans l'app).
// Les fiches "restaurants" restent aussi, avec 0 avis (suppression interdite par les règles).
import { existsSync, readFileSync, unlinkSync } from "node:fs";
import { deleteUser, signInWithEmailAndPassword } from "firebase/auth";
import { deleteDoc, doc, increment, runTransaction, serverTimestamp } from "firebase/firestore";
import { initFirebase, MANIFEST_PATH } from "./firebaseClient.mjs";

async function deleteRecommendation(db, recommendationId) {
  const recommendationRef = doc(db, "recommendations", recommendationId);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(recommendationRef);
    if (!snapshot.exists()) return;
    const data = snapshot.data();
    const restaurantRef = doc(db, "restaurants", data.restaurantId);
    const restaurant = await transaction.get(restaurantRef);
    if (restaurant.exists() && Number(restaurant.data().reviewCount) > 0) {
      transaction.update(restaurantRef, {
        reviewCount: increment(-1),
        ratingSum: increment(-Number(data.rating)),
        updatedAt: serverTimestamp(),
      });
    }
    transaction.delete(recommendationRef);
  });
}

async function main() {
  if (!existsSync(MANIFEST_PATH)) {
    console.log("No demo data to clean.");
    return;
  }
  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
  const { auth, db } = initFirebase();

  for (const account of manifest.accounts) {
    const { user } = await signInWithEmailAndPassword(auth, account.email, manifest.password);
    for (const recommendation of manifest.recommendations.filter((item) => item.authorId === user.uid)) {
      await deleteRecommendation(db, recommendation.id);
    }
    if (manifest.networkId) {
      await deleteDoc(doc(db, "networkMembers", `${manifest.networkId}_${user.uid}`));
    }
    console.log(`✓ ${account.name}`);
    await deleteUser(user);
  }
  unlinkSync(MANIFEST_PATH);
  console.log("Demo data removed.");
  process.exit(0);
}

main().catch((error) => {
  console.error("Clean failed:", error.message);
  process.exit(1);
});
