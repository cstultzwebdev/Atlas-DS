import { useCallback, useMemo, useState } from 'react';

import type { Entry } from '@/features/entries/schemas';

export interface Question {
  answer: Entry;
  options: Entry[];
}

function shuffle<T>(arr: readonly T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Build a multiple-choice question: one correct entry plus distractors. Pure → easy to test. */
export function makeQuestion(
  pool: readonly Entry[],
  optionCount = 3,
  rand = Math.random,
): Question | null {
  if (pool.length < optionCount) return null;
  const options = shuffle(pool, rand).slice(0, optionCount);
  const answer = options[Math.floor(rand() * options.length)]!;
  return { answer, options };
}

export function useQuiz(pool: readonly Entry[]) {
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  // New question each round (round is the intentional trigger).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const question = useMemo(() => makeQuestion(pool), [pool, round]);

  const answer = useCallback(
    (id: string) => {
      if (picked || !question) return;
      setPicked(id);
      setScore((s) => ({
        correct: s.correct + (id === question.answer.id ? 1 : 0),
        total: s.total + 1,
      }));
    },
    [picked, question],
  );

  const next = useCallback(() => {
    setPicked(null);
    setRound((r) => r + 1);
  }, []);

  return { question, picked, score, answer, next };
}
