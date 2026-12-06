import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import { IntroScreen } from './IntroScreen';

const meta = {
  title: 'Features/IntroScreen',
  component: IntroScreen,
  parameters: {
    layout: 'fullscreen',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=2-152',
    },
  },
  args: { onEnter: fn() },
} satisfies Meta<typeof IntroScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Figma Cover in code: animated swirl (WebGL), statue, title and three ways in. */
export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'Atlas Design System' }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Enter the app' }));
    await expect(args.onEnter).toHaveBeenCalledOnce();
  },
};

export const EscapeEnters: Story = {
  name: 'Escape enters the app',
  play: async ({ userEvent, args }) => {
    await userEvent.keyboard('{Escape}');
    await expect(args.onEnter).toHaveBeenCalledOnce();
  },
};

/** Reopened from the header logo: fades in (CSS @starting-style). */
export const Reopened: Story = { args: { entering: true } };

/** Mid fade-out, after a way in was chosen. */
export const Leaving: Story = { args: { leaving: true } };
