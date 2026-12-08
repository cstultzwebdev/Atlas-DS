import type { Meta, StoryObj } from '@storybook/react-vite';
import { delay, http, HttpResponse } from 'msw';
import { expect, waitFor } from 'storybook/test';

import { samplePositionHandlers } from '@/mocks/positions';

import { Quiz } from './Quiz';

/**
 * The real quiz over a small GrappleMap sample: questions come from the same generator as
 * /api/quiz/question. Seeds are random, so stories pin a question type, not a question.
 */
const meta = {
  title: 'Features/Quiz',
  component: Quiz,
  parameters: { layout: 'padded', msw: { handlers: samplePositionHandlers } },
} satisfies Meta<typeof Quiz>;

export default meta;
type Story = StoryObj<typeof meta>;

/** "Which position is this?": one click answers, score goes up by one question. */
export const NameIt: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Name it' }));
    await canvas.findByRole('heading', { name: 'Which position is this?' });
    const group = canvas.getByRole('group', { name: 'Options' });
    const [first] = group.querySelectorAll('button');
    await userEvent.click(first!);
    await expect(await canvas.findByRole('button', { name: 'Next question' })).toHaveFocus();
    await expect(canvas.getByLabelText(/^Score: \d of 1$/)).toBeInTheDocument();
  },
};

/** "Click the N moves you can do from here": pick several, then check. */
export const MovesFrom: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Moves from' }));
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Check answer' })).toBeDisabled(),
    );
  },
};

export const Loading: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/quiz/question', async () => {
          await delay('infinite');
        }),
      ],
    },
  },
};

export const NoQuestions: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/quiz/question', () =>
          HttpResponse.json({ message: 'No question' }, { status: 404 }),
        ),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('No questions for this mix yet')).toBeVisible();
  },
};

export const ServerError: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/quiz/question', () =>
          HttpResponse.json({ message: 'Boom' }, { status: 500 }),
        ),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Couldn’t load a question')).toBeVisible();
  },
};
