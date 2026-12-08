import { queryOptions } from '@tanstack/react-query';

import { apiRequest } from '@/lib/api/client';

import { QuizQuestionSchema, type QuestionFilters } from './schemas';

/** GET /api/quiz/question (netlify/functions/quiz.ts in production, MSW in dev). */
export const quizQueries = {
  question: ({ kind, family, seed }: QuestionFilters) =>
    queryOptions({
      queryKey: ['quiz', 'question', { kind, family, seed }] as const,
      queryFn: ({ signal }) =>
        apiRequest('/quiz/question', QuizQuestionSchema, {
          query: { kind, family, seed },
          signal,
        }),
      // A seed always gives the same question.
      staleTime: Infinity,
    }),
};
