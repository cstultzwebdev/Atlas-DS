import type { Meta, StoryObj } from '@storybook/react-vite';

import { ProgressCircle } from './ProgressCircle';

const meta = {
  title: 'UI/ProgressCircle',
  component: ProgressCircle,
  args: { value: 72, label: 'Weekly goal' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    value: { control: { type: 'range', min: 0, max: 100 } },
  },
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=86-1415',
    },
  },
} satisfies Meta<typeof ProgressCircle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-6">
      <ProgressCircle {...args} size="sm" />
      <ProgressCircle {...args} size="md" />
      <ProgressCircle {...args} size="lg" />
    </div>
  ),
};
