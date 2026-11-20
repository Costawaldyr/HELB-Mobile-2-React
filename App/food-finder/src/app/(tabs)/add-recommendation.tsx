import NetworkCard from "@/components/Cards/NetworkCard";
import {
  DescriptionInput,
  ImagePicker,
  LocationPicker,
  RatingPicker,
  RestaurantNameInput,
  SubmitButton,
} from "@/components/RecommendationForm";
import ScreenContainer from "@/components/ScreenContainer";
import ScreenHeader from "@/components/ScreenHeader";
import { useAddRecommendation } from "@/hooks/useAddRecommendation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useNetwork } from "@/hooks/useNetwork";
import { useNetworkName } from "@/hooks/useNetworkName";
import { router } from "expo-router";
import { Alert } from "react-native";

export default function AddRecommendationScreen() {
  const user = useCurrentUser();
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
      Alert.alert("Could not publish", result.message);
      return;
    }

    Alert.alert(
      "Thank you!",
      "People on this Wi-Fi network can now see your recommendation.",
      [
        { text: "Stay here" },
        {
          text: "See my recommendations",
          onPress: () => router.navigate("/my-recommendation"),
        },
      ],
    );
  }

  async function handleAddPhotos() {
    const message = await actions.addPhotos();
    if (message) Alert.alert("Photo", message);
  }

  async function handleUseLocation() {
    const message = await actions.fillCurrentLocation();
    if (message) Alert.alert("Location", message);
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        title="New recommendation"
        subtitle="Share a good address with the people on your Wi-Fi network."
      />

      <NetworkCard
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
