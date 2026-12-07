import { useQuery } from '@tanstack/react-query';

import { Badge, Button, Card, CardContent, Skeleton, StateMessage } from '@/components/ui';
import { entriesQueries } from '@/features/entries/api';
import { useQuiz } from '@/features/quiz/useQuiz';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { describeError } from '@/lib/api/errors';
import { cn } from '@/lib/cn';

const EMPTY: never[] = [];

export default function QuizPage() {
  useDocumentTitle('Quiz');
  const { data, isPending, isError, error, refetch } = useQuery(entriesQueries.list());
  const { question, picked, score, answer, next } = useQuiz(data?.items ?? EMPTY);

  return (
    <section aria-labelledby="quiz-heading" className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 id="quiz-heading" className="type-display-md">
            Quiz
          </h1>
          <p className="mt-1 type-body-md text-fg-muted">Read the summary. Pick the entry.</p>
        </div>
        <Badge tone="accent" aria-live="polite">
          {score.correct} / {score.total}
        </Badge>
      </div>

      {isPending ? (
        <Skeleton className="h-64" />
      ) : isError ? (
        <StateMessage
          tone="danger"
          title="Couldn’t load the quiz"
          description={describeError(error)}
          action={<Button onClick={() => refetch()}>Try again</Button>}
        />
      ) : !question ? (
        <StateMessage title="Not enough entries yet" description="Add at least three entries." />
      ) : (
        <Card elevation="raised">
          <CardContent className="flex flex-col gap-6">
            <blockquote className="border-l-4 border-primary pl-4 type-body-lg">
              {question.answer.summary}
            </blockquote>
            <div role="group" aria-label="Answer options" className="grid gap-2">
              {question.options.map((o) => {
                const isAnswer = o.id === question.answer.id;
                const isPicked = o.id === picked;
                return (
                  <Button
                    key={o.id}
                    variant="secondary"
                    size="lg"
                    fullWidth
                    onClick={() => answer(o.id)}
                    aria-disabled={picked !== null}
                    className={cn(
                      'justify-start',
                      picked &&
                        isAnswer &&
                        'border-success bg-success-subtle text-success-subtle-fg',
                      picked &&
                        isPicked &&
                        !isAnswer &&
                        'border-danger bg-danger-subtle text-danger-subtle-fg',
                    )}
                  >
                    {o.title}
                  </Button>
                );
              })}
            </div>
            <div aria-live="assertive" className="flex min-h-10 items-center justify-between gap-4">
              {picked && (
                <>
                  <p className="type-label">
                    {picked === question.answer.id
                      ? 'Correct!'
                      : `It was “${question.answer.title}”.`}
                  </p>
                  <Button onClick={next}>Next question</Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
