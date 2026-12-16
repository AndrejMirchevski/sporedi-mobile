import { mk } from '@/i18n/mk';

import { StateMessage } from './StateMessage';

type Props = {
  /** Friendly Macedonian text, e.g. `userMessage(error)` from `@/api/client`. */
  message: string;
  onRetry: () => void;
};

/** Error screen with an "Обиди се повторно" button. */
export function ErrorState({ message, onRetry }: Props) {
  return <StateMessage icon="cloud-offline-outline" message={message} action={{ label: mk.ui.retry, onPress: onRetry }} />;
}
