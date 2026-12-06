import type { Meta, StoryObj } from '@storybook/react-vite';

import { VideoPlayer } from './VideoPlayer';

/**
 * Sample clip: replace with your own technique videos (e.g. /videos/armbar.mp4 in public/).
 * Captions use WebVTT; put a .vtt next to the clip and pass it as `captions`.
 */
const SAMPLE = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

const meta = {
  title: 'UI/VideoPlayer',
  component: VideoPlayer,
  args: {
    src: SAMPLE,
    title: 'Armbar from closed guard',
    subtitle: 'Closed guard · Submission',
    chapters: [
      { time: 0, title: 'Control the wrist' },
      { time: 1.5, title: 'Break the posture' },
      { time: 3, title: 'Climb the hips and finish' },
    ],
  },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=170-2819',
    },
  },
} satisfies Meta<typeof VideoPlayer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithChapters: Story = {};
export const Plain: Story = { args: { chapters: undefined } };
export const SlowMotionFirst: Story = { args: { speeds: [0.5, 0.25, 1] } };
export const Unavailable: Story = { args: { src: '/missing.mp4', chapters: undefined } };
