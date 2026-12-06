// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=86-1402
// component=Rating

import figma from 'figma';

const value = figma.selectedInstance.getEnum('value', {
  '0': 0,
  '1': 1,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
});

export default {
  id: 'Rating',
  imports: ["import { Rating } from './Rating';"],
  example: figma.code`<Rating${figma.helpers.react.renderProp('value', value)} readOnly/>`,
  metadata: { nestable: true },
};
