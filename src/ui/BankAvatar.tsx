import { Image, StyleSheet, Text, View } from 'react-native';

import { colors, typography } from '@/theme';

type Props = {
  /** Bank name as shown on the card, e.g. "Комерцијална банка АД Скопје". */
  name: string;
  /** Diameter in px. */
  size?: number;
  /** `data:image/png;base64,...` logo. Without it the initials are shown. */
  logoUri?: string;
};

const DEFAULT_SIZE = 44;
/** Initials take this share of the circle's diameter. */
const FONT_RATIO = 0.38;
/** The logo fills this share of the circle, so square corners stay inside it. */
const LOGO_RATIO = 0.8;
/** Legal-form words that say nothing about which bank it is. */
const IGNORED_WORDS = new Set(['АД', 'А.Д.', 'ДООЕЛ']);

/** An acronym if the name starts with one (НЛБ Банка → НЛБ, max 3), else first letters of the first two words. */
export function bankInitials(name: string): string {
  const words = name
    .replace(/[„“"'()]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 0 && !IGNORED_WORDS.has(word.toUpperCase()));
  const first = words[0] ?? '';
  if (first.length >= 2 && first === first.toUpperCase() && first !== first.toLowerCase()) {
    return first.slice(0, 3);
  }
  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

/** Same name → same colour every time, so a bank is easy to spot across lists. */
function colorFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % 1_000_003;
  }
  return colors.avatarPalette[hash % colors.avatarPalette.length];
}

/** The bank's logo on a white circle, or its initials on a coloured one when there is no logo. */
export function BankAvatar({ name, size = DEFAULT_SIZE, logoUri }: Props) {
  if (logoUri) {
    return (
      <View
        style={[styles.circle, styles.logoCircle, { width: size, height: size, borderRadius: size / 2 }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Image source={{ uri: logoUri }} resizeMode="contain" style={{ width: size * LOGO_RATIO, height: size * LOGO_RATIO }} />
      </View>
    );
  }
  return (
    <View
      style={[styles.circle, { width: size, height: size, borderRadius: size / 2, backgroundColor: colorFor(name) }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text style={[styles.initials, { fontSize: size * FONT_RATIO }]}>{bankInitials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  logoCircle: { backgroundColor: colors.surface, overflow: 'hidden' },
  initials: { fontWeight: typography.title.fontWeight, color: colors.onPrimary },
});
