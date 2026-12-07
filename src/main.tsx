import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';

import { Providers } from '@/app/providers';
import { router } from '@/app/router';
import { env } from '@/lib/env';

import '@/styles/index.css';

async function enableMocking() {
  if (!env.VITE_USE_MOCKS) return;
  const { worker } = await import('@/mocks/browser');
  await worker.start({
    onUnhandledRequest: 'bypass',
    quiet: true,
    // Wrapper around mockServiceWorker.js that leaves video/audio alone so seeking works.
    serviceWorker: { url: '/atlas-sw.js' },
  });
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    </StrictMode>,
  );
});
