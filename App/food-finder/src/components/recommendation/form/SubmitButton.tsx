import { PrimaryButton } from "@/components/common/PrimaryButton";

type Props = {
  loading: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export default function SubmitButton({
  loading,
  disabled = false,
  onPress,
}: Props) {
  return (
    <PrimaryButton
      label="Publish recommendation"
      onPress={onPress}
      isLoading={loading}
      disabled={disabled}
    />
  );
}
