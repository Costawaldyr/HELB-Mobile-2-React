import { BackButton } from "@/components/Buttons/BackButton";
import { PrimaryButton } from "@/components/Buttons/PrimaryButton";
import ScreenContainer from "@/components/ScreenContainer";
import ScreenHeader from "@/components/ScreenHeader";
import SectionTitle from "@/components/SectionTitle/SectionTitle";
import { COLORS, FONT_SIZE, RADIUS, SPACING } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useNetwork } from "@/hooks/useNetwork";
import { useNetworkCommunity } from "@/hooks/useNetworkCommunity";
import { useNetworkName } from "@/hooks/useNetworkName";
import { useRecommendations } from "@/hooks/useRecommendations";
import { askWifiNamePermission, canReadWifiName } from "@/services/networkService";
import { countByPlatform, platformLabel } from "@/utils/platformLabel";
import { Platform, StyleSheet, Text, View } from "react-native";

// L'identifiant complet (hash SHA-256) est trop long : on en montre juste le début
const SHORT_ID_LENGTH = 12;
const NETWORK_ID_PREFIX = "public-";

type InfoRowProps = { label: string; value: string };

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

// Explique pourquoi le SSID est (ou n'est pas) lu sur ce téléphone
function wifiNameStatus(ssid: string | null, permissionGranted: boolean): string {
  if (ssid) return ssid;
  if (!canReadWifiName()) return "Not readable on iOS";
  if (!permissionGranted) return "Location permission needed";
  return "Not available";
}

// Écran de test du POC Wi-Fi : montre ce que le téléphone détecte et qui est
// sur le même réseau. Sert à valider la détection avec un iPhone et un Android.
export default function NetworkCheckScreen() {
  const user = useCurrentUser();
  const { network, loading, refresh } = useNetwork();
  const networkId = network?.id ?? null;
  const { name, isSharedName } = useNetworkName(network, user?.id ?? null);
  // false : l'accueil (toujours monté dans les onglets) publie déjà notre présence
  const { members } = useNetworkCommunity(networkId, user, false);
  const { recommendations } = useRecommendations(networkId);
  const platforms = countByPlatform(members);

  async function allowWifiName() {
    await askWifiNamePermission();
    await refresh();
  }

  const thisPlatform = platformLabel(Platform.OS === "ios" ? "ios" : "android");
  const shortId = networkId
    ? networkId.replace(NETWORK_ID_PREFIX, "").slice(0, SHORT_ID_LENGTH)
    : "—";
  const showPermissionButton =
    canReadWifiName() && network?.isWifi && !network.permissionGranted;

  return (
    <ScreenContainer onRefresh={refresh} refreshing={loading}>
      <BackButton label="Profile" />
      <ScreenHeader
        title="Network detection"
        subtitle="Two phones on the same Wi-Fi should show the same network ID."
      />

      <SectionTitle>This phone</SectionTitle>
      <View style={styles.card}>
        <InfoRow label="Platform" value={`${thisPlatform} (${Platform.Version})`} />
        <InfoRow label="Connection" value={network?.type ?? "—"} />
        <InfoRow label="On Wi-Fi" value={network?.isWifi ? "Yes" : "No"} />
        <InfoRow
          label="Wi-Fi name (this phone)"
          value={wifiNameStatus(network?.ssid ?? null, network?.permissionGranted ?? false)}
        />
      </View>

      {showPermissionButton ? (
        <PrimaryButton label="Allow reading the Wi-Fi name" onPress={allowWifiName} />
      ) : null}

      <SectionTitle>Shared network</SectionTitle>
      <View style={styles.card}>
        <InfoRow label="Network ID" value={shortId} />
        <InfoRow label="Method" value="Hash of the public IP address" />
        <InfoRow
          label="Displayed name"
          value={name ? `${name}${isSharedName ? " (shared by another member)" : ""}` : "Unknown"}
        />
        <InfoRow label="Active members" value={String(members.length)} />
        <InfoRow label="iPhone / Android" value={`${platforms.ios} / ${platforms.android}`} />
        <InfoRow label="Recommendations" value={String(recommendations.length)} />
      </View>

      {network?.message ? <Text style={styles.message}>{network.message}</Text> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    gap: SPACING.small,
    padding: SPACING.medium,
  },
  row: {
    flexDirection: "row",
    gap: SPACING.small,
    justifyContent: "space-between",
  },
  label: { color: COLORS.textMuted, flexShrink: 0, fontSize: FONT_SIZE.small },
  value: { color: COLORS.text, flex: 1, fontSize: FONT_SIZE.small, fontWeight: "600", textAlign: "right" },
  message: { color: COLORS.textMuted, fontSize: FONT_SIZE.small, textAlign: "center" },
});
