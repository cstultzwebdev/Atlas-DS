import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import { Checkbox } from './Checkbox';

const meta = {
  title: 'UI/Checkbox',
  component: Checkbox,
  args: { label: 'Remember me', onCheckedChange: fn() },
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=10-240',
    },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const Indeterminate: Story = { args: { indeterminate: true } };
export const Disabled: Story = { args: { disabled: true, defaultChecked: true } };

export const AllStates: Story = {
  render: () => (
    <div className="grid gap-3">
      <Checkbox label="Unchecked" />
      <Checkbox label="Checked" defaultChecked />
      <Checkbox label="Indeterminate" indeterminate />
      <Checkbox label="Disabled" disabled />
      <Checkbox label="Disabled + checked" disabled defaultChecked />
    </div>
  ),
};

/** Interaction test: clicking the label toggles the box (Base UI sets aria-checked + data-checked). */
export const TogglesOnLabelClick: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const box = canvas.getByRole('checkbox', { name: 'Remember me' });
    await expect(box).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(canvas.getByText('Remember me'));
    await expect(box).toHaveAttribute('aria-checked', 'true');
    await expect(box).toHaveAttribute('data-checked');
    await expect(args.onCheckedChange).toHaveBeenCalled();
  },
};

/** Interaction test: Space toggles from the keyboard. */
export const KeyboardToggle: Story = {
  play: async ({ canvas, userEvent }) => {
    const box = canvas.getByRole('checkbox', { name: 'Remember me' });
    box.focus();
    await userEvent.keyboard(' ');
    await expect(box).toHaveAttribute('aria-checked', 'true');
  },
};
