import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import { feedback } from "@/utils/feedback";
import { Ionicons } from "@expo/vector-icons";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type ToastType = "success" | "error" | "info";

type ToastMessage = { id: number; text: string; type: ToastType };
type ToastApi = { show: (text: string, type?: ToastType) => void };

const VISIBLE_MS = 2600;
const ANIMATION_MS = 180;
// Le toast s'affiche au-dessus de la barre d'onglets
const BOTTOM_OFFSET = 72;

const ICONS: Record<ToastType, "checkmark-circle" | "alert-circle" | "information-circle"> = {
  success: "checkmark-circle",
  error: "alert-circle",
  info: "information-circle",
};

// Sans Provider (ex. dans les tests), useToast ne fait simplement rien
const ToastContext = createContext<ToastApi>({ show: () => undefined });

export function useToast(): ToastApi {
  return useContext(ToastContext);
}

// Message court en bas de l'écran (« snackbar ») : confirme une action sans bloquer
// l'utilisateur, contrairement à Alert.alert qui oblige à appuyer sur OK.
export function ToastProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  // useState (et pas useRef) : la valeur animée est créée une seule fois et lisible au rendu
  const [opacity] = useState(() => new Animated.Value(0));
  const nextId = useRef(0);

  const show = useCallback((text: string, type: ToastType = "info") => {
    nextId.current += 1;
    setToast({ id: nextId.current, text, type });
    if (type === "success") feedback.success();
    if (type === "error") feedback.error();
  }, []);

  useEffect(() => {
    if (!toast) return;
    Animated.timing(opacity, { toValue: 1, duration: ANIMATION_MS, useNativeDriver: true }).start();
    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: ANIMATION_MS, useNativeDriver: true }).start(
        () => setToast((current) => (current?.id === toast.id ? null : current)),
      );
    }, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast, opacity]);

  const api = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast ? (
        <Animated.View
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={[styles.toast, { bottom: insets.bottom + BOTTOM_OFFSET, opacity }]}
        >
          <Ionicons
            name={ICONS[toast.type]}
            size={20}
            color={toast.type === "error" ? COLORS.dangerBackground : COLORS.successBackground}
          />
          <Text style={styles.text}>{toast.text}</Text>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  toast: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: COLORS.text,
    borderRadius: RADIUS.card,
    flexDirection: "row",
    gap: SPACING.small,
    left: SPACING.medium,
    paddingHorizontal: SPACING.medium,
    paddingVertical: 12,
    position: "absolute",
    right: SPACING.medium,
  },
  text: { fontFamily: FONTS.medium, color: COLORS.white, flex: 1, fontSize: FONT_SIZE.small },
});
