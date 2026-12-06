// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=170-2819
// component=VideoPlayer

import figma from 'figma';

const title = figma.selectedInstance.getBoolean('showTitle', {
  true: figma.selectedInstance.getString('title'),
  false: undefined,
});
const subtitle = figma.selectedInstance.getString('subtitle');

export default {
  id: 'VideoPlayer',
  imports: ["import { VideoPlayer } from './VideoPlayer';"],
  example: figma.code`<VideoPlayer src="/videos/armbar.mp4"${figma.helpers.react.renderProp(
    'title',
    title,
  )}${figma.helpers.react.renderProp(
    'subtitle',
    subtitle,
  )} captions={{ src: '/videos/armbar.en.vtt' }} chapters={[
        { time: 0, title: 'Control the wrist' },
        { time: 45, title: 'Break the grip' },
        { time: 120, title: 'Climb the hips and finish' },
    ]}/>`,
  metadata: { nestable: true },
};
