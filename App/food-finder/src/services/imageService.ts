import { PHOTO_MAX_WIDTH, PHOTO_QUALITY } from "@/constants/recommendation";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";

const DATA_URI_PREFIX = "data:image/jpeg;base64,";

// Réduit une photo (largeur max + compression JPEG) et la renvoie en data URI.
// Pourquoi : Firebase Storage demande un abonnement payant, alors qu'une photo
// réduite (~100 Ko) tient dans un document Firestore.
async function compressToDataUri(uri: string): Promise<string> {
  const context = ImageManipulator.ImageManipulator.manipulate(uri);
  context.resize({ width: PHOTO_MAX_WIDTH });

  const image = await context.renderAsync();
  const result = await image.saveAsync({
    base64: true,
    compress: PHOTO_QUALITY,
    format: ImageManipulator.SaveFormat.JPEG,
  });

  return `${DATA_URI_PREFIX}${result.base64}`;
}

// Ouvre la galerie et renvoie les photos choisies (déjà compressées).
// Tableau vide si l'utilisateur annule.
export async function pickPhotos(maxCount: number): Promise<string[]> {
  if (maxCount <= 0) {
    return [];
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: maxCount > 1,
    selectionLimit: maxCount,
    quality: 1,
  });

  if (result.canceled) {
    return [];
  }

  return Promise.all(
    result.assets
      .slice(0, maxCount)
      .map((asset) => compressToDataUri(asset.uri)),
  );
}
