import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import { Button } from './Button';

const Arrow = () => (
  <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const meta = {
  title: 'UI/Button',
  component: Button,
  args: {
    children: 'Explore',
    onClick: fn(),
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'ghost', 'danger', 'success', 'warning', 'info'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=3-77',
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Secondary: Story = { args: { variant: 'secondary' } };

export const Ghost: Story = { args: { variant: 'ghost' } };

export const Danger: Story = { args: { variant: 'danger', children: 'Delete' } };
export const Success: Story = { args: { variant: 'success', children: 'Mark complete' } };
export const Warning: Story = { args: { variant: 'warning', children: 'Reset progress' } };
export const Info: Story = { args: { variant: 'info', children: 'Learn more' } };

export const WithIcon: Story = { args: { trailingIcon: <Arrow /> } };

export const AllVariants: Story = {
  render: (args) => (
    <div className="grid gap-4">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="flex items-center gap-3">
          {(['primary', 'secondary', 'ghost', 'danger', 'success', 'warning', 'info'] as const).map(
            (variant) => (
              <Button key={variant} {...args} variant={variant} size={size}>
                {variant}
              </Button>
            ),
          )}
        </div>
      ))}
    </div>
  ),
};

/** Interaction test: clicking fires onClick. */
export const ClickFiresHandler: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Explore' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

/** Interaction test: a loading button is busy, disabled and ignores clicks. */
export const Loading: Story = {
  args: { loading: true, children: 'Saving' },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: /saving/i });
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};
