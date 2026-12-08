import type { Meta, StoryObj } from '@storybook/react-vite';
import { http, HttpResponse } from 'msw';
import { expect, waitFor } from 'storybook/test';

import { samplePositionHandlers } from '@/mocks/positions';

import { PositionDetail } from './PositionDetail';

const meta = {
  title: 'Features/Positions/PositionDetail',
  component: PositionDetail,
  args: { id: 'distance-closed-guard' },
  parameters: { layout: 'padded', msw: { handlers: samplePositionHandlers } },
} satisfies Meta<typeof PositionDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Still pose, moves out and ways in. Pressing Play swaps the still for the animation. */
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(
      await canvas.findByRole('heading', { level: 1, name: 'Distance closed guard' }),
    ).toBeVisible();
    const [play] = canvas.getAllByRole('button', { name: 'Play' });
    await userEvent.click(play!);
    await waitFor(() =>
      expect(canvas.getByRole('img', { name: /^Animation:/ })).toBeInTheDocument(),
    );
    await expect(canvas.getByRole('slider', { name: 'Progress' })).toBeInTheDocument();
  },
};

export const NotFound: Story = {
  args: { id: 'nope' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Position not found')).toBeVisible();
  },
};

export const ServerError: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/positions/:id', () =>
          HttpResponse.json({ message: 'Boom' }, { status: 500 }),
        ),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Couldn’t load this position')).toBeVisible();
  },
};
