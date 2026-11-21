import { splitEmoji } from "@/utils/emoji";
import { Platform, StyleSheet, Text, type TextProps } from "react-native";

// Texte écrit par un utilisateur : les emojis gardent la police système (sinon carré "?"
// sur iOS), le reste utilise la police du style reçu (Montserrat).
export default function EmojiText({ children, ...props }: TextProps & { children: string }) {
  return (
    <Text {...props}>
      {splitEmoji(children).map((part, index) =>
        part.isEmoji ? (
          <Text key={index} style={styles.emoji}>
            {part.text}
          </Text>
        ) : (
          part.text
        ),
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  // Un Text imbriqué hérite de la police du parent : il faut nommer la police système
  emoji: { fontFamily: Platform.select({ ios: "System", default: "sans-serif" }) },
});
