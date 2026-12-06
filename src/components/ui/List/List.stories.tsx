import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Badge } from '../Badge';
import { ChevronRightIcon } from '../icons';
import { List, ListItem } from './List';

const meta = {
  title: 'UI/List',
  component: List,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=86-1444',
    },
  },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

const items = [
  {
    id: 'armbar',
    title: 'Armbar from guard',
    description: 'Closed guard · Submission',
    meta: '12 min',
  },
  { id: 'scissor', title: 'Scissor sweep', description: 'Closed guard · Sweep', meta: '8 min' },
  { id: 'kimura', title: 'Kimura', description: 'Side control · Submission', meta: '15 min' },
];

export const Selectable: Story = {
  render: () => {
    const [selected, setSelected] = useState('armbar');
    return (
      <List className="max-w-md">
        {items.map((it) => (
          <ListItem
            key={it.id}
            title={it.title}
            description={it.description}
            meta={it.meta}
            selected={it.id === selected}
            onClick={() => setSelected(it.id)}
            trailing={<ChevronRightIcon className="size-4 text-fg-subtle" />}
          />
        ))}
      </List>
    );
  },
};

export const Static: Story = {
  render: () => (
    <List className="max-w-md">
      {items.map((it) => (
        <ListItem
          key={it.id}
          title={it.title}
          description={it.description}
          trailing={<Badge>{it.meta}</Badge>}
        />
      ))}
    </List>
  ),
};
