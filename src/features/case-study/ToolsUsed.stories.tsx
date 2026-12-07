import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { TOOLS } from './tools';
import { ToolsUsed } from './ToolsUsed';

/** The "Built with" graphic. Logos come from src/assets/logos/; missing ones show monograms. */
const meta = {
  title: 'Features/Case study/ToolsUsed',
  component: ToolsUsed,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ToolsUsed>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    // every tool is a real link to its docs, plus one footnote link to the full registry
    const registry = canvas.getByRole('link', { name: /docs\/TOOLS\.md/ });
    const links = canvas.getAllByRole('link');
    await expect(links.filter((link) => link !== registry)).toHaveLength(TOOLS.length);
    for (const link of links)
      await expect(link).toHaveAttribute('href', expect.stringMatching(/^https:\/\//));
  },
};
