import { withThemeByDataAttribute } from '@storybook/addon-themes';
import type { Preview } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { initialize, mswLoader } from 'msw-storybook-addon';
import { MemoryRouter } from 'react-router';

import { ToastProvider, TooltipProvider } from '../src/components/ui';
import { handlers } from '../src/mocks/handlers';

import '../src/styles/index.css';

initialize({
  onUnhandledRequest: 'bypass',
  quiet: true,
  // Same wrapper as the app (public/atlas-sw.js), relative so it works under /storybook/.
  serviceWorker: { url: './atlas-sw.js' },
});

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    controls: {
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    // 'error' = an axe violation fails the story test (CI). Use 'todo' on a story to downgrade.
    a11y: { test: 'error' },
    msw: { handlers },
    options: {
      storySort: { order: ['Introduction', 'Foundations', 'UI', 'Features', '*'] },
    },
  },
  decorators: [
    withThemeByDataAttribute({
      themes: { Light: 'light', Dark: 'dark' },
      defaultTheme: 'Light',
      attributeName: 'data-theme',
    }),
    (Story) => {
      // Fresh cache per story; no retries so error states render immediately.
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      return (
        <QueryClientProvider client={client}>
          <MemoryRouter>
            {/* Base UI: same isolated stacking root as the app */}
            <div className="root">
              <TooltipProvider>
                <ToastProvider>
                  <Story />
                </ToastProvider>
              </TooltipProvider>
            </div>
          </MemoryRouter>
        </QueryClientProvider>
      );
    },
  ],
  loaders: [mswLoader],
};

export default preview;
