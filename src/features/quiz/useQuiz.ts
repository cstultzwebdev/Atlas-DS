import { useCallback, useState } from 'react';

/** Right only when exactly the right options are picked (order doesn't matter). */
export function isCorrect(answers: readonly string[], picked: readonly string[]): boolean {
  return answers.length === picked.length && answers.every((a) => picked.includes(a));
}

export const randomSeed = () => Math.floor(Math.random() * 2 ** 31);

/**
 * Score and the current/next seed. The next seed is known ahead of time, so the next question
 * can be fetched while the player reads the answer.
 */
export function useQuiz() {
  const [seed, setSeed] = useState(randomSeed);
  const [nextSeed, setNextSeed] = useState(randomSeed);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const record = useCallback(
    (correct: boolean) =>
      setScore((s) => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 })),
    [],
  );

  const next = useCallback(() => {
    setSeed(nextSeed);
    setNextSeed(randomSeed());
  }, [nextSeed]);

  return { seed, nextSeed, score, record, next };
}

/** Picked options for one question; single-answer questions are checked on the first click. */
export function useAnswer(
  answers: readonly string[],
  multiple: boolean,
  onChecked: (correct: boolean) => void,
) {
  const [picked, setPicked] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  const check = useCallback(
    (ids: string[]) => {
      setChecked(true);
      onChecked(isCorrect(answers, ids));
    },
    [answers, onChecked],
  );

  const choose = useCallback(
    (id: string) => {
      if (checked) return;
      if (!multiple) {
        setPicked([id]);
        check([id]);
        return;
      }
      setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
    },
    [checked, multiple, check],
  );

  return { picked, checked, choose, check: () => check(picked) };
}
