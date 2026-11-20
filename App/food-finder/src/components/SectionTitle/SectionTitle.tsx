import { StyleSheet, Text } from 'react-native';
import { COLORS, SPACING } from '@/constants/theme';

type Props = {
  children: string;
};

export default function SectionTitle({ children }: Props) {
  return <Text style={styles.title}>{children}</Text>;
}

const styles = StyleSheet.create({
  title: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '700',
    marginBottom: SPACING.small,
    marginTop: SPACING.large,
  },
});
