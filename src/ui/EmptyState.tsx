import { useStrings } from '@/i18n/LanguageProvider';

import { StateMessage } from './StateMessage';

type Props = {
  message: string;
  /** When given, shows a "Ресетирајте ги филтрите" button. */
  onReset?: () => void;
};

/** Shown when a list has no items (usually because of the filters). */
export function EmptyState({ message, onReset }: Props) {
  const t = useStrings();
  return (
    <StateMessage
      icon="search-outline"
      message={message}
      action={onReset ? { label: t.ui.resetFilters, onPress: onReset } : undefined}
    />
  );
}
