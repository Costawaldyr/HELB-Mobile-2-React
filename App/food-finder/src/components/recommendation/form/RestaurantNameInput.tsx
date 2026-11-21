import FormInput from "@/components/recommendation/form/FormInput";
import { MAX_NAME_LENGTH } from "@/constants/recommendation";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
};

export default function RestaurantNameInput({
  value,
  onChangeText,
  error,
}: Props) {
  return (
    <FormInput
      label="Restaurant name"
      icon="restaurant-outline"
      placeholder="e.g. Pizzeria Roma"
      value={value}
      onChangeText={onChangeText}
      error={error}
      maxLength={MAX_NAME_LENGTH}
      returnKeyType="next"
    />
  );
}
