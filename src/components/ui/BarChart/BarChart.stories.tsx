import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { BarChart } from './BarChart';

const meta = {
  title: 'UI/BarChart',
  component: BarChart,
  parameters: { layout: 'padded' },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
  args: {
    title: 'How black belts finished at the 2023 Worlds',
    description: 'Share of the 47 submissions in black-belt quarterfinals through finals.',
    max: 100,
    sort: false,
    labelHeader: 'Submission',
    valueHeader: 'Share of submissions',
    source: 'Source: IBJJF, 2023 World Championships Submission Breakdown',
    data: [
      { label: 'Choke from the back', value: 44.7, detail: '21 of 47' },
      { label: 'Armbar', value: 21.3, detail: '10 of 47' },
      { label: 'Triangle', value: 8.5, detail: '4 of 47' },
      { label: 'All other submissions', value: 25.5, detail: '12 of 47' },
    ],
  },
} satisfies Meta<typeof BarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Kept in the given order ("All other" last). */
export const Default: Story = {};

/** Ranked largest first (the default when order carries no meaning). */
export const Ranked: Story = { args: { sort: true } };

/** Every value is reachable without color or hover: the table view. */
export const TableView: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show table' }));
    await expect(canvas.getByRole('table')).toBeVisible();
    await expect(canvas.getByRole('cell', { name: '44.7%' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Show chart' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  },
};
