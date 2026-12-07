import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';

import { Tabs, TabsList, TabsPanel, TabsTab } from './Tabs';

const meta = {
  title: 'UI/Tabs',
  component: Tabs,
  parameters: {
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=11-124',
    },
  },
  render: () => (
    <Tabs defaultValue="overview" className="max-w-md">
      <TabsList>
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="transitions">Transitions</TabsTab>
        <TabsTab value="history">History</TabsTab>
      </TabsList>
      <TabsPanel value="overview">What this entry is and when it matters.</TabsPanel>
      <TabsPanel value="transitions">Where you can go from here.</TabsPanel>
      <TabsPanel value="history">Your recent practice.</TabsPanel>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Interaction test: arrow keys move between tabs and switch the panel. */
export const KeyboardNavigation: Story = {
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole('tab', { name: 'Overview' });
    await expect(first).toHaveAttribute('aria-selected', 'true');
    first.focus();
    await userEvent.keyboard('{ArrowRight}');
    const second = canvas.getByRole('tab', { name: 'Transitions' });
    await expect(second).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(second).toHaveAttribute('aria-selected', 'true');
    // Panels animate: the old one stays mounted (inert) until its exit transition ends.
    await waitFor(() => expect(canvas.getAllByRole('tabpanel')).toHaveLength(1));
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('Where you can go from here.');
  },
};
