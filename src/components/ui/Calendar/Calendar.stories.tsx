import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Calendar } from './Calendar';

const meta = {
  title: 'UI/Calendar',
  component: Calendar,
  args: { defaultValue: new Date(2026, 11, 12) },
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=88-1586',
    },
  },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Controlled: Story = {
  render: (args) => {
    const [date, setDate] = useState<Date>(new Date(2026, 11, 12));
    return (
      <div className="flex flex-col gap-3">
        <Calendar {...args} value={date} onValueChange={setDate} />
        <p className="type-body-sm text-fg-muted">Next session: {date.toDateString()}</p>
      </div>
    );
  },
};

export const WithMinMax: Story = {
  args: { min: new Date(2026, 11, 3), max: new Date(2026, 11, 24) },
};
export const MondayStart: Story = { args: { weekStartsOn: 1 } };
