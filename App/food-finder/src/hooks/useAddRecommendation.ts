import { MAX_PHOTOS } from "@/constants/recommendation";
import { pickPhotos } from "@/services/imageService";
import { getCurrentLocation, LocationError, type LocationFailureReason } from "@/services/locationService";
import { notifyNewRecommendation } from "@/services/postNotificationService";
import { createRecommendation } from "@/services/recommendationService";
import { toRestaurantId } from "@/utils/restaurantId";
import type { RecommendationLocation, UserProfile } from "@/types/models";
import {
    hasErrors,
    validateRecommendation,
} from "@/utils/validateRecommendation";
import { useState } from "react";

type Params = {
  user: UserProfile | null;
  // Identifiant du réseau (hash de l'IP publique) ; null si pas de Wi-Fi
  networkId: string | null;
  // Nom lisible du Wi-Fi s'il est connu (voir useNetworkName)
  networkName: string | null;
};

// Résultat de submit : l'écran décide comment l'afficher (Alert, toast...)
export type SubmitResult = { ok: true } | { ok: false; message: string };

// Échec de "Use my current location" : message + raison (pour proposer les Réglages)
export type LocationFailure = { message: string; reason: LocationFailureReason };

const EMPTY_LOCATION: RecommendationLocation = {
  latitude: null,
  longitude: null,
  address: "",
};

// Toute la logique du formulaire "Add recommendation" : état, validation, envoi.
// L'écran ne fait qu'afficher les composants avec ce que ce hook renvoie.
// Nom enregistré quand personne n'a encore pu lire le SSID de ce réseau
const DEFAULT_NETWORK_NAME = "Wi-Fi community";

export function useAddRecommendation({ user, networkId, networkName }: Params) {
  const [restaurantName, setRestaurantName] = useState("");
  const [description, setDescription] = useState("");
  const [rating, setRating] = useState(0);
  const [photos, setPhotos] = useState<string[]>([]);
  const [location, setLocation] =
    useState<RecommendationLocation>(EMPTY_LOCATION);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isPickingPhotos, setIsPickingPhotos] = useState(false);
  // Les erreurs de champs n'apparaissent qu'après une 1re tentative d'envoi
  const [showErrors, setShowErrors] = useState(false);

  const errors = showErrors
    ? validateRecommendation({ restaurantName, description, rating })
    : {};

  // Taper une adresse à la main supprime les coordonnées GPS (elles ne correspondraient plus)
  function changeAddress(address: string) {
    setLocation({ latitude: null, longitude: null, address });
  }

  async function addPhotos(): Promise<string | null> {
    setIsPickingPhotos(true);
    try {
      const picked = await pickPhotos(MAX_PHOTOS - photos.length);
      setPhotos((current) => [...current, ...picked].slice(0, MAX_PHOTOS));
      return null;
    } catch {
      return "Could not load the photo. Please try again.";
    } finally {
      setIsPickingPhotos(false);
    }
  }

  function removePhoto(index: number) {
    setPhotos((current) => current.filter((_, i) => i !== index));
  }

  // Renvoie l'échec à afficher, ou null si la position a été remplie
  async function fillCurrentLocation(): Promise<LocationFailure | null> {
    setIsLocating(true);
    try {
      setLocation(await getCurrentLocation());
      return null;
    } catch (error) {
      if (error instanceof LocationError) {
        return { message: error.message, reason: error.reason };
      }
      return { message: "Could not get your position.", reason: "unavailable" };
    } finally {
      setIsLocating(false);
    }
  }

  function reset() {
    setRestaurantName("");
    setDescription("");
    setRating(0);
    setPhotos([]);
    setLocation(EMPTY_LOCATION);
    setShowErrors(false);
  }

  async function submit(): Promise<SubmitResult> {
    setShowErrors(true);

    if (
      hasErrors(validateRecommendation({ restaurantName, description, rating }))
    ) {
      return { ok: false, message: "Please fix the highlighted fields." };
    }

    if (!user) {
      return { ok: false, message: "You must be logged in." };
    }

    if (!networkId) {
      return {
        ok: false,
        message: "Connect to a Wi-Fi network to share a recommendation.",
      };
    }

    setIsSubmitting(true);
    try {
      const address = location.address.trim();
      const restaurantId = toRestaurantId(restaurantName.trim(), address);
      const recommendationId = await createRecommendation({
        restaurantId,
        restaurantName: restaurantName.trim(),
        description: description.trim(),
        imageUrls: photos,
        rating,
        network: { ssid: networkName ?? DEFAULT_NETWORK_NAME, id: networkId },
        location: { ...location, address },
        author: { id: user.id, name: user.name, avatarUrl: user.photoUrl },
      });
      // Prévenir le réseau et les personnes qui aiment ce restaurant, sans faire attendre
      // l'utilisateur : un échec ici ne doit pas annuler la publication.
      notifyNewRecommendation(
        { id: recommendationId, restaurantId, restaurantName: restaurantName.trim(), networkId },
        user,
      ).catch(() => undefined);
      reset();
      return { ok: true };
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not publish. Try again.";
      return { ok: false, message };
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    values: { restaurantName, description, rating, photos, location },
    errors,
    status: { isSubmitting, isLocating, isPickingPhotos },
    actions: {
      setRestaurantName,
      setDescription,
      setRating,
      changeAddress,
      addPhotos,
      removePhoto,
      fillCurrentLocation,
      submit,
    },
  };
}
