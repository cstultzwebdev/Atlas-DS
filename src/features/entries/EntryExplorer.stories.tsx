import type { Meta, StoryObj } from '@storybook/react-vite';
import { delay, http, HttpResponse } from 'msw';
import { expect, waitFor } from 'storybook/test';

import { EntryExplorer } from './EntryExplorer';

/**
 * Feature-level stories: the real component + real TanStack Query + MSW-mocked API.
 * Each story overrides the network to show one state. This is how you design and test
 * loading/error/empty states without a backend.
 */
const meta = {
  title: 'Features/Entries/EntryExplorer',
  component: EntryExplorer,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof EntryExplorer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Uses the default mock handlers. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getAllByRole('listitem').length).toBeGreaterThan(0));
  },
};

export const Loading: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/entries', async () => {
          await delay('infinite');
        }),
      ],
    },
  },
};

export const Empty: Story = {
  parameters: {
    msw: {
      handlers: [http.get('*/api/entries', () => HttpResponse.json({ items: [], total: 0 }))],
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('No entries match')).toBeVisible();
  },
};

export const ServerError: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('*/api/entries', () => HttpResponse.json({ message: 'Boom' }, { status: 500 })),
      ],
    },
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByText('Couldn’t load entries', {}, { timeout: 8000 }),
    ).toBeVisible();
  },
};

/** Interaction test: filtering by category narrows the list. */
export const FilterByCategory: Story = {
  play: async ({ canvas, userEvent }) => {
    await waitFor(() => expect(canvas.getAllByRole('listitem').length).toBeGreaterThan(0));
    await userEvent.click(canvas.getByRole('button', { name: 'advanced' }));
    await waitFor(() => {
      const badges = canvas.getAllByText('advanced', { selector: 'span' });
      expect(badges.length).toBeGreaterThan(0);
      expect(canvas.queryByText('foundations', { selector: 'span' })).toBeNull();
    });
  },
};
