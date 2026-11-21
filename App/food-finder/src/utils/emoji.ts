// Découpe un texte en morceaux "texte" / "emoji".
// Pourquoi : la police Montserrat (charte HELB) n'a pas de dessin pour les emojis et iOS
// affiche alors un carré "?". Les morceaux emoji sont affichés avec la police système.
// \p{Extended_Pictographic} : propriété Unicode des emojis (y compris 😋, ❤️, 🍕)
const EMOJI_RUN = /((?:\p{Extended_Pictographic}|‍|️|[\u{1F3FB}-\u{1F3FF}])+)/u;

export type TextPart = { text: string; isEmoji: boolean };

export function splitEmoji(text: string): TextPart[] {
  return text
    .split(EMOJI_RUN)
    .filter((part) => part.length > 0)
    .map((part) => ({ text: part, isEmoji: EMOJI_RUN.test(part) }));
}
