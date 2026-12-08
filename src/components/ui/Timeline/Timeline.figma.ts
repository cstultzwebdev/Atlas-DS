// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=755-3240
// component=Timeline

import figma from 'figma';

export default {
  id: 'Timeline',
  imports: ["import { Timeline } from './Timeline';"],
  example: figma.code`<Timeline
  items={[
    { id: 'origins', date: '1925', tag: 'Origins', title: 'The family opens its first academy', description: 'A small school teaches a leverage-first style.' },
    { id: 'open', date: '1993', tag: 'Competition', title: 'The first open tournament' },
    { id: 'nogi', date: '2007', tag: 'Rules', title: 'No-gi gets its own ruleset' },
  ]}
/>`,
  metadata: { nestable: false },
};
