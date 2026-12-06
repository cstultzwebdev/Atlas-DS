// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=88-1586
// component=Calendar

import figma from 'figma';

export default {
  id: 'Calendar',
  imports: ["import { Calendar } from './Calendar';"],
  example: figma.code`<Calendar defaultValue={new Date(2026, 11, 12)} onValueChange={(d) => d}/>`,
};
