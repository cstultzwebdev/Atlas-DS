import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, waitFor } from 'storybook/test';

import { Combobox } from './Combobox';

const POSITIONS = [
  { value: 'mount', label: 'Mount', group: 'Pins' },
  { value: 'side-control', label: 'Side control', group: 'Pins' },
  { value: 'north-south', label: 'North-south', group: 'Pins' },
  { value: 'closed-guard', label: 'Closed guard', group: 'Guard' },
  { value: 'half-guard', label: 'Half guard', group: 'Guard' },
  { value: 'butterfly', label: 'Butterfly guard', group: 'Guard' },
  { value: 'back', label: 'Back control', group: 'Back' },
  { value: 'turtle', label: 'Turtle', group: 'Back' },
];

const meta = {
  title: 'UI/Combobox',
  component: Combobox,
  args: {
    label: 'Position',
    items: POSITIONS,
    placeholder: 'Search positions…',
    onValueChange: fn(),
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Grouped: Story = {};
export const Flat: Story = {
  args: { items: POSITIONS.map(({ value, label }) => ({ value, label })) },
};
export const WithValue: Story = { args: { defaultValue: 'half-guard' } };
export const WithHint: Story = { args: { hint: 'Type to filter, arrows to move, Enter to pick.' } };
export const WithError: Story = { args: { error: 'Pick a starting position.' } };
export const Disabled: Story = { args: { disabled: true, defaultValue: 'mount' } };

/** Interaction test: typing filters the list, Enter picks the highlighted match. */
export const FilterAndPick: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByLabelText('Position');
    await userEvent.click(input);
    await userEvent.type(input, 'half');
    await screen.findByRole('option', { name: 'Half guard' });
    await waitFor(() => expect(screen.queryByRole('option', { name: 'Mount' })).toBeNull());
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(input).toHaveValue('Half guard'));
    await expect(args.onValueChange).toHaveBeenCalledWith('half-guard');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  },
};

/** Interaction test: no matches says so. */
export const NoMatches: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('Position');
    await userEvent.click(input);
    await userEvent.type(input, 'zzz');
    await screen.findByText('No matches.');
    await userEvent.keyboard('{Escape}');
  },
};
