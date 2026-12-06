// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=16-531
// component=Accordion

import figma from 'figma';

export default {
  id: 'Accordion',
  imports: ["import { Accordion } from './Accordion';"],
  example: figma.code`<Accordion defaultValue={['entry']} items={[{ value: 'entry', title: 'What is an entry?', content: '…' }]}/>`,
};
