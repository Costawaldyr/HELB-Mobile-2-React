import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

// Comme sur Instagram : icône pleine pour l'onglet actif, contour sinon
export const TAB_ICONS: Record<string, { active: IoniconName; inactive: IoniconName }> = {
  index: { active: "home", inactive: "home-outline" },
  "add-recommendation": { active: "add-circle", inactive: "add-circle-outline" },
  "my-recommendation": { active: "sparkles", inactive: "sparkles-outline" },
};
