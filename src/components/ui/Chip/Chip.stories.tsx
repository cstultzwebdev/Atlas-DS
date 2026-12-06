import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { CheckIcon } from '../icons';
import { Chip } from './Chip';

const meta = {
  title: 'UI/Chip',
  component: Chip,
  args: { children: 'Closed guard' },
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=86-1328',
    },
  },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Removable: Story = { args: { onRemove: () => {} } };

export const FilterGroup: Story = {
  render: () => {
    const all = ['Closed guard', 'Mount', 'Side control', 'Back', 'Half guard'];
    const [on, setOn] = useState<string[]>(['Closed guard']);
    return (
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by position">
        {all.map((p) => {
          const selected = on.includes(p);
          return (
            <Chip
              key={p}
              selected={selected}
              leadingIcon={selected ? <CheckIcon className="size-4" /> : undefined}
              onSelectedChange={(s) => setOn(s ? [...on, p] : on.filter((x) => x !== p))}
            >
              {p}
            </Chip>
          );
        })}
      </div>
    );
  },
};
