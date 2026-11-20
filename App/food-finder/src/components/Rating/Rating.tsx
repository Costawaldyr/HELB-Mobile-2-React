import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '@/constants/theme';

type Props = {
  value: number;
  size?: number;
};

export default function Rating({ value, size = 16 }: Props) {
  return (
    <View style={styles.container} accessibilityLabel={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Ionicons
          key={index}
          name={index < value ? 'star' : 'star-outline'}
          size={size}
          color={COLORS.primary}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 2,
  },
});
