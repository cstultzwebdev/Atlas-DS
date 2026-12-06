import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../Button';
import { StateMessage } from './StateMessage';

const meta = {
  title: 'UI/StateMessage',
  component: StateMessage,
  parameters: { layout: 'padded' },
  args: {
    title: 'No entries match',
    description: 'Try a different search or clear your filters.',
  },
} satisfies Meta<typeof StateMessage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  args: {
    icon: <span aria-hidden="true">∅</span>,
    action: (
      <Button variant="secondary" size="sm">
        Clear filters
      </Button>
    ),
  },
};

export const ErrorState: Story = {
  args: {
    tone: 'danger',
    title: 'Couldn’t load entries',
    description: 'The server had a problem. Try again shortly.',
    icon: <span aria-hidden="true">!</span>,
    action: <Button size="sm">Try again</Button>,
  },
};
