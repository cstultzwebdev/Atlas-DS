import type { Meta, StoryObj } from '@storybook/react-vite';

import { Alert } from './Alert';

const meta = {
  title: 'UI/Alert',
  component: Alert,
  args: {
    tone: 'info',
    title: 'New drills available',
    children: 'Three guard drills were added to your atlas.',
  },
  argTypes: {
    tone: { control: 'inline-radio', options: ['neutral', 'info', 'success', 'warning', 'danger'] },
  },
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=89-1756',
    },
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};
export const Dismissible: Story = {
  args: { tone: 'success', title: 'Session saved', onDismiss: () => {} },
};

export const AllTones: Story = {
  render: () => (
    <div className="flex max-w-lg flex-col gap-3">
      <Alert title="Heads up">You can change this later in Settings.</Alert>
      <Alert tone="info" title="New drills available">
        Three guard drills were added to your atlas.
      </Alert>
      <Alert tone="success" title="Session saved">
        Nice work: 5 rounds, 15 minutes on the mat.
      </Alert>
      <Alert tone="warning" title="Round timer is muted">
        Turn on sound cues so you don’t miss round changes.
      </Alert>
      <Alert tone="danger" title="Couldn’t sync your notes">
        Check your connection and try again.
      </Alert>
    </div>
  ),
};
