// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=9-301
// component=Spinner

import figma from 'figma';

const size = figma.selectedInstance.getEnum('size', {
  sm: 'sm',
  md: 'md',
  lg: 'lg',
});

export default {
  id: 'Spinner',
  imports: ["import { Spinner } from './Spinner';"],
  example: figma.code`<Spinner${figma.helpers.react.renderProp('size', size)} label="Loading"/>`,
  metadata: { nestable: true },
};
