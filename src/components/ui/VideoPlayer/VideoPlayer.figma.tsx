import figma from '@figma/code-connect';

import { VideoPlayer } from './VideoPlayer';

const FILE = 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=';

figma.connect(VideoPlayer, `${FILE}170-2819`, {
  props: {
    title: figma.boolean('showTitle', { true: figma.string('title'), false: undefined }),
    subtitle: figma.string('subtitle'),
  },
  example: ({ title, subtitle }) => (
    <VideoPlayer
      src="/videos/armbar.mp4"
      title={title}
      subtitle={subtitle}
      captions={{ src: '/videos/armbar.en.vtt' }}
      chapters={[
        { time: 0, title: 'Control the wrist' },
        { time: 45, title: 'Break the grip' },
        { time: 120, title: 'Climb the hips and finish' },
      ]}
    />
  ),
});
