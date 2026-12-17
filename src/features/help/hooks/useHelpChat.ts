import { useCallback, useState } from 'react';

import type { Answers, NodeId } from '../flowTypes';

export type ChatStep = {
  /** Unique within the conversation, for React keys. */
  key: number;
  node: NodeId;
  /** Everything the user answered up to this step. */
  answers: Answers;
  /** What the user tapped or typed to get here; none for the greeting. */
  reply?: string;
};

export type HelpChat = {
  steps: ChatStep[];
  current: ChatStep;
  /** Goes to `node`, showing `reply` as the user's bubble and adding `changes` to the answers. */
  go: (node: NodeId, reply: string, changes?: Answers) => void;
  /** Undoes the last step, together with the answer it stored. */
  back: () => void;
  /** Back to the greeting with no answers. */
  restart: () => void;
};

const GREETING: ChatStep = { key: 0, node: 'menu', answers: {} };

function lastOf(steps: readonly ChatStep[]): ChatStep {
  return steps[steps.length - 1] ?? GREETING;
}

/** Pure: the conversation after one more step. An answer given as `undefined` clears it ("Сеедно"). */
export function addStep(steps: readonly ChatStep[], node: NodeId, reply: string, changes?: Answers): ChatStep[] {
  const last = lastOf(steps);
  const answers = changes ? { ...last.answers, ...changes } : last.answers;
  return [...steps, { key: last.key + 1, node, answers, reply }];
}

/** Pure: the conversation one step back; the greeting always stays. */
export function removeStep(steps: readonly ChatStep[]): ChatStep[] {
  return steps.length > 1 ? steps.slice(0, -1) : [...steps];
}

/**
 * The conversation's state machine: the steps so far, each with the answers given until then.
 * Kept in memory only; it is gone when the help screen closes (nothing personal is stored).
 */
export function useHelpChat(): HelpChat {
  const [steps, setSteps] = useState<ChatStep[]>([GREETING]);

  const go = useCallback(
    (node: NodeId, reply: string, changes?: Answers) => setSteps((prev) => addStep(prev, node, reply, changes)),
    [],
  );
  const back = useCallback(() => setSteps(removeStep), []);
  // A new key, so the greeting is a new bubble after the old conversation.
  const restart = useCallback(() => setSteps((prev) => [{ ...GREETING, key: lastOf(prev).key + 1 }]), []);

  return { steps, current: lastOf(steps), go, back, restart };
}
