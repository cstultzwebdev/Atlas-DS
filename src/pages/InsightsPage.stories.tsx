import type { Meta, StoryObj } from '@storybook/react-vite';
import { delay, http, HttpResponse } from 'msw';
import { expect } from 'storybook/test';

import InsightsPage from './InsightsPage';

/** The real page + TanStack Query + MSW. Each story overrides the network for one state. */
const meta = {
  title: 'Pages/Insights',
  component: InsightsPage,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof InsightsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText('How black belts finished at the 2023 Worlds'),
    ).toBeVisible();
    await expect(await canvas.findByText('Royce Gracie wins UFC 1')).toBeVisible();
  },
};

export const Loading: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/insights/submissions', async () => {
          await delay('infinite');
        }),
        http.get('*/api/insights/history', async () => {
          await delay('infinite');
        }),
      ],
    },
  },
};

export const Empty: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/insights/submissions', () => HttpResponse.json({ datasets: [] })),
        http.get('*/api/insights/history', () => HttpResponse.json({ events: [], sources: [] })),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('No submission data yet')).toBeVisible();
    await expect(await canvas.findByText('No events yet')).toBeVisible();
  },
};

export const ServerError: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/insights/submissions', () =>
          HttpResponse.json({ message: 'Boom' }, { status: 500 }),
        ),
        http.get('*/api/insights/history', () =>
          HttpResponse.json({ message: 'Boom' }, { status: 500 }),
        ),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText('Couldn’t load submission stats', {}, { timeout: 8000 }),
    ).toBeVisible();
  },
};
