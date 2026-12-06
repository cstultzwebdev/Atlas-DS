// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=16-504
// component=RadioGroup

import figma from 'figma';

export default {
  id: 'RadioGroup',
  imports: ["import { RadioGroup } from './RadioGroup';"],
  example: figma.code`<RadioGroup label="Round preset" items={[
        { value: 'short', label: 'Short (30s)' },
        { value: 'standard', label: 'Standard (60s)' },
        { value: 'long', label: 'Long (90s)' },
    ]}/>`,
};
