import type { Strings } from '@/i18n';
import { formatTerm } from '@/lib/format';

import type { Answers, Chip, NodeId } from './flowTypes';

/** Small builders for the chips in `flows.ts` and `infoFlows.ts`. */

export function goto(label: string, node: NodeId): Chip {
  return { label, action: { type: 'goto', node } };
}

export function answer(label: string, answers: Answers, node: NodeId): Chip {
  return { label, action: { type: 'answer', answers, node } };
}

/** A button that opens a screen. `stay` = on top of the chat, otherwise the chat closes. */
export function open(
  label: string,
  href: '/deposits' | '/loans' | '/compare' | '/borrow' | '/more/tutorial' | '/more/rates',
  stay = false,
): Chip {
  return { label, action: { type: 'open', href, stay }, tone: 'action' };
}

/** "← Назад" and "Почни од почеток", at the end of every step except the menu. */
export function navChips(t: Strings): Chip[] {
  return [
    { label: t.help.back, action: { type: 'back' } },
    { label: t.help.restart, action: { type: 'restart' } },
  ];
}

/** "Сеедно", one chip per rate type, and "Што е ова?". */
export function rateTypeChips(t: Strings, rateTypes: readonly string[], next: NodeId): Chip[] {
  return [
    answer(t.help.any, { rateType: undefined }, next),
    ...rateTypes.map((name) => answer(name, { rateType: name }, next)),
    goto(t.help.whatIsThis, 'explain:rateType'),
  ];
}

/** "МКД" for denars, the ISO code for the rest. */
export function currencyLabel(t: Strings, code: string): string {
  return code === 'MKD' ? t.help.mkd : code;
}

/** Loan terms read better in years: "5 години", but "18 месеци". */
export function loanTermLabel(t: Strings, months: number): string {
  return months % 12 === 0 ? t.help.years(months / 12) : formatTerm(months);
}
