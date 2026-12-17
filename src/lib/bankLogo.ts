import type { BankLogos } from '@/domain/types';

/** The logo of an offer's bank; `undefined` if the bank is unknown or its logo was not loaded. */
export function logoFor(logos: BankLogos, bankId: number | null): string | undefined {
  return bankId === null ? undefined : logos.get(bankId);
}
