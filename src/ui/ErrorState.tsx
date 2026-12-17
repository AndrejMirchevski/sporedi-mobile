import { useStrings } from '@/i18n/LanguageProvider';

import { StateMessage } from './StateMessage';

type Props = {
  /** Friendly text, e.g. `userMessage(error)` from `@/api/client`. */
  message: string;
  /** What went wrong (`errorKind(error)`); picks the icon. */
  kind?: 'network' | 'timeout' | 'server';
  onRetry: () => void;
};

const ICONS = {
  network: 'cloud-offline-outline',
  timeout: 'time-outline',
  server: 'warning-outline',
} as const;

/** Error screen with an "Обидете се повторно" button. */
export function ErrorState({ message, kind = 'server', onRetry }: Props) {
  const t = useStrings();
  return <StateMessage icon={ICONS[kind]} message={message} action={{ label: t.ui.retry, onPress: onRetry }} />;
}
