import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';

import { Badge, Button } from '@/components/ui';

import { ThemeStudio } from './ThemeStudio';
import { ThemeStudioMenu } from './ThemeStudioMenu';
import { STYLE_ID } from './theme';

/** The panel beside a few components that follow the semantic tokens, to watch them change. */
const withSamples: Decorator = (Story) => (
  <div className="flex flex-wrap items-start gap-8">
    <div className="w-80 rounded-lg border border-border bg-surface-raised p-4 shadow-lg">
      <Story />
    </div>
    <div className="flex flex-col items-start gap-3">
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Badge tone="accent">Accent badge</Badge>
      <p className="type-body-sm text-fg-muted">Muted text on the page background.</p>
    </div>
  </div>
);

const meta = {
  title: 'Features/ThemeStudio',
  component: ThemeStudio,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ThemeStudio>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The panel on its own. Picking a swatch re-themes the whole canvas; Reset removes the override. */
export const Default: Story = {
  decorators: [withSamples],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Emerald' }));
    await expect(canvas.getByRole('radio', { name: 'Emerald' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await expect(document.getElementById(STYLE_ID)?.textContent).toContain('--ds-color-primary');
    await expect(canvas.getByText(/contrast checks pass/)).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(document.getElementById(STYLE_ID)).toBeNull();
  },
};

/** A brand that needs help: yellow moves primary to 700 in light mode, and the panel says so. */
export const ContrastAdjusted: Story = {
  decorators: [withSamples],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Yellow' }));
    await expect(canvas.getByText(/primary uses 700 instead of 600/)).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
  },
};

/** As it ships in the header: an icon button that opens the panel in a popover. */
export const InHeader: Story = {
  render: () => <ThemeStudioMenu />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Customize site colors' }));
    // The popover is portaled to <body>, outside the story canvas.
    const popover = await within(document.body).findByRole('dialog', { name: 'Site colors' });
    // It fades in from opacity 0, so wait for the transition rather than check the first frame.
    await waitFor(() => expect(popover).toBeVisible());
  },
};
