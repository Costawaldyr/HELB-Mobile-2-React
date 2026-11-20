// Code généré avec l'aide de ChatGPT (IA)

// Valeurs renvoyées par Android quand le vrai nom n'est pas lisible
const UNREADABLE_SSIDS = ["<unknown ssid>", "0x"];

// Nettoie le SSID brut : espaces, guillemets éventuels, valeurs "inconnues"
export function normalizeSsid(
  rawSsid: string | null | undefined,
): string | null {
  if (!rawSsid) {
    return null;
  }

  const ssid = rawSsid.trim().replace(/^"(.*)"$/, "$1");

  if (!ssid || UNREADABLE_SSIDS.includes(ssid.toLowerCase())) {
    return null;
  }

  return ssid;
}
