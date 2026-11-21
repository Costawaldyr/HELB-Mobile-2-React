import FormInput from "@/components/recommendation/form/FormInput";
import { MAX_DESCRIPTION_LENGTH } from "@/constants/recommendation";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
};

export default function DescriptionInput({
  value,
  onChangeText,
  error,
}: Props) {
  return (
    <FormInput
      label="Your review"
      placeholder="What did you like? Dishes, atmosphere, price..."
      value={value}
      onChangeText={onChangeText}
      error={error}
      hint={`${value.length}/${MAX_DESCRIPTION_LENGTH}`}
      maxLength={MAX_DESCRIPTION_LENGTH}
      multiline
    />
  );
}
