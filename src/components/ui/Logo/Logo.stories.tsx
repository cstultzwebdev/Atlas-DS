import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { Logo } from './Logo';

const meta = {
  title: 'UI/Logo',
  component: Logo,
  args: { label: 'Atlas', className: 'size-16' },
} satisfies Meta<typeof Logo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Tile = `primary`, globe = `primary-fg`. Flip the toolbar theme to see both modes. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Atlas' })).toBeVisible();
  },
};

/** As in the header: decorative, next to the wordmark that names the link. */
export const WithWordmark: Story = {
  args: { label: undefined, className: 'size-7' },
  render: (args) => (
    <span className="flex items-center gap-2 type-heading-md text-fg">
      <Logo {...args} />
      Atlas
    </span>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-end gap-4">
      {['size-5', 'size-7', 'size-10', 'size-16'].map((size) => (
        <Logo key={size} label={`Atlas logo, ${size}`} className={size} />
      ))}
    </div>
  ),
};
