import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { Input } from './Input';

const SearchIcon = () => (
  <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
    <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const meta = {
  title: 'UI/Input',
  component: Input,
  args: { label: 'Search', placeholder: 'Try “foundations”…' },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithHint: Story = { args: { hint: 'Search titles, tags and summaries.' } };

export const WithIcon: Story = { args: { leadingIcon: <SearchIcon />, hideLabel: true } };

export const Disabled: Story = { args: { disabled: true } };

/** Interaction test: error state is wired for screen readers. */
export const WithError: Story = {
  args: { label: 'Email', type: 'email', defaultValue: 'nope', error: 'Enter a valid email.' },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Email');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Enter a valid email.');
  },
};

/** Interaction test: typing updates the value. */
export const Typing: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('Search');
    await userEvent.type(input, 'guard');
    await expect(input).toHaveValue('guard');
  },
};
