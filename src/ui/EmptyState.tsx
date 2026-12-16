import { mk } from '@/i18n/mk';

import { StateMessage } from './StateMessage';

type Props = {
  message: string;
  /** When given, shows a "Ресетирај филтри" button. */
  onReset?: () => void;
};

/** Shown when a list has no items (usually because of the filters). */
export function EmptyState({ message, onReset }: Props) {
  return (
    <StateMessage
      icon="search-outline"
      message={message}
      action={onReset ? { label: mk.ui.resetFilters, onPress: onReset } : undefined}
    />
  );
}
