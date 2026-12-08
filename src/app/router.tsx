import { createBrowserRouter } from 'react-router';

import { AppShell } from '@/components/layout/AppShell';
import { RouteError } from '@/pages/RouteError';

/** Pages are lazy-loaded → each route is its own JS chunk. */
export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        lazy: () => import('@/pages/HomePage').then((m) => ({ Component: m.default })),
      },
      {
        path: 'explore',
        lazy: () => import('@/pages/ExplorePage').then((m) => ({ Component: m.default })),
      },
      {
        path: 'explore/:id',
        lazy: () => import('@/pages/PositionPage').then((m) => ({ Component: m.default })),
      },
      {
        path: 'quiz',
        lazy: () => import('@/pages/QuizPage').then((m) => ({ Component: m.default })),
      },
      {
        path: 'train',
        lazy: () => import('@/pages/TrainPage').then((m) => ({ Component: m.default })),
      },
      {
        path: 'insights',
        lazy: () => import('@/pages/InsightsPage').then((m) => ({ Component: m.default })),
      },
      {
        path: 'case-study',
        lazy: () => import('@/pages/CaseStudyPage').then((m) => ({ Component: m.default })),
      },
      {
        path: '*',
        lazy: () => import('@/pages/NotFoundPage').then((m) => ({ Component: m.default })),
      },
    ],
  },
]);
