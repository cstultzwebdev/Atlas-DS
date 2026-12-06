import type { Meta, StoryObj } from '@storybook/react-vite';

import { Stepper } from './Stepper';

const meta = {
  title: 'UI/Stepper',
  component: Stepper,
  args: {
    current: 1,
    steps: [
      { title: 'Pick a position', description: 'Closed guard' },
      { title: 'Choose techniques', description: 'Pick 3–5 to drill' },
      { title: 'Set rounds', description: 'Length and rest' },
      { title: 'Start session', description: 'Timer and cues' },
    ],
  },
  argTypes: { current: { control: { type: 'range', min: 0, max: 4 } } },
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=89-1673',
    },
  },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const AllComplete: Story = { args: { current: 4 } };
