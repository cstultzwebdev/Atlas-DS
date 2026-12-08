import type { Meta, StoryObj } from '@storybook/react-vite';
import { delay, http, HttpResponse } from 'msw';
import { expect } from 'storybook/test';

import type { GrappleMapData } from '@/features/positions/server/grapplemap';
import { positionHandlers } from '@/mocks/positions';

import { Roll } from './Roll';

/**
 * Train with the full GrappleMap graph (loaded lazily) and the same generator /api/roll runs in
 * production: a roll needs room to wander, which the small sample doesn't have.
 */
const fullGraphHandlers = positionHandlers(() =>
  import('@/features/positions/server/grapplemap.generated.json').then(
    (m) => m.default as GrappleMapData,
  ),
);

const meta = {
  title: 'Features/Train/Roll',
  component: Roll,
  parameters: { layout: 'padded', msw: { handlers: fullGraphHandlers } },
} satisfies Meta<typeof Roll>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const list = await canvas.findByRole('list');
    await expect(list.querySelectorAll('li').length).toBeGreaterThan(0);
    // Clicking a move in the play-by-play makes it the current step.
    const [, second] = list.querySelectorAll('button');
    if (second) {
      await userEvent.click(second);
      await expect(second.closest('li')).toHaveAttribute('aria-current', 'step');
    }
  },
};

export const Loading: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/roll', async () => {
          await delay('infinite');
        }),
      ],
    },
  },
};

export const ServerError: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/roll', () => HttpResponse.json({ message: 'Boom' }, { status: 500 })),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Couldn’t build a roll')).toBeVisible();
  },
};
