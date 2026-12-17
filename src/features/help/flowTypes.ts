import type { Href } from 'expo-router';

import type { Deposit, Loan } from '@/domain/types';
import type { Strings } from '@/i18n';

/** Which offers a step needs or recommends. */
export type AdvisorKind = 'deposit' | 'loan';

export type GlossaryKey = keyof Strings['glossary'];
/** Explanations that are not glossary terms. */
export type ExtraTopic = 'whatIs' | 'accuracy' | 'source';
export type HowToKey = keyof Strings['help']['howTo']['items'];

/** Every place the conversation can be. The script for each one is in `flows.ts` / `infoFlows.ts`. */
export type NodeId =
  | 'menu'
  | 'depCurrency'
  | 'depAmount'
  | 'depChangeAmount'
  | 'depEarly'
  | 'depTerm'
  | 'depMaxTerm'
  | 'depRate'
  | 'depResult'
  | 'loanType'
  | 'loanCurrency'
  | 'loanAmount'
  | 'loanChangeAmount'
  | 'loanTerm'
  | 'loanRate'
  | 'loanResult'
  | 'compareHelp'
  | 'explain'
  | `explain:${GlossaryKey | ExtraTopic}`
  | 'howTo'
  | `howTo:${HowToKey}`;

/** What the user told the assistant so far. A key set to `undefined` means "any". */
export type Answers = {
  /** ISO code, e.g. "MKD". */
  currency?: string;
  amount?: number;
  /** Deposits: 0 = sight deposit, null = "не знам" (any term up to `maxMonths`). Loans: the exact term. */
  months?: number | null;
  maxMonths?: number;
  /** Rate type name as the API spells it; undefined = "Сеедно". */
  rateType?: string;
  /** Loan type name as the API spells it. */
  loanType?: string;
};

/** What tapping a chip does. */
export type ChipAction =
  /** Go to another step, keeping the answers. */
  | { type: 'goto'; node: NodeId }
  /** Store answers, then go to another step. */
  | { type: 'answer'; answers: Answers; node: NodeId }
  /** Open a screen. `stay` = on top of the chat (back returns to it); otherwise the chat closes. */
  | { type: 'open'; href: Href; stay: boolean }
  /** Put the recommended offers in the comparison and open it. */
  | { type: 'compare' }
  /** Load the offers again after an error. */
  | { type: 'retry' }
  | { type: 'back' }
  | { type: 'restart' };

export type Chip = {
  label: string;
  action: ChipAction;
  /** `action` = navy filled, for buttons that do something; default = outlined answer. */
  tone?: 'action';
};

/** All offers, unfiltered: the same cache as Home and the lists. Empty while loading. */
export type HelpData = { deposits: readonly Deposit[]; loans: readonly Loan[] };

export type NodeContext = {
  t: Strings;
  answers: Answers;
  data: HelpData;
  /** Number of recommended offers on a result step (0 on other steps). */
  resultCount: number;
};

export type HelpNode = {
  /** The bot's message. */
  say: (ctx: NodeContext) => string;
  /** The answers the user can tap. */
  chips: (ctx: NodeContext) => Chip[];
  /** The chips are built from these offers, so they must be loaded first. */
  needs?: AdvisorKind;
  /** Shows the amount field (quick amounts for `kind`); a confirmed amount is stored and the chat goes to `next`. */
  amountInput?: { kind: AdvisorKind; next: NodeId };
  /** Shows the recommended offers under the message. */
  result?: AdvisorKind;
};
