import { useEffect, useRef } from 'react';
import { Link } from 'react-router';

import { Button, Card, CardContent } from '@/components/ui';
import { CheckIcon } from '@/components/ui/icons';
import { StickFigure, TransitionPlayer } from '@/features/positions';
import { cn } from '@/lib/cn';

import type { QuizQuestion } from './schemas';
import { isCorrect, useAnswer } from './useQuiz';

export interface QuestionCardProps {
  question: QuizQuestion;
  /** Called once, when the answer is checked. */
  onChecked: (correct: boolean) => void;
  onNext: () => void;
}

/**
 * One GrappleMap question. Single-answer questions are checked on the first click; "moves from"
 * questions let you pick several, then check. After checking, right and wrong picks are marked
 * and, when there is one, the move that was the answer plays.
 */
export function QuestionCard({ question: q, onChecked, onNext }: QuestionCardProps) {
  const { picked, checked, choose, check } = useAnswer(q.answers, q.multiple, onChecked);
  const correct = checked && isCorrect(q.answers, picked);
  // Move focus to "Next question" once answered, so keyboard users can keep going.
  const nextRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (checked) nextRef.current?.focus();
  }, [checked]);
  const pictures = q.options.every((o) => o.pose);
  const answerLabels = q.options.filter((o) => q.answers.includes(o.id)).map((o) => o.label);

  const optionState = (id: string) => {
    const isAnswer = q.answers.includes(id);
    const isPicked = picked.includes(id);
    if (!checked) return isPicked ? 'picked' : 'idle';
    if (isAnswer) return isPicked ? 'right' : 'missed';
    return isPicked ? 'wrong' : 'idle';
  };

  const stateClass = {
    idle: '',
    picked: 'border-primary bg-accent-subtle text-accent-subtle-fg',
    right: 'border-success bg-success-subtle text-success-subtle-fg',
    missed: 'border-success border-dashed',
    wrong: 'border-danger bg-danger-subtle text-danger-subtle-fg',
  } as const;

  const reveal = checked && q.reveal;

  return (
    <Card elevation="raised">
      <CardContent className="flex flex-col gap-6 pt-5">
        <h2 className="type-heading-lg text-balance">{q.prompt}</h2>

        {/* Prompt visual; after checking, the answer's move plays in its place. */}
        {reveal ? (
          <TransitionPlayer
            key="reveal"
            frames={q.reveal!.frames}
            label={q.reveal!.label}
            actor={q.reveal!.actor}
          />
        ) : q.animation ? (
          <TransitionPlayer
            key="prompt"
            frames={q.animation.frames}
            label={q.animation.label}
            actor={q.animation.actor}
          />
        ) : q.figures.length > 0 ? (
          <div
            className={cn(
              'grid items-center gap-3',
              q.figures.length === 2 && 'grid-cols-[1fr_auto_1fr]',
            )}
          >
            {q.figures.map((f, i) => (
              <div key={f.label} className="contents">
                {i === 1 && (
                  <span aria-hidden="true" className="type-heading-lg text-fg-muted">
                    →
                  </span>
                )}
                <figure className="flex flex-col gap-2">
                  <StickFigure
                    pose={f.pose}
                    label={f.label}
                    className="aspect-[4/3] w-full rounded-lg bg-surface-sunken"
                  />
                  {q.figures.length === 2 && (
                    <figcaption className="type-caption text-fg-muted">{f.label}</figcaption>
                  )}
                </figure>
              </div>
            ))}
          </div>
        ) : null}

        <div
          role="group"
          aria-label={q.multiple ? `Options, pick ${q.answers.length}` : 'Options'}
          className={cn('grid gap-2', pictures && 'grid-cols-2')}
        >
          {q.options.map((o) => {
            const state = optionState(o.id);
            return (
              <Button
                key={o.id}
                variant="secondary"
                size={pictures ? 'md' : 'lg'}
                fullWidth
                onClick={() => choose(o.id)}
                aria-pressed={q.multiple ? picked.includes(o.id) : undefined}
                aria-disabled={checked || undefined}
                className={cn(
                  'justify-start text-left whitespace-normal',
                  pictures && 'h-auto flex-col items-stretch gap-2 p-2',
                  stateClass[state],
                )}
              >
                {pictures && (
                  <StickFigure
                    pose={o.pose!}
                    markerScale={1.6}
                    className="aspect-[4/3] w-full rounded-md bg-surface-sunken"
                  />
                )}
                <span className="flex items-center gap-2">
                  {q.multiple && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'grid size-4 shrink-0 place-items-center rounded-sm border border-border-input',
                        picked.includes(o.id) && 'border-primary bg-primary text-primary-fg',
                      )}
                    >
                      {picked.includes(o.id) && <CheckIcon className="size-3" />}
                    </span>
                  )}
                  {o.label}
                </span>
              </Button>
            );
          })}
        </div>

        <div
          aria-live="polite"
          className="flex min-h-10 flex-wrap items-center justify-between gap-4"
        >
          {!checked && q.multiple && (
            <>
              <p className="type-body-sm text-fg-muted">
                {picked.length} of {q.answers.length} picked
              </p>
              <Button onClick={check} disabled={picked.length === 0}>
                Check answer
              </Button>
            </>
          )}
          {checked && (
            <>
              <div className="flex flex-col gap-1">
                <p className={cn('type-label', correct ? 'text-success' : 'text-danger')}>
                  {correct
                    ? 'Correct!'
                    : `Not quite. ${q.multiple ? 'Right answers' : 'The answer'}: ${answerLabels.join(', ')}.`}
                </p>
                <Link
                  to={`/explore/${q.learnMore.id}`}
                  className="type-body-sm text-fg-muted underline underline-offset-2 hover:text-fg"
                >
                  More about {q.learnMore.name}
                </Link>
              </div>
              <Button ref={nextRef} onClick={onNext}>
                Next question
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
