// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=755-3212
// component=Logo

import figma from 'figma';

export default {
  id: 'Logo',
  imports: ["import { Logo } from './Logo';"],
  example: figma.code`<Logo label="Atlas" className="size-7" />`,
  metadata: { nestable: true },
};
