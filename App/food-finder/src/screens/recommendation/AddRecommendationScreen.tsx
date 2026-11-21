import NetworkStatusBanner from "@/components/network/NetworkStatusBanner";
import {
  DescriptionInput,
  ImagePicker,
  LocationPicker,
  RatingPicker,
  RestaurantNameInput,
  SubmitButton,
} from "@/components/recommendation/form";
import ScreenContainer from "@/components/common/ScreenContainer";
import AppHeader from "@/components/common/AppHeader";
import { useToast } from "@/components/feedback/ToastProvider";
import { useAddRecommendation } from "@/hooks/useAddRecommendation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useNetwork } from "@/hooks/useNetwork";
import { useNetworkName } from "@/hooks/useNetworkName";
import { router } from "expo-router";
import { Alert, Linking } from "react-native";

export default function AddRecommendationScreen() {
  const user = useCurrentUser();
  const toast = useToast();
  const { network } = useNetwork();
  const networkId = network?.id ?? null;
  const { name: networkName } = useNetworkName(network, user?.id ?? null);

  const { values, errors, status, actions } = useAddRecommendation({
    user,
    networkId,
    networkName,
  });

  async function handleSubmit() {
    const result = await actions.submit();

    if (!result.ok) {
      toast.show(result.message, "error");
      return;
    }

    // Retour clair et non bloquant, puis l'utilisateur voit sa reco dans le fil
    toast.show("Published. People on this Wi-Fi can now see it.", "success");
    router.navigate("/");
  }

  async function handleAddPhotos() {
    const message = await actions.addPhotos();
    if (message) toast.show(message, "error");
  }

  async function handleUseLocation() {
    const failure = await actions.fillCurrentLocation();
    if (!failure) {
      toast.show("Address filled with your current position.", "success");
      return;
    }
    // Permission bloquée ou localisation coupée : seule l'app Réglages peut régler le problème
    if (failure.reason === "permission-blocked" || failure.reason === "services-disabled") {
      Alert.alert("Location unavailable", failure.message, [
        { text: "Cancel", style: "cancel" },
        { text: "Open Settings", onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    toast.show(failure.message, "error");
  }

  return (
    <ScreenContainer header={<AppHeader title="New recommendation" />}>

      <NetworkStatusBanner
        connected={network?.isWifi ?? false}
        ssid={networkName}
        message={network?.message}
      />

      <RestaurantNameInput
        value={values.restaurantName}
        onChangeText={actions.setRestaurantName}
        error={errors.restaurantName}
      />

      <RatingPicker
        value={values.rating}
        onChange={actions.setRating}
        error={errors.rating}
      />

      <DescriptionInput
        value={values.description}
        onChangeText={actions.setDescription}
        error={errors.description}
      />

      <ImagePicker
        photos={values.photos}
        isLoading={status.isPickingPhotos}
        onAdd={handleAddPhotos}
        onRemove={actions.removePhoto}
      />

      <LocationPicker
        address={values.location.address}
        hasCoordinates={values.location.latitude !== null}
        isLocating={status.isLocating}
        onChangeAddress={actions.changeAddress}
        onUseCurrentLocation={handleUseLocation}
      />

      <SubmitButton
        loading={status.isSubmitting}
        disabled={!networkId}
        onPress={handleSubmit}
      />
    </ScreenContainer>
  );
}
