import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import type { ReactNode } from 'react';

import { spacing } from '@/theme';

import { Screen } from './Screen';

type Props = {
  title: string;
  onBack: () => void;
  /** Fixed bar under the fields, for the action buttons. */
  footer: ReactNode;
  children: ReactNode;
};

/**
 * A full page with input fields: scrolling fields and a fixed footer for the buttons.
 * Keyboard: Android resizes the window itself; iOS needs the padding.
 */
export function FormScreen({ title, onBack, footer, children }: Props) {
  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen title={title} onBack={onBack} footer={footer}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: spacing.lg, gap: spacing.lg },
});
