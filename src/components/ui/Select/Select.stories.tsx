import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, waitFor } from 'storybook/test';

import { Select } from './Select';

const ITEMS = [
  { value: 'foundations', label: 'Foundations' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const meta = {
  title: 'UI/Select',
  component: Select,
  args: { label: 'Category', items: ITEMS, placeholder: 'All categories', onValueChange: fn() },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=10-181',
    },
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Placeholder: Story = {};
export const WithValue: Story = { args: { defaultValue: 'foundations' } };
export const WithHint: Story = { args: { hint: 'Filters the list below.' } };
export const WithError: Story = { args: { error: 'Pick a category.' } };
export const Disabled: Story = { args: { disabled: true, defaultValue: 'advanced' } };

/** Interaction test: open with the mouse, pick an item, trigger shows its label. */
export const PickWithMouse: Story = {
  play: async ({ canvas, userEvent, args }) => {
    // Query by label (not role) so the test doesn't depend on Base UI's internal role choice.
    const trigger = canvas.getByLabelText('Category');
    await userEvent.click(trigger);
    // The popup is portaled to <body>, so query the whole document.
    const option = await screen.findByRole('option', { name: 'Advanced' });
    await userEvent.click(option);
    await waitFor(() => expect(trigger).toHaveTextContent('Advanced'));
    await expect(args.onValueChange).toHaveBeenCalledWith('advanced');
    // Let the popup finish closing before the story ends: the axe check runs next, and
    // mid-exit the list and Base UI's focus guards are still in the DOM.
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  },
};

/** Interaction test: fully keyboard-operable. */
export const PickWithKeyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByLabelText('Category');
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await waitFor(() => expect(trigger).not.toHaveTextContent('All categories'));
    // Let the popup finish closing before the story ends: the axe check runs next, and
    // mid-exit the list and Base UI's focus guards are still in the DOM.
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  },
};
