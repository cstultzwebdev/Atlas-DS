import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Rating } from './Rating';

const meta = {
  title: 'UI/Rating',
  component: Rating,
  args: { value: 4, readOnly: true },
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=86-1402',
    },
  },
} satisfies Meta<typeof Rating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReadOnly: Story = {};

export const Interactive: Story = {
  args: { readOnly: false },
  render: (args) => {
    const [value, setValue] = useState(3);
    return (
      <Rating {...args} label="How confident are you?" value={value} onValueChange={setValue} />
    );
  },
};
