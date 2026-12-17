import { useState } from 'react';
import { Pressable, StyleSheet, Text, type TextStyle } from 'react-native';

import { useStrings } from '@/i18n/LanguageProvider';
import { colors, spacing, typography } from '@/theme';

type Props = {
  text: string;
  /** Longer texts are cut to this many lines with a "Прикажи повеќе" link. */
  maxLines?: number;
  style?: TextStyle;
};

const DEFAULT_MAX_LINES = 4;
const MIN_TOUCH = 44;

/** Body text that collapses to a few lines when it is long, with a toggle link. */
export function CollapsibleText({ text, maxLines = DEFAULT_MAX_LINES, style }: Props) {
  const t = useStrings();
  const [overflowing, setOverflowing] = useState(false);
  const [measured, setMeasured] = useState(false);
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <Text
        style={[styles.text, style]}
        android_hyphenationFrequency="none"
        // The first render is unclamped so the real line count can be measured once.
        numberOfLines={overflowing && !expanded ? maxLines : undefined}
        onTextLayout={(event) => {
          if (measured) return;
          setMeasured(true);
          setOverflowing(event.nativeEvent.lines.length > maxLines);
        }}
      >
        {text}
      </Text>
      {overflowing ? (
        <Pressable
          onPress={() => setExpanded((value) => !value)}
          accessibilityRole="button"
          hitSlop={spacing.sm}
          style={styles.toggle}
        >
          <Text style={styles.toggleLabel}>{expanded ? t.detail.showLess : t.detail.showMore}</Text>
        </Pressable>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  text: { ...typography.body, color: colors.text },
  toggle: { minHeight: MIN_TOUCH, justifyContent: 'center', alignSelf: 'flex-start' },
  toggleLabel: { ...typography.bodyStrong, color: colors.link },
});
