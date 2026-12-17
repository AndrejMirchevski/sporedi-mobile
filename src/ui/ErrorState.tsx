import { useStrings } from '@/i18n/LanguageProvider';

import { StateMessage } from './StateMessage';

type Props = {
  /** Friendly Macedonian text, e.g. `userMessage(error)` from `@/api/client`. */
  message: string;
  onRetry: () => void;
};

/** Error screen with an "Обиди се повторно" button. */
export function ErrorState({ message, onRetry }: Props) {
  const t = useStrings();
  return <StateMessage icon="cloud-offline-outline" message={message} action={{ label: t.ui.retry, onPress: onRetry }} />;
}
