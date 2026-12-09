import type { Meta, StoryObj } from '@storybook/react-vite';
import { delay, http, HttpResponse } from 'msw';
import { expect, waitFor } from 'storybook/test';

import { samplePositionHandlers } from '@/mocks/positions';

import { PositionExplorer } from './PositionExplorer';

/**
 * The real component, real TanStack Query, and the real positions API module over a small
 * GrappleMap sample (MSW). Other stories override the network to show one state each.
 */
const meta = {
  title: 'Features/Positions/PositionExplorer',
  component: PositionExplorer,
  parameters: { layout: 'padded', msw: { handlers: samplePositionHandlers } },
} satisfies Meta<typeof PositionExplorer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await waitFor(() =>
      expect(canvas.getAllByRole('link', { name: /closed guard/i }).length).toBeGreaterThan(0),
    );
    // Family chips filter and show counts from the API's facets.
    await userEvent.click(canvas.getByRole('button', { name: /^Submissions/ }));
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: /^Submissions/ })).toHaveAttribute(
        'aria-pressed',
        'true',
      ),
    );
    // The list fades while the new results load; check it (and run axe) once it's settled.
    const list = canvas.getByRole('list', { name: 'Positions' });
    await waitFor(() => expect(list).toHaveAttribute('aria-busy', 'false'));
    await waitFor(() => expect(getComputedStyle(list).opacity).toBe('1'));
  },
};

export const Loading: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/positions', async () => {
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
        http.get('*/api/positions', () =>
          HttpResponse.json({
            items: [],
            total: 0,
            page: 1,
            pageSize: 24,
            facets: { standing: 0, guard: 0, pins: 0, back: 0, legs: 0, submissions: 0, other: 0 },
          }),
        ),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('No positions match')).toBeVisible();
  },
};

export const ServerError: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/positions', () => HttpResponse.json({ message: 'Boom' }, { status: 500 })),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Couldn’t load positions')).toBeVisible();
  },
};
