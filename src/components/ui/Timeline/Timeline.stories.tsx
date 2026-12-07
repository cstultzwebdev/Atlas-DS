import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { Timeline } from './Timeline';

const meta = {
  title: 'UI/Timeline',
  component: Timeline,
  parameters: { layout: 'padded' },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
  args: {
    items: [
      {
        id: '1914',
        date: '1914',
        dateTime: '1914-11',
        title: 'Mitsuyo Maeda brings judo to Brazil',
        description: 'Maeda arrives in Brazil and later settles in Belém.',
        tag: 'Origins',
      },
      {
        id: '1925',
        date: '1925',
        title: 'The first Gracie academy opens in Rio',
        description: 'Carlos Gracie’s first students are his younger brothers, including Hélio.',
        tag: 'Growth',
      },
      {
        id: '1993',
        date: 'Nov 1993',
        dateTime: '1993-11-12',
        title: 'Royce Gracie wins UFC 1',
        description: 'Three submissions in one night in Denver.',
        tag: 'Growth',
      },
    ],
  },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
    await expect(canvas.getByText('Nov 1993').closest('time')).toHaveAttribute(
      'dateTime',
      '1993-11-12',
    );
  },
};

/** Minimal: dates and titles only. */
export const TitlesOnly: Story = {
  args: {
    items: [
      { id: 'a', date: 'Feb 1996', title: 'The first World Jiu-Jitsu Championship' },
      { id: 'b', date: 'Mar 1998', title: 'ADCC launches in Abu Dhabi' },
    ],
  },
};
