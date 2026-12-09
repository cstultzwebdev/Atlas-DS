import type { Meta, StoryObj } from '@storybook/react-vite';
import { delay, http, HttpResponse } from 'msw';
import { expect } from 'storybook/test';

import type { GrappleMapData } from '@/features/positions/server/grapplemap';
import { positionHandlers } from '@/mocks/positions';

import { PathFinder } from './PathFinder';

/** The path finder over the full GrappleMap graph, with the same code /api/path runs. */
const fullGraphHandlers = positionHandlers(() =>
  import('@/features/positions/server/grapplemap.generated.json').then(
    (m) => m.default as GrappleMapData,
  ),
);

const meta = {
  title: 'Features/Train/PathFinder',
  component: PathFinder,
  parameters: { layout: 'padded', msw: { handlers: fullGraphHandlers } },
} satisfies Meta<typeof PathFinder>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opens on "Escape mount": the fewest moves from mount to any guard. */
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    // The full graph is several MB, so give the first answer longer than the default second.
    await canvas.findByText(/the fewest possible/, undefined, { timeout: 10_000 });
    const routes = canvas.getByRole('group', { name: 'Route' });
    const buttons = routes.querySelectorAll('button');
    await expect(buttons.length).toBeGreaterThan(1);
    // Picking another route plays it.
    await userEvent.click(buttons[1]!);
    await expect(buttons[1]).toHaveAttribute('aria-pressed', 'true');
  },
};

export const NoRoute: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/path', () =>
          HttpResponse.json({
            from: { id: 'mount', name: 'mount' },
            target: { kind: 'position', id: 'staredown', name: 'staredown' },
            distance: null,
            routes: [],
          }),
        ),
        ...fullGraphHandlers,
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('No route in GrappleMap')).toBeVisible();
  },
};

export const Loading: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/path', async () => {
          await delay('infinite');
        }),
        ...fullGraphHandlers,
      ],
    },
  },
};

export const ServerError: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/path', () => HttpResponse.json({ message: 'Boom' }, { status: 500 })),
        ...fullGraphHandlers,
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Couldn’t find routes')).toBeVisible();
  },
};
