// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=89-1673
// component=Stepper

import figma from 'figma';

export default {
  id: 'Stepper',
  imports: ["import { Stepper } from './Stepper';"],
  example: figma.code`<Stepper current={1} steps={[
        { title: 'Pick a position', description: 'Closed guard' },
        { title: 'Choose techniques', description: 'Pick 3–5 to drill' },
        { title: 'Set rounds', description: 'Length and rest' },
        { title: 'Start session', description: 'Timer and cues' },
    ]}/>`,
};
